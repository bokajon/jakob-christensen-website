/* Smooth open/close for every <details>: subtle height ease, skipped when the visitor prefers reduced motion. */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var MS = 220;
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest("summary");
    if (!s || !s.parentNode || s.parentNode.tagName !== "DETAILS") return;
    var inner = e.target.closest("a,button");
    if (inner && inner !== s && s.contains(inner)) return;
    var d = s.parentNode;
    if (!d.animate) return;
    e.preventDefault();
    var start = d.getBoundingClientRect().height;
    var opening = d._closing ? true : !d.open;
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    var end;
    if (opening) {
      d.open = true;
      d._closing = false;
      end = d.getBoundingClientRect().height;
    } else {
      d._closing = true;
      d.open = false;
      end = d.getBoundingClientRect().height;
      d.open = true;
    }
    d.style.overflow = "hidden";
    d.style.boxSizing = "border-box";
    var a = d._anim = d.animate({ height: [start + "px", end + "px"] }, { duration: MS, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });
    function done() {
      if (d._anim !== a) return;
      d._anim = null;
      if (d._closing) d.open = false;
      d._closing = false;
      d.style.overflow = "";
      d.style.boxSizing = "";
      a.cancel();
    }
    a.onfinish = done;
    setTimeout(done, MS + 120, a);
    a.oncancel = function () { if (d._anim === a) done(); };
  });
})();
