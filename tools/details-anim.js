<script>/* Smooth open/close for every <details>: one open at a time, height glides 250 ms ease. The clicked title stays where it is on screen while the sections above and below change height, so the reader never loses their place (Jakob, 2026-12-11). Reduced motion: the same, without the glide. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MS = 250, box = document.querySelector(".tb-scroll"), narrow = matchMedia("(max-width: 60rem)");
  function scroller() { return narrow.matches || !box ? document.scrollingElement : box; }
  function isFold(o) { return o.tagName === "DETAILS" && !o.classList.contains("terms"); }
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest("summary");
    if (!s || !s.parentNode || s.parentNode.tagName !== "DETAILS") return;
    var inner = e.target.closest("a,button");
    if (inner && inner !== s && s.contains(inner)) return;
    var d = s.parentNode;
    if (!d.animate) return;
    e.preventDefault();
    var opening = d._closing ? true : !d.open;
    // the section itself plus, when it opens, every open neighbour that closes with it
    var items = [{ el: d, open: opening }];
    if (opening && isFold(d)) Array.prototype.forEach.call(d.parentNode.children, function (o) {
      if (o !== d && isFold(o) && o.open) items.push({ el: o, open: false });
    });
    var sc = scroller(), win = sc === document.scrollingElement;
    var host = win ? document.body : box;
    // measure first (a glide still running counts at its current height), then stop it
    items.forEach(function (it) { it.start = it.el.getBoundingClientRect().height; });
    items.forEach(function (it) { if (it.el._anim) { var a = it.el._anim; it.el._anim = null; a.cancel(); } });
    // a spacer at the end keeps the browser from clamping the scroll position while the page is shorter for a moment
    var spacer = document.createElement("div"); spacer.setAttribute("aria-hidden", "true");
    spacer.style.cssText = "height:" + Math.ceil(window.innerHeight + items.reduce(function (n, it) { return n + it.start; }, 0)) + "px;pointer-events:none";
    host.appendChild(spacer);
    var oldBehave = sc.style.scrollBehavior, oldAnchor = sc.style.overflowAnchor;
    var oldBar = sc.style.scrollbarColor;
    sc.style.scrollBehavior = "auto"; sc.style.overflowAnchor = "none"; sc.style.scrollbarColor = "transparent transparent"; /* the spacer makes the page briefly much taller: the thumb is hidden for the glide so it does not jump (Jakob, 2026-12-11) */
    var top0 = s.getBoundingClientRect().top, st0 = sc.scrollTop;
    items.forEach(function (it) { it.el.open = it.open; it.el._closing = false; });
    items.forEach(function (it) { it.end = it.el.getBoundingClientRect().height; });
    var shift = s.getBoundingClientRect().top - top0;
    var max = sc.scrollHeight - spacer.offsetHeight - sc.clientHeight;
    var target = Math.max(0, Math.min(st0 + shift, Math.max(0, max)));
    function finish(snap) {
      if (spacer.parentNode) spacer.parentNode.removeChild(spacer);
      if (snap) sc.scrollTop = target;
      sc.style.scrollBehavior = oldBehave; sc.style.overflowAnchor = oldAnchor; sc.style.scrollbarColor = oldBar;
    }
    if (reduce) { finish(true); return; }
    // closing sections stay open until their glide ends
    items.forEach(function (it) { if (!it.open) { it.el.open = true; it.el._closing = true; } it.el.classList.toggle("is-closing", !it.open); });
    var anims = items.map(function (it) {
      var el = it.el;
      el.style.overflow = "hidden"; el.style.boxSizing = "border-box";
      var a = el._anim = el.animate({ height: [it.start + "px", it.end + "px"] }, { duration: MS, easing: "ease", fill: "forwards" });
      return a;
    });
    var lead = anims[0], over = false;
    function frame() {
      if (over) return;
      var p = lead.effect && lead.effect.getComputedTiming().progress;
      if (p != null) sc.scrollTop = st0 + (target - st0) * p;
      if (lead.playState === "running") requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    function done(ev) {
      if (over) return; over = true;
      var cut = ev && ev.type === "cancel"; /* a new click took over: it measures and scrolls from here */
      items.forEach(function (it, i) {
        var el = it.el;
        if (el._anim !== anims[i]) return;
        el._anim = null;
        if (el._closing) el.open = false;
        el._closing = false; el.classList.remove("is-closing"); el.style.overflow = ""; el.style.boxSizing = "";
        anims[i].cancel();
      });
      finish(!cut);
    }
    lead.onfinish = done; lead.oncancel = done;
    setTimeout(done, MS + 150); /* a background tab may not tick animations */
  });
})();
</script>
