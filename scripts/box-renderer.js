"use strict";

// Box centres use the shared stage translation plus a small local offset.
// Closed boxes keep the same local transform throughout most of a scroll.
function createBoxRenderer(stage, boxes) {
  let height, width, stride, extraWidth, depth;
  let lastPosition;
  let geometryChanged = true;

  function resize(viewportWidth, boxHeight) {
    width = viewportWidth;
    height = boxHeight;
    depth = height * 474 / 900;
    const spine = height * 142 / 840;
    const gap = height * .014;
    stride = spine + gap;
    extraWidth = depth - spine + 1.6 * gap;
    stage.style.setProperty("--ws", spine + "px");
    stage.style.setProperty("--d", depth + "px");
    geometryChanged = true;
    return { stride, depth };
  }

  function draw(position, tiltX, tiltY, hovered, liftFactor) {
    if (position !== lastPosition || geometryChanged) {
      stage.style.transform = "translateX(" + (-position * stride) + "px)";
      lastPosition = position;
    }
    let lifting = false;
    const count = boxes.length;
    for (const box of boxes) {
      const slot = box.v - count * Math.floor((box.v - position + count / 2) / count);
      const r = slot - position, distance = Math.abs(r);
      const bump = distance < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) / 2;
      const x = slot * stride + extraWidth * bump;
      const outside = Math.abs(r * stride + extraWidth * bump) > width / 2 + 1.5 * depth;
      if (box.button.hidden !== outside) box.button.hidden = outside;
      if (outside) continue;

      const liftGoal = hovered === box.v && distance > .5 ? 1 : 0;
      const previousLift = box.lift;
      box.lift += (liftGoal - box.lift) * liftFactor;
      if (Math.abs(box.lift - liftGoal) < .0001) box.lift = liftGoal;
      if (box.lift !== liftGoal) lifting = true;
      const p = Math.max(0, 1 - distance), open = p * p * (3 - 2 * p);
      const rx = tiltX * open, ry = (-90 + tiltY) * open;
      if (geometryChanged || box.x !== x || previousLift !== box.lift ||
          box.open !== open || box.rx !== rx || box.ry !== ry) {
        const y = (-open * .025 - box.lift * .045) * height;
        box.button.style.transform = "translate3d(" + x + "px," + y + "px," + (open * .2 * height) +
          "px) rotateZ(" + (-4.5 * open) + "deg) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
        box.x = x;
        box.rx = rx;
        box.ry = ry;
      }
      if (box.open !== open) {
        box.spine.style.setProperty("--shade", open * .55);
        box.cover.style.setProperty("--shade", (1 - open) * .5);
        box.open = open;
      }
      const layer = Math.round(100 - distance * 4);
      if (box.layer !== layer) {
        box.button.style.zIndex = layer;
        box.layer = layer;
      }
    }
    geometryChanged = false;
    return lifting;
  }

  return { resize, draw };
}
