<script>/* Smooth open/close for every <details>: one open at a time, height glides 250 ms ease. Folding leaves the reader’s scroll position alone. Reduced motion skips the glide. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var MS = 250, box = document.querySelector(".tb-scroll"), narrow = matchMedia("(max-width: 60rem)");
  function scroller() { return narrow.matches || !box ? document.scrollingElement : box; }
  var reserve, active;
  function trimReserve() {
    if (!reserve || active) return;
    var sc = scroller();
    var size = sc === document.scrollingElement ? reserve.getBoundingClientRect().height : reserve.offsetHeight;
    var required = sc.scrollTop + sc.clientHeight - (sc.scrollHeight - size);
    if (required <= 0 || !size) { reserve.remove(); reserve = null; return; }
    reserve.style.height = Math.ceil(required * reserve.offsetHeight / size) + 1 + "px";
  }
  window.addEventListener("scroll", trimReserve, { passive: true });
  if (box) box.addEventListener("scroll", trimReserve, { passive: true });
  window.addEventListener("resize", trimReserve);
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
    var change = active = {};
    // Space below the footer prevents scroll clamping while the page shrinks.
    if (reserve && reserve.parentNode !== host) { reserve.remove(); reserve = null; }
    if (!reserve) {
      reserve = document.createElement("div");
      reserve.className = "case-fold-reserve";
      reserve.setAttribute("aria-hidden", "true");
      host.appendChild(reserve);
    }
    reserve.classList.add("is-animating");
    reserve.style.height = Math.ceil(Math.max(reserve.offsetHeight, window.innerHeight + items.reduce(function (n, it) { return n + it.start; }, 0))) + "px";
    items.forEach(function (it) { if (it.el._anim) { var a = it.el._anim; it.el._anim = null; a.cancel(); } });
    items.forEach(function (it) { it.el.open = it.open; it.el._closing = false; });
    items.forEach(function (it) { it.end = it.el.getBoundingClientRect().height; });
    function finish() {
      if (active !== change) return;
      active = null;
      reserve.classList.remove("is-animating");
      trimReserve();
    }
    if (reduce.matches) { finish(); return; }
    // closing sections stay open until their glide ends
    items.forEach(function (it) { if (!it.open) { it.el.open = true; it.el._closing = true; } it.el.classList.toggle("is-closing", !it.open); });
    var anims = items.map(function (it) {
      var el = it.el;
      el.style.overflow = "hidden"; el.style.boxSizing = "border-box";
      var a = el._anim = el.animate({ height: [it.start + "px", it.end + "px"] }, { duration: MS, easing: "ease", fill: "forwards" });
      return a;
    });
    var lead = anims[0], over = false;
    function done() {
      if (over) return; over = true;
      items.forEach(function (it, i) {
        var el = it.el;
        if (el._anim !== anims[i]) return;
        el._anim = null;
        if (el._closing) el.open = false;
        el._closing = false; el.classList.remove("is-closing"); el.style.overflow = ""; el.style.boxSizing = "";
        anims[i].cancel();
      });
      finish();
    }
    lead.onfinish = done; lead.oncancel = done;
    setTimeout(done, MS + 150); /* a background tab may not tick animations */
  });
})();
</script>
