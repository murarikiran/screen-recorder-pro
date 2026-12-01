// Two small demonstrations. Nothing here records, stores or sends anything.
(() => {
  "use strict";

  // ----- the capture mode picker -----
  const modes = document.querySelector("[data-modes]");
  modes?.addEventListener("change", (event) => {
    modes.dataset.mode = event.target.value;
  });

  // ----- the hero: draw a box, then work the recording bar -----
  const demo = document.querySelector("[data-demo]");
  if (!demo) return;

  const find = (name) => demo.querySelector(`[data-${name}]`);
  const screen = find("screen");
  const marquee = find("marquee");
  const size = find("size");
  const state = find("state");
  const time = find("time");
  const record = find("record");
  const pause = find("pause");
  const stop = find("stop");

  // The picture stands for a screen of this many pixels.
  const WIDTH = 1920;
  const HEIGHT = 1200;
  const FULL = { x: 0.012, y: 0.019, w: 0.976, h: 0.962 };

  let status = "ready";
  let elapsed = 0;
  let since = 0;
  let timer = 0;
  let selected = FULL;

  function place(box) {
    selected = box;
    marquee.style.left = `${box.x * 100}%`;
    marquee.style.top = `${box.y * 100}%`;
    marquee.style.width = `${box.w * 100}%`;
    marquee.style.height = `${box.h * 100}%`;
    size.textContent = `${Math.round(box.w * WIDTH)} × ${Math.round(box.h * HEIGHT)}`;
  }

  function clock() {
    const total = Math.floor((elapsed + (status === "recording" ? Date.now() - since : 0)) / 1000);
    time.textContent = [total / 3600, (total / 60) % 60, total % 60]
      .map((part) => String(Math.floor(part)).padStart(2, "0"))
      .join(":");
  }

  function show(next, label) {
    if (status === "recording") elapsed += Date.now() - since;
    if (next === "recording") since = Date.now();
    status = next;
    demo.dataset.status = next;
    const active = next === "recording" || next === "paused";
    state.textContent = label;
    record.hidden = active;
    pause.hidden = stop.hidden = !active;
    pause.textContent = next === "paused" ? "Resume" : "Pause";
    clearInterval(timer);
    if (next === "recording") timer = setInterval(clock, 250);
    clock();
  }

  record.addEventListener("click", () => {
    elapsed = 0;
    show("recording", "Recording");
    pause.focus();
  });
  pause.addEventListener("click", () =>
    status === "paused" ? show("recording", "Recording") : show("paused", "Paused"));
  stop.addEventListener("click", () => {
    show("ready", "Demo over");
    record.focus();
  });

  // Drawing a new box, with a mouse or pen; a finger is left to scroll the page.
  let start = null;
  let previous = null;
  const point = (event) => {
    const area = screen.getBoundingClientRect();
    const clamp = (value) => Math.min(1, Math.max(0, value));
    return { x: clamp((event.clientX - area.left) / area.width), y: clamp((event.clientY - area.top) / area.height) };
  };
  const between = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });

  screen.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    event.preventDefault();
    marquee.classList.remove("is-opening");
    previous = selected;
    start = point(event);
    screen.setPointerCapture(event.pointerId);
  });
  screen.addEventListener("pointermove", (event) => {
    if (start) place(between(start, point(event)));
  });
  const finish = (event) => {
    if (!start) return;
    const box = between(start, point(event));
    start = null;
    // A click or a tiny slip keeps the box that was there.
    if (box.w < 0.09 || box.h < 0.09) return place(previous);
    place(box);
    if (status === "ready") show("ready", "Ready");
  };
  screen.addEventListener("pointerup", finish);
  screen.addEventListener("pointercancel", () => {
    if (start) place(previous);
    start = null;
  });

  find("recorder").hidden = false;
  find("hint").hidden = false;
  demo.classList.add("is-live");
  show("ready", "Ready");

  // The one piece of motion on arrival: the box is drawn across the screen.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    place(FULL);
    return;
  }
  place({ x: 0.3, y: 0.3, w: 0.04, h: 0.05 });
  setTimeout(() => {
    marquee.classList.add("is-opening");
    place(FULL);
  }, 400);
})();
