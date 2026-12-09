#!/usr/bin/env python
"""Draw the plain layout template of one skill-image plan as a PNG (2172 x 724).

    python layout.py <plan.md> <out.png> --name TIDY-SESSIONS [--check-only]

The template is an INPUT for Codex only (it paints the final image in style). It never goes on a page.
Needs Pillow. Fails loudly (exit 1, one line per fault on stderr) on:
  - an arrow to or from an unknown id
  - a decision (circle) with fewer than 2 outgoing arrows, or an outgoing arrow without an outcome word
  - a node with no outgoing arrow that is not marked `end`
  - a node marked `end` without a line in `## Ends` (`id | why nothing follows`, at least 12 characters), or a KEEP/KEPT node whose end reason names neither the report nor the other image
  - a node without a grid cell, two nodes in one cell, a cell outside the grid
  - more than 15 nodes (boxes and circles) or more than 4 decisions (circles)
  - an arrow segment that runs through a node that is not its start or end
  - an outcome word that does not fit on any segment of its arrow without covering a node, or two outcome words that overlap

Plan sections read (all other sections are ignored):
  ## Nodes     `id | box|circle [end] | LABEL`   or   `id | frame | TITLE`
  ## Ends      `id | reason`  one line per `end` node: why nothing follows in this image
  ## Arrows    `a -> b | OUTCOME or none | route`   route (optional): hv (default), vh, hvh, u, d
  ## Layout    `Grid | COLS,ROWS`, then `id | col,row` per node, then `FRAME_ID | col,row col,row ...`
"""
import argparse
import math
import re
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 2172, 724
X0, X1, Y0, Y1 = 60, 2112, 130, 690
BG, LINE, FILL = (14, 14, 16), (226, 212, 184), (36, 42, 50)
FRAME_FILL = (22, 24, 28)
MAX_NODES, MAX_DECISIONS = 15, 4
FONT = "C:/Windows/Fonts/arialbd.ttf"


def font(size):
    return ImageFont.truetype(FONT, size)


def sections(text):
    out, cur = {}, None
    for raw in text.splitlines():
        m = re.match(r"^##\s+(.*?)\s*$", raw)
        if m:
            cur = m.group(1).strip().lower()
            out[cur] = []
        elif cur is not None:
            line = raw.strip()
            line = re.sub(r"^[-*]\s+", "", line)
            if line:
                out[cur].append(line)
    return out


def parse(path):
    text = open(path, encoding="utf-8").read()
    sec = sections(text)
    errors = []
    nodes, order = {}, []
    for line in sec.get("nodes", []):
        parts = [p.strip() for p in line.split("|")]
        if len(parts) < 3:
            continue
        nid, kind, label = parts[0], parts[1].lower().split(), "|".join(parts[2:])
        if not kind or kind[0] not in ("box", "circle", "frame"):
            errors.append(f"node {nid}: unknown kind '{parts[1]}'")
            continue
        if nid in nodes:
            errors.append(f"node {nid}: defined twice")
        nodes[nid] = {"id": nid, "kind": kind[0], "end": "end" in kind[1:], "label": label.upper(), "cell": None, "cells": []}
        order.append(nid)
    arrows = []
    for line in sec.get("arrows", []):
        if "->" not in line:
            continue
        parts = [p.strip() for p in line.split("|")]
        a, b = [p.strip() for p in parts[0].split("->", 1)]
        word = parts[1].upper() if len(parts) > 1 else ""
        if word in ("NONE", "-"):
            word = ""
        route = parts[2].lower() if len(parts) > 2 and parts[2] else "auto"
        arrows.append({"a": a, "b": b, "word": word, "route": route})
    grid = None
    for line in sec.get("layout", []):
        parts = [p.strip() for p in line.split("|")]
        if len(parts) < 2:
            continue
        key, val = parts[0], parts[1]
        if key.lower() == "grid":
            m = re.match(r"^(\d+)\s*,\s*(\d+)$", val)
            if m:
                grid = (int(m.group(1)), int(m.group(2)))
            else:
                errors.append(f"Grid: cannot read '{val}' (want COLS,ROWS)")
            continue
        cells = [(int(c), int(r)) for c, r in re.findall(r"(\d+)\s*,\s*(\d+)", val)]
        if key not in nodes:
            errors.append(f"Layout: unknown id '{key}'")
            continue
        if nodes[key]["kind"] == "frame":
            nodes[key]["cells"] = cells
        elif len(cells) == 1:
            nodes[key]["cell"] = cells[0]
        else:
            errors.append(f"Layout: node {key} needs exactly one cell")
    ends = {}
    for line in sec.get("ends", []):
        parts = [p.strip() for p in line.split("|", 1)]
        if len(parts) == 2:
            ends[parts[0]] = parts[1]
    return nodes, order, arrows, grid, errors, ends


