for (const video of document.querySelectorAll(".shot video")) {
  const player = document.createElement("div");
  player.className = "clip-player";
  const stage = document.createElement("div");
  stage.className = "clip-stage clip-preview";
  const start = document.createElement("button");
  start.type = "button";
  start.className = "clip-start";
  start.setAttribute("aria-label", "Play video");
  const bar = document.createElement("div");
  bar.className = "clip-bar";
  bar.innerHTML = '<button type="button"></button><input type="range" min="0" step="0.001" value="0" disabled aria-label="Video position"><span></span>';
  const [toggle, seek, time] = bar.children;
  const full = document.createElement("button");
  full.type = "button";
  bar.append(full);
  function updateFullscreen() {
    const active = document.fullscreenElement === player;
    full.title = active ? "Exit fullscreen" : "Enter fullscreen";
    full.setAttribute("aria-label", full.title);
    const corners = active
      ? "M3 9h6V3 M15 3v6h6 M3 15h6v6 M15 21v-6h6"
      : "M3 9V3h6 M15 3h6v6 M3 15v6h6 M15 21h6v-6";
    full.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="' + corners + '"/></svg>';
  }
  full.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await player.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch {
      updateFullscreen();
    }
  };
  document.addEventListener("fullscreenchange", updateFullscreen);
  updateFullscreen();
  const clock = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  let frame = 0;
  let pendingSeek = null;
  function position() {
    if (seek.disabled) return;
    const seconds = pendingSeek ?? video.currentTime;
    seek.value = seconds;
    const display = clock(seconds) + " / " + clock(video.duration);
    if (time.textContent !== display) {
      time.textContent = display;
      seek.setAttribute("aria-valuetext", display);
    }
  }
  function animate() {
    position();
    frame = video.paused || video.ended ? 0 : requestAnimationFrame(animate);
  }
  function update() {
    const action = video.ended ? "Replay" : video.paused ? "Play" : "Pause";
    toggle.setAttribute("aria-label", action);
    toggle.textContent = video.ended ? "↻" : video.paused ? "▶" : "❚❚";
    seek.disabled = !Number.isFinite(video.duration) || video.duration <= 0;
    if (!seek.disabled) seek.max = video.duration;
    cancelAnimationFrame(frame);
    animate();
  }
  function play() {
    if (video.ended) video.currentTime = 0;
    video.play().catch(update);
  }
  function togglePlay() {
    if (video.paused) play();
    else video.pause();
  }
  for (const event of ["play", "pause", "durationchange", "emptied", "ended"]) {
    video.addEventListener(event, update);
  }
  video.addEventListener("seeked", position);
  toggle.onclick = video.onclick = togglePlay;
  start.onclick = play;
  function reveal() {
    stage.classList.remove("clip-preview");
    if (document.activeElement === start) toggle.focus({preventScroll:true});
    start.remove();
  }
  video.addEventListener("playing", reveal, {once:true});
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
    reveal();
    const target = Math.min(Number(seek.value), video.duration - 0.05);
    // A non-range stream can silently discard a seek before the local copy is ready.
    if (video.seekable.length && video.seekable.end(0) >= target) {
      pendingSeek = null;
      video.currentTime = target;
    } else {
      pendingSeek = target;
      ensureSeeking();
    }
    position();
  };
  seek.onkeydown = event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      seek.value = (pendingSeek ?? video.currentTime) + (event.key === "ArrowRight" ? 1 : -1);
      seek.oninput();
    }
  };
  video.before(player);
  player.append(stage, bar);
  stage.append(video, start);
  video.controls = false;
  // Some static servers stream without range support. Make these short clips seekable there too.
  let loading = false;
  async function ensureSeeking() {
    if (loading || !video.duration || video.currentSrc.startsWith("blob:")) return;
    loading = true;
    try {
      const response = await fetch(video.currentSrc);
      if (!response.ok) return;
      const clip = await response.blob();
      const resume = !video.paused;
      const saved = video.currentTime;
      video.addEventListener("loadedmetadata", () => {
        const target = pendingSeek ?? saved;
        pendingSeek = null;
        if (target > 0) video.currentTime = target;
        update();
      }, { once: true });
      video.src = URL.createObjectURL(clip);
      if (resume) play();
    } catch {
      // The original stream is still playable if the second request fails.
    } finally {
      loading = false;
      if (!video.src.startsWith("blob:")) {
        pendingSeek = null;
        position();
      }
    }
  }
  update();
}
