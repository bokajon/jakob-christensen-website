// Every <a class="mail-copy" data-mail="..."> copies the address on click and says so for a moment.
// Without clipboard access it opens the mail program instead. The homepage has its own copy of this.
(function () {
  var css = ".mail-copy{color:inherit;text-decoration:none;cursor:pointer;transition:color .15s ease}" +
    ".mail-copy:hover,.mail-copy:focus-visible{color:var(--accent);text-decoration:none}" +
    ".mail-copied{position:absolute;margin-left:.6em;color:var(--accent);opacity:0;transition:opacity .2s ease;pointer-events:none;white-space:nowrap}" +
    ".mail-copied.on{opacity:1}" +
    "@media (prefers-reduced-motion: reduce){.mail-copy,.mail-copied{transition:none}}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  function bind(a) {
    var note = document.createElement("span"), timer;
    note.className = "mail-copied";
    note.setAttribute("role", "status");
    note.setAttribute("aria-live", "polite");
    a.insertAdjacentElement("afterend", note);
    function done() {
      note.textContent = "Email copied";
      var Z = (parseFloat(getComputedStyle(document.documentElement).zoom) || 1);
      var r = a.getBoundingClientRect(), half = note.offsetWidth * Z / 2 || 40; /* zoom 0.9: rects in screen pixels, style in page pixels */
      note.style.position = "fixed";
      note.style.margin = "0";
      note.style.transform = "translateY(-100%)";
      note.style.top = (r.top - 6) / Z + "px";
      note.style.left = Math.max(8, Math.min(innerWidth - 8 - half * 2, r.left + r.width / 2 - half)) / Z + "px";
      note.classList.add("on");
      clearTimeout(timer);
      timer = setTimeout(function () { note.classList.remove("on"); }, 1800);
    }
    function openMail() { location.href = a.href; }
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(a.dataset.mail).then(done, openMail); return; }
      var ta = document.createElement("textarea"), ok = false;
      ta.value = a.dataset.mail;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch (err) {}
      ta.remove();
      if (ok) done(); else openMail();
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("a.mail-copy[data-mail]"), bind);
})();