def validate(nodes, arrows, grid, errors, ends):
    if grid is None:
        errors.append("Layout: line 'Grid | COLS,ROWS' missing")
    real = [n for n in nodes.values() if n["kind"] != "frame"]
    decisions = [n for n in real if n["kind"] == "circle"]
    if len(real) > MAX_NODES:
        errors.append(f"plan over the cap: {len(real)} nodes, at most {MAX_NODES} per image (split into A and B)")
    if len(decisions) > MAX_DECISIONS:
        errors.append(f"plan over the cap: {len(decisions)} decisions, at most {MAX_DECISIONS} per image (split into A and B)")
    out = {n["id"]: [] for n in real}
    for ar in arrows:
        for end in ("a", "b"):
            if ar[end] not in nodes or nodes[ar[end]]["kind"] == "frame":
                errors.append(f"arrow {ar['a']} -> {ar['b']}: unknown id '{ar[end]}'")
        if ar["a"] in out:
            out[ar["a"]].append(ar)
    for n in real:
        if n["kind"] == "circle":
            if len(out[n["id"]]) < 2:
                errors.append(f"decision {n['id']} ({n['label']}): {len(out[n['id']])} outgoing arrows, needs at least 2")
            for ar in out[n["id"]]:
                if not ar["word"]:
                    errors.append(f"decision {n['id']}: arrow to {ar['b']} has no outcome word")
        if not out[n["id"]] and not n["end"]:
            errors.append(f"node {n['id']} ({n['label']}): no outgoing arrow and not marked end")
        if out[n["id"]] and n["end"]:
            errors.append(f"node {n['id']} is marked end but has an outgoing arrow")
    for n in real:
        if n["end"]:
            why = ends.get(n["id"], "")
            if len(why) < 12:
                errors.append(f"node {n['id']} ({n['label']}): marked end but '## Ends' has no reason for it (id | why nothing follows, at least 12 characters)")
            elif re.search(r"KEEP|KEPT", n["label"]) and not re.search(r"report|image [ab]", why, re.I):
                errors.append(f"node {n['id']} ({n['label']}): a keep box is a dead end unless its Ends reason names where it goes (the report or the other image)")
    for k in ends:
        if k not in nodes or not nodes[k]["end"]:
            errors.append(f"Ends: '{k}' is not a node marked end")
    seen = {}
    for n in real:
        if n["cell"] is None:
            errors.append(f"node {n['id']}: no grid cell in Layout")
            continue
        c, r = n["cell"]
        if grid and (c >= grid[0] or r >= grid[1]):
            errors.append(f"node {n['id']}: cell {c},{r} outside grid {grid[0]}x{grid[1]}")
        if n["cell"] in seen:
            errors.append(f"nodes {seen[n['cell']]} and {n['id']} share cell {c},{r}")
        seen[n["cell"]] = n["id"]
    for n in nodes.values():
        if n["kind"] == "frame" and not n["cells"]:
            errors.append(f"frame {n['id']}: no cells in Layout")


