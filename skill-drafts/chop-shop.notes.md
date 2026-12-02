# chop-shop - notes for the skill page and description

Collected 2026-12-02 in the NiagaraUI session that prepared the robot Thistle (part 1 of the series "Thistle Roboter 3D-Aufbereitung"). For whoever writes the public SKILL.md description, the card text and the skill page. Ideas are marked as ideas, checked facts say how they were checked.

## Name and decisions (Jakob, 2026-12-02)
- Name `chop-shop`, picked from 20 proposals (box "chop-shop (R)"). PyPI, npm and skills.sh had no entry of that name. Trademark not checked. Not picked: wind-up, tin-toy, the-mechanic.
- Variant: checklist skill plus a general cut script that reads a parts file, plus a stop with a question after the colour-coded parts sheet.
- Order, Jakob: "mach den skill zuerst jetzt für mein projekt, dann nimm den skill her und mach daraus einen zusätzlichen skill den ich veröffentlichen kann. nicht warten" (private version first, the public one right after).
- Card gets the "Jakob's favorites" marker ● (Jakob: "weil das schon sehr cool ist"). ● instead of ◆ because it needs only Blender, not Claude Code Desktop (my choice).

## What the skill does (as described to Jakob before the build)
Turns a finished 3D model that is one single piece (typical for AI generators like Tripo) into a machine with moving rigid parts and test animations.
1. Keep the raw file unchanged.
2. Inspect the mesh: triangles, size, axes, render front, side, top and angled views.
3. Propose parts: the agent looks at the views, finds the seams by measuring (histogram probes along an axis) and writes a parts file. Per part: name, parent, cut region (box or plane), pivot, role (wheel, arm, antenna, lantern, body ...).
4. Cut: decimate to about 200k triangles, cut along the regions, close the cut faces, set pivots, build the node tree. Axes +X front, +Y up, +Z right.
5. Parts sheet: each part in its own colour, exploded view, legend.
6. Stop: the user confirms or corrects the parts before anything is animated.
7. Clips: state clips plus about 10 expressive clips from templates by role and mood (a wheel spins, an arm swings, an antenna springs back, in moods like idle, hit, defect, victory), with wind-up, overshoot and follow-through. Loops are seamless (whole-hertz loops, checked on Thistle).
8. Test animation rendered with a fixed frame, spot frames looked at.
9. Check in a glTF viewer: clips selectable, node tree visible.

What it does not do: no model generation, no skinned skeleton for soft figures (rigid parts only), no engine integration. Costs nothing: Blender runs locally, no paid generation.

Proof in the private version: Thistle (29 parts, about 218k triangles, 17 clips), earlier robots Mule and Ibex prepared the same way by hand.

## Use cases (ideas, not tested outside Jakob's project)
- Game prototypes with AI-generated vehicles, mechs and turrets: wheels spin, turret swivels, arms grab. Strongest fit.
- Furniture and devices for Unreal, Unity, Godot or VR: doors, drawers and lids that open.
- Exploded view of a product for a pitch or a web page (the parts sheet is close to one already).
- A moving GLB on a three.js page: a windmill that turns, a robot that waves.
- Explaining machines part by part: clock, engine, crane.
- 3D printing in parts: the cut faces are closed. It makes no pegs or connectors.
- A quick motion test before someone builds a real rig.

Fits poorly: soft figures with skin (people, animals). Auto-riggers are the tool there. Blender experts can do all of this by hand, the skill saves people without Blender experience that road.

## Formats
Checked 2026-12-02 by listing the import and export operators of Blender 5.2.2 LTS headless (`bpy.ops.import_scene`, `export_scene`, `wm`): glTF/GLB, FBX, OBJ, USD, STL, PLY and Alembic all have import and export. Only GLB with clips was tested end to end (Thistle, Mule, Ibex).
- Input: anything Blender imports, the import picked by file extension.
- Output GLB: main format, carries the node tree and several clips.
- Output FBX for Unreal and Unity: optional, high priority because Jakob works almost only in Unreal (Jakob, 2026-12-02: "ich nutze fast nur unreal"). The exporter has `bake_anim_use_all_actions`. Whether our node clips come out as separate takes is not tested, drop FBX if the test fails.
- Output STL, one file per part, for 3D printing: optional (`use_batch` on the STL exporter).
- USD: the exporter has only `export_animation` (one timeline, no clip list). At most a static node tree or a single clip, only after a test.
- OBJ, STL, PLY carry no node tree and no animation: input or print parts only.

## Research (2026-12-02, web, sources checked in that session)
- No tool found that outputs a node tree with pivots and closed cuts, or rigid node clips. That is the gap the skill fills.
- PartField (NVIDIA): non-commercial licence (confirmed). Do not recommend.
- Hunyuan3D-Part: outputs parts and bounding boxes, runs locally. Licence seen only in a fork, says it does not apply in the EU (unverified). Do not recommend without checking.
- Tripo segment: paid, cloud only, v2 adds semantic part names (confirmed on fal.ai). Optional hint at most.
- blender-mcp: GPL-3 from v2.4.0, no segmentation or rigging tool (confirmed).
- Don McCurdy's glTF viewer (gltf-viewer.donmccurdy.com): MIT, drag and drop. Whether it shows the node hierarchy and lets you pick clips is not confirmed, test before naming it, else ship a small three.js page.
- open-3d-skills/exploded-view: MIT, 726 installs on skills.sh, builds machines from code, takes no model file (confirmed from its README). Closest neighbour, different job.

## Ideas for the public version (from the generalisation draft)
- Parts file as an open format (name, parent, box or planes, pivot, role): the core of reuse. Finding the boxes stays work.
- Agent finds the boxes itself from rendered views and histogram probes, human confirms on the colour sheet.
- Optional AI segmenter as a first proposal, never required (cost, licence, GPU, result still needs tree and pivots).
- Clip templates by role and mood: the part that makes it feel alive for people without animation skills. Risk: generic clips look alike.
- Blender as the only dependency, path from an environment variable or a search, version check.
- Later: engine export presets (Unreal, Unity, Godot).
- Unreal comes first wherever engines are named (SKILL.md, card, page). Open test for the build: does Unreal import the GLB node clips (its glTF import) and the FBX takes as moving parts? Not checked yet.
