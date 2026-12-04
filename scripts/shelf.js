"use strict";

function createShelf({ artwork, reduced, isBrowsing, openWork, requestFrame }) {
  const shelf = document.querySelector(".shelf");
  const stage = shelf.querySelector(".stage");
  const cursor = document.querySelector(".cursor");
  const probe = document.createElement("div");
  probe.className = "height-probe";
  document.body.append(probe);
  const fine = matchMedia("(pointer:fine)");
  const boxes = [];
  const renderer = createBoxRenderer(stage, boxes);
  const labels = createShelfLabels(reduced);
  let count = 0;
  const wrap = (n, size) => ((n % size) + size) % size;
  let position = works.length, target = position, selected = -1, hovered = -1;
  let width, height, depth, stride, centerY;
  let gesture, wheelTimer, suppressClick = false;
  let mx = innerWidth / 2, my = 0, cx = mx, cy = 0, tiltY = 0, tiltX = 0;
  let pointerSeen = false, overControl = false, lastCursorMode, lastCursorTransform;

  function measure() {
    if (!works.length) {
      shelf.hidden = true;
      document.querySelector(".caption h1 span").textContent = "Works to follow";
      document.querySelector(".prev").hidden = document.querySelector(".next").hidden = true;
      return;
    }
    width = innerWidth;
    height = probe.getBoundingClientRect().height;
    const bounds = shelf.getBoundingClientRect();
    centerY = bounds.top + bounds.height / 2;

    ({ stride, depth } = renderer.resize(width, height));
    // Keep a full cycle beyond each visible edge, even on a wide, shallow screen.
    const cycles = Math.ceil((width + depth * 3) / (stride * works.length)) + 2;
    while (count < cycles * works.length) addBox(count++);
    requestFrame();
  }

  function setTarget(value) {
    clearTimeout(wheelTimer);
    target = value;
    requestFrame();
  }

  function step(direction) { setTarget(Math.round(target) + direction); }

  function goTo(index) {
    const base = Math.round(target), half = works.length / 2;
    setTarget(base + wrap(index - base + half, works.length) - half);
  }

  // Resolve deep links before measuring the source rectangle for the reveal.
  function selectImmediately(index) {
    goTo(index);
    position = target;
    draw(0);
    return boxes[selected].cover;
  }

  function openCurrent() {
    if (selected < 0 || !isBrowsing()) return;
    setTarget(Math.round(position));
    hovered = -1;
    openWork(boxes[selected].work, boxes[selected].cover);
  }

  function addBox(v) {
    const index = v % works.length, work = works[index];
    const button = document.createElement("button");
    button.className = "jewel-box";
    button.tabIndex = -1;
    button.type = "button";
    button.setAttribute("aria-label", work.title + " (" + work.year + ")");
    const spine = document.createElement("span"), cover = document.createElement("span");
    spine.className = "face sp";
    cover.className = "face cv";
    button.append(spine, cover);
    artwork.register(spine, cover, work);
    button.onpointerenter = () => { hovered = v; requestFrame(); };
    button.onpointerleave = () => { if (hovered === v) hovered = -1; requestFrame(); };
    button.onclick = () => {
      if (suppressClick || !isBrowsing()) return;
      const offset = wrap(v - position + count / 2, count) - count / 2;
      if (Math.abs(offset) < .5) openCurrent();
      else setTarget(Math.round(position + offset));
    };
    stage.append(button);
    boxes.push({ v, work, button, cover, spine, lift: 0 });
  }

  function trackPointer(event) {
    if (event.pointerType === "touch") return;
    mx = event.clientX;
    my = event.clientY;
    if (!pointerSeen) {
      pointerSeen = true; cx = mx; cy = my;
      document.documentElement.classList.add("pointer-ready");
      cursor.style.visibility = "visible";
    }
    overControl = Boolean(event.target.closest?.("button:not(.jewel-box),a"));
    requestFrame();
  }
  document.addEventListener("pointermove", trackPointer);
  document.addEventListener("pointerover", trackPointer);
  document.documentElement.addEventListener("pointerleave", () => {
    pointerSeen = false; hovered = -1;
    cursor.style.visibility = "hidden";
    requestFrame();
  });
  shelf.addEventListener("pointerdown", event => {
    if (!isBrowsing() || !event.isPrimary || event.button !== 0) return;
    clearTimeout(wheelTimer);
    suppressClick = false;
    gesture = { id: event.pointerId, x: event.clientX, start: target, dragging: false };
  });
  window.addEventListener("pointermove", event => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    if (!gesture.dragging && Math.abs(dx) > 5) {
      gesture.dragging = true;
      shelf.setPointerCapture(event.pointerId);
    }
    if (gesture.dragging) setTarget(gesture.start - dx / stride);
  });
  function endDrag(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    if (gesture.dragging) {
      setTarget(Math.round(target));
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
    gesture = null;
    requestFrame();
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  window.addEventListener("wheel", event => {
    if (!count || !isBrowsing() || event.ctrlKey || event.target.closest('header,footer')) return;
    event.preventDefault();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    setTarget(target + delta * unit / stride * .5);
    wheelTimer = setTimeout(() => setTarget(Math.round(target)), 160);
  }, { passive: false });
  document.querySelector(".prev").onclick = () => step(-1);
  document.querySelector(".next").onclick = () => step(1);

  function approach(value, goal, factor, epsilon) {
    const next = value + (goal - value) * factor;
    return Math.abs(next - goal) < epsilon ? goal : next;
  }

  function draw(dt) {
    if (!count) return false;
    const factor = k => reduced.matches ? 1 : 1 - Math.exp(-k * dt);
    const previous = position;
    position = approach(position, target, factor(gesture?.dragging ? 18 : 5.2), .0001);
    const direction = Math.sign(position - previous) || 1;
    if (Math.abs(position) > count * 4 && !gesture) {
      const offset = Math.trunc(position / count) * count;
      position -= offset; target -= offset;
    }
    const next = wrap(Math.round(position), count);
    if (selected !== next) {
      const old = boxes[selected];
      if (old) {
        old.button.tabIndex = -1;

      }
      labels.change(boxes[next].work, direction, !old);
      selected = next;
      boxes[selected].button.tabIndex = 0;
      if (old && document.activeElement === old.button) focusCover();
    }
    const browsing = isBrowsing();
    const onCover = pointerSeen && fine.matches && browsing && !gesture?.dragging && !overControl &&
      Math.abs(target - position) < .3 && Math.abs(mx - width / 2) < depth * .55 && Math.abs(my - centerY) < height * .55;
    const goalY = onCover ? (mx - width / 2) / (depth * .55) * 9 : (mx - width / 2) / width * 5;
    const goalX = onCover ? -(my - centerY) / (height / 2) * 6 : 0;
    tiltY = approach(tiltY, goalY, factor(7), .001);
    tiltX = approach(tiltX, goalX, factor(7), .001);
    const lifting = renderer.draw(position, tiltX, tiltY, browsing && !gesture?.dragging ? hovered : -1, factor(12));
    if (pointerSeen && fine.matches) {
      cx = approach(cx, mx, factor(16), .02);
      cy = approach(cy, my, factor(16), .02);
      const transform = "translate3d(" + cx + "px," + cy + "px,0)";
      if (transform !== lastCursorTransform) {
        cursor.style.transform = transform;
        lastCursorTransform = transform;
      }
      const mode = overControl ? " btn" : onCover ? " open" : hovered >= 0 && browsing ? " spine" : "";
      if (mode !== lastCursorMode) { cursor.className = "cursor" + mode; lastCursorMode = mode; }
    }
    return lifting || position !== target || tiltX !== goalX || tiltY !== goalY ||
      (pointerSeen && fine.matches && (cx !== mx || cy !== my));
  }

  function focusCover() { boxes[selected]?.button.focus({ preventScroll: true }); }
  return { measure, draw, goTo, step, selectImmediately, openCurrent, focusCover };
}