class Geo:
    def __init__(self, grid):
        self.cols, self.rows = grid
        self.cw = (X1 - X0) / self.cols
        self.ch = (Y1 - Y0) / self.rows
        self.bw = min(self.cw * 0.78, 250)
        self.bh = min(self.ch * 0.5, 96)
        self.cr = min(self.ch * 0.40, self.cw * 0.38, 78)

    def center(self, cell):
        return (X0 + (cell[0] + 0.5) * self.cw, Y0 + (cell[1] + 0.5) * self.ch)

    def rect(self, n):
        cx, cy = self.center(n["cell"])
        if n["kind"] == "circle":
            return (cx - self.cr, cy - self.cr, cx + self.cr, cy + self.cr)
        return (cx - self.bw / 2, cy - self.bh / 2, cx + self.bw / 2, cy + self.bh / 2)

    def edge(self, n, side, off):
        cx, cy = self.center(n["cell"])
        if n["kind"] == "circle":
            r = self.cr
            off = max(-r * 0.8, min(r * 0.8, off))
            d = math.sqrt(r * r - off * off)
            return {"r": (cx + d, cy + off), "l": (cx - d, cy + off), "t": (cx + off, cy - d), "b": (cx + off, cy + d)}[side]
        hw, hh = self.bw / 2, self.bh / 2
        off = max(-(hw if side in "tb" else hh) + 12, min((hw if side in "tb" else hh) - 12, off))
        return {"r": (cx + hw, cy + off), "l": (cx - hw, cy + off), "t": (cx + off, cy - hh), "b": (cx + off, cy + hh)}[side]


def plan_routes(nodes, arrows, geo):
    """Return per arrow: (start side, end side) then ports spread per node side, then points."""
    for ar in arrows:
        a, b = nodes[ar["a"]]["cell"], nodes[ar["b"]]["cell"]
        dc, dr = b[0] - a[0], b[1] - a[1]
        route = ar["route"]
        if route == "auto":
            route = "h" if dr == 0 else "v" if dc == 0 else "hv"
        ar["mode"] = route
        sx = "r" if dc > 0 else "l"
        sy = "b" if dr > 0 else "t"
        if route == "h":
            ar["sides"] = (sx, "l" if sx == "r" else "r")
        elif route == "v":
            ar["sides"] = (sy, "t" if sy == "b" else "b")
        elif route == "hv":
            ar["sides"] = (sx, "t" if dr > 0 else "b")
        elif route == "vh":
            ar["sides"] = (sy, "l" if dc > 0 else "r")
        elif route == "hvh":
            ar["sides"] = (sx, "l" if sx == "r" else "r")
        elif route == "u":
            ar["sides"] = ("t", "t")
        elif route == "d":
            ar["sides"] = ("b", "b")
        else:
            raise SystemExit(f"arrow {ar['a']} -> {ar['b']}: unknown route '{route}'")
    ports = {}
    for i, ar in enumerate(arrows):
        ports.setdefault((ar["a"], ar["sides"][0]), []).append((i, 0))
        ports.setdefault((ar["b"], ar["sides"][1]), []).append((i, 1))
    spacing = 28
    for key, lst in ports.items():
        n = len(lst)
        for k, (i, end) in enumerate(lst):
            arrows[i].setdefault("off", [0, 0])[end] = (k - (n - 1) / 2) * spacing
    for ar in arrows:
        ar.setdefault("off", [0, 0])
        A, B = nodes[ar["a"]], nodes[ar["b"]]
        s = geo.edge(A, ar["sides"][0], ar["off"][0])
        e = geo.edge(B, ar["sides"][1], ar["off"][1])
        m = ar["mode"]
        if m in ("h", "v"):
            if m == "h" and abs(s[1] - e[1]) > 0.5:
                e = (e[0], s[1]) if abs(ar["off"][0]) >= abs(ar["off"][1]) else e
                s = (s[0], e[1]) if abs(s[1] - e[1]) > 0.5 else s
            if m == "v" and abs(s[0] - e[0]) > 0.5:
                s = (e[0], s[1])
            pts = [s, e]
        elif m == "hv":
            pts = [s, (e[0], s[1]), e]
        elif m == "vh":
            pts = [s, (s[0], e[1]), e]
        elif m == "hvh":
            dc = B["cell"][0] - A["cell"][0]
            x = X0 + (A["cell"][0] + (1 if dc > 0 else 0)) * geo.cw + ar["off"][0] * 0.3
            pts = [s, (x, s[1]), (x, e[1]), e]
        else:
            r = min(A["cell"][1], B["cell"][1]) if m == "u" else max(A["cell"][1], B["cell"][1])
            y = Y0 + r * geo.ch + (12 if m == "u" else geo.ch - 12)
            pts = [s, (s[0], y), (e[0], y), e]
        ar["pts"] = pts


