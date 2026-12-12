for (const video of document.querySelectorAll(".shot video")) {
  const bar = document.createElement("div");
  bar.className = "clip-bar";
  bar.innerHTML = '<button type="button"></button><input type="range" min="0" step="0.01" value="0" disabled aria-label="Video position"><span></span>';
  const [toggle, seek, time] = bar.children;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const clock = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  function update() {
    toggle.setAttribute("aria-label", video.paused ? "Play" : "Pause");
    toggle.textContent = video.paused ? "▶" : "❚❚";
    if (!Number.isFinite(video.duration)) return;
    seek.disabled = false;
    seek.max = video.duration;
    seek.value = video.currentTime;
    time.textContent = clock(video.currentTime) + " / " + clock(video.duration);
    seek.setAttribute("aria-valuetext", time.textContent);
  }
  function play() {
    video.play().catch(update);
  }
  function togglePlay() {
    if (video.paused) play();
    else video.pause();
  }
  for (const event of ["play", "pause", "durationchange", "timeupdate"]) {
    video.addEventListener(event, update);
  }
  toggle.onclick = video.onclick = togglePlay;
  let resume = false;
  seek.onpointerdown = event => {
    resume = !video.paused;
    video.pause();
    seek.setPointerCapture(event.pointerId);
  };
  seek.onlostpointercapture = () => {
    if (resume) play();
    resume = false;
  };
  seek.oninput = () => {
    video.currentTime = Math.min(Number(seek.value), video.duration - 0.05);
    update();
  };
  seek.onkeydown = event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      seek.value = video.currentTime + (event.key === "ArrowRight" ? 1 : -1);
      seek.oninput();
    }
  };
  video.after(bar);
  video.controls = false;
  // Some static servers stream without range support. Make these short clips seekable there too.
  async function ensureSeeking() {
    if (!video.duration || video.seekable.length && video.seekable.end(0) > 0) return;
    try {
      const response = await fetch(video.currentSrc);
      if (!response.ok) return;
      const clip = await response.blob();
      const resume = !video.paused;
      const position = video.currentTime;
      video.src = URL.createObjectURL(clip);
      video.currentTime = position;
      if (resume) play();
    } catch {
      // The original stream is still playable if the second request fails.
    }
  }
  if (video.readyState >= 2) ensureSeeking();
  else video.addEventListener("loadeddata", ensureSeeking, { once: true });
  update();
  if (!motion.matches) play();
  motion.addEventListener("change", event => { if (event.matches) video.pause(); });
  new MutationObserver(() => {
    if (document.documentElement.classList.contains("rm")) video.pause();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
}