def seg_hits_rect(p, q, rect, pad=3):
    x0, y0, x1, y1 = rect[0] - pad, rect[1] - pad, rect[2] + pad, rect[3] + pad
    if abs(p[0] - q[0]) < 0.5:
        x = p[0]
        lo, hi = sorted((p[1], q[1]))
        return x0 < x < x1 and lo < y1 and hi > y0
    y = p[1]
    lo, hi = sorted((p[0], q[0]))
    return y0 < y < y1 and lo < x1 and hi > x0


def check_crossings(nodes, arrows, geo, errors):
    for ar in arrows:
        for n in nodes.values():
            if n["kind"] == "frame" or n["id"] in (ar["a"], ar["b"]):
                continue
            rect = geo.rect(n)
            for p, q in zip(ar["pts"], ar["pts"][1:]):
                if seg_hits_rect(p, q, rect):
                    errors.append(f"arrow {ar['a']} -> {ar['b']} runs through node {n['id']} ({n['label']}): move a cell or set a route")
                    break


def wrap(draw, text, fnt, maxw):
    lines, cur = [], ""
    for word in text.split():
        t = (cur + " " + word).strip()
        if draw.textlength(t, font=fnt) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def draw_label(draw, cx, cy, text, maxw, maxh, size=24):
    while size >= 11:
        f = font(size)
        lines = wrap(draw, text, f, maxw)
        lh = size * 1.18
        if len(lines) * lh <= maxh and all(draw.textlength(l, font=f) <= maxw for l in lines):
            break
        size -= 1
    y = cy - len(lines) * lh / 2
    for l in lines:
        w = draw.textlength(l, font=f)
        draw.text((cx - w / 2, y), l, font=f, fill=LINE)
        y += lh


def arrowhead(draw, p, q, size=15):
    ang = math.atan2(q[1] - p[1], q[0] - p[0])
    a1, a2 = ang + math.radians(155), ang - math.radians(155)
    draw.polygon([q, (q[0] + size * math.cos(a1), q[1] + size * math.sin(a1)),
                  (q[0] + size * math.cos(a2), q[1] + size * math.sin(a2))], fill=LINE)


def word_pill(ar, tw, nodes, geo):
    """Centre (x, y, clear) of the outcome word: the first segment where its pill touches no node."""
    segs = list(zip(ar["pts"], ar["pts"][1:]))
    lens = [abs(q[0] - p[0]) + abs(q[1] - p[1]) for p, q in segs]
    order = sorted(range(len(segs)), key=lambda i: (lens[i] < tw + 24, i if lens[i] >= tw + 24 and lens[0] >= tw + 24 and i == 0 else 1, -lens[i]))
    best = None
    for k in order:
        p, q = segs[k]
        ts = (0.5, 0.35, 0.65, 0.2, 0.8) if lens[k] >= tw + 24 else (0.5,)
        for t in ts:
            mx, my = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t
            box = (mx - tw / 2 - 5, my - 13, mx + tw / 2 + 5, my + 13)
            hit = False
            # the pill must never cover the arrowhead: keep the last 16 px of the path free
            (hp, hq) = segs[-1]
            hl = abs(hq[0] - hp[0]) + abs(hq[1] - hp[1]) or 1
            hx, hy = hq[0] + (hp[0] - hq[0]) * min(1, 16 / hl), hq[1] + (hp[1] - hq[1]) * min(1, 16 / hl)
            if box[0] < max(hq[0], hx) + 2 and box[2] > min(hq[0], hx) - 2 and box[1] < max(hq[1], hy) + 2 and box[3] > min(hq[1], hy) - 2:
                hit = True
            for n in nodes.values():
                if hit:
                    break
                if n["kind"] == "frame" or n["cell"] is None:
                    continue
                r = geo.rect(n)
                if box[0] < r[2] and box[2] > r[0] and box[1] < r[3] and box[3] > r[1]:
                    hit = True
                    break
            if not hit:
                return (mx, my, True)
            if best is None:
                best = (mx, my, False)
    return best


def check_words(arrows, nodes, geo, errors):
    f = font(19)
    boxes = []
    for ar in arrows:
        if not ar["word"]:
            continue
        tw = f.getlength(ar["word"])
        pill = word_pill(ar, tw, nodes, geo)
        if not pill[2]:
            errors.append(f"arrow {ar['a']} -> {ar['b']}: the word '{ar['word']}' does not fit on any segment without covering a node: shorten it or give the arrow a longer route")
        box = (pill[0] - tw / 2 - 5, pill[1] - 13, pill[0] + tw / 2 + 5, pill[1] + 13)
        for other, ob in boxes:
            if box[0] < ob[2] and box[2] > ob[0] and box[1] < ob[3] and box[3] > ob[1]:
                errors.append(f"arrows {other['a']} -> {other['b']} and {ar['a']} -> {ar['b']}: their outcome words overlap: shorten one or move a node")
        boxes.append((ar, box))


def render(nodes, order, arrows, geo, name, out):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((60, 36), "/" + name.upper(), font=font(30), fill=LINE)
    for n in nodes.values():
        if n["kind"] != "frame":
            continue
        cs = n["cells"]
        c0, c1 = min(c for c, r in cs), max(c for c, r in cs)
        r0, r1 = min(r for c, r in cs), max(r for c, r in cs)
        box = (X0 + c0 * geo.cw + 6, Y0 + r0 * geo.ch + 14, X0 + (c1 + 1) * geo.cw - 6, Y0 + (r1 + 1) * geo.ch - 6)
        d.rounded_rectangle(box, radius=30, fill=FRAME_FILL, outline=LINE, width=3)
        d.text((box[0] + 12, box[1] - 30), n["label"], font=font(21), fill=LINE)
    for ar in arrows:
        pts = ar["pts"]
        d.line(pts[:-1] + [pts[-1]], fill=LINE, width=3, joint="curve")
    for ar in arrows:
        arrowhead(d, ar["pts"][-2], ar["pts"][-1])
    for n in nodes.values():
        if n["kind"] == "frame":
            continue
        r = geo.rect(n)
        if n["kind"] == "circle":
            d.ellipse(r, fill=FILL, outline=LINE, width=3)
            draw_label(d, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, n["label"], (r[2] - r[0]) * 0.78, (r[3] - r[1]) * 0.6, 19)
        else:
            d.rounded_rectangle(r, radius=8, fill=FILL, outline=LINE, width=3)
            draw_label(d, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, n["label"], (r[2] - r[0]) - 22, (r[3] - r[1]) - 12, 20)
    for ar in arrows:
        if not ar["word"]:
            continue
        f = font(19)
        tw = d.textlength(ar["word"], font=f)
        pill = word_pill(ar, tw, nodes, geo)
        mx, my = pill[0], pill[1]
        d.rectangle((mx - tw / 2 - 5, my - 13, mx + tw / 2 + 5, my + 13), fill=BG)
        d.text((mx - tw / 2, my - 12), ar["word"], font=f, fill=LINE)
    im.save(out)
    with open(out + ".arrows.txt", "w", encoding="utf-8") as fh:
        for ar in arrows:
            fh.write(f"{ar['a']} -> {ar['b']} | {ar['word'] or 'none'} | {ar['mode']}\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plan")
    ap.add_argument("out")
    ap.add_argument("--name", required=True)
    ap.add_argument("--check-only", action="store_true")
    args = ap.parse_args()
    nodes, order, arrows, grid, errors, ends = parse(args.plan)
    validate(nodes, arrows, grid, errors, ends)
    if not errors:
        geo = Geo(grid)
        plan_routes(nodes, arrows, geo)
        check_crossings(nodes, arrows, geo, errors)
        check_words(arrows, nodes, geo, errors)
    if errors:
        for e in errors:
            print("LAYOUT FAULT: " + e, file=sys.stderr)
        print(f"{len(errors)} fault(s), nothing drawn", file=sys.stderr)
        return 1
    if args.check_only:
        print("layout ok, nothing drawn")
        return 0
    render(nodes, order, arrows, geo, args.name, args.out)
    real = [n for n in nodes.values() if n["kind"] != "frame"]
    print(f"drew {args.out}: {len(real)} nodes, {sum(1 for n in real if n['kind'] == 'circle')} decisions, {len(arrows)} arrows")
    return 0


if __name__ == "__main__":
    sys.exit(main())
