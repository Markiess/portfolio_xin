"use strict";

function createShelfLabels(reduced) {
  const masks = [...document.querySelectorAll(".caption .mask")];
  const ease = "cubic-bezier(.2,.8,.2,1)";
  function change(work, direction, initial) {
    const values = [work.title, work.category + " / " + work.materials, String(work.year)];
    const previous = masks.map(mask => mask.lastElementChild);
    // Read all three interrupted slide positions before changing any of the masks.
    const starts = reduced.matches ? [] : previous.map(span => getComputedStyle(span).transform);
    masks.forEach((mask, i) => {
      const next = document.createElement("span");
      next.textContent = values[i];
      if (initial || reduced.matches) {
        mask.replaceChildren(next);
        return;
      }
      const old = previous[i];
      old.getAnimations().forEach(animation => animation.cancel());
      old.setAttribute("aria-hidden", "true");
      old.style.cssText = "position:absolute;inset:0";
      const leave = old.animate([
        { transform: starts[i] === "none" ? "translateY(0)" : starts[i] },
        { transform: "translateY(" + (-direction * 105) + "%)" }
      ], { duration: 650, easing: ease, fill: "both" });
      leave.onfinish = () => old.remove();
      mask.append(next);
      next.animate([{ transform: "translateY(" + (direction * 105) + "%)" }, { transform: "translateY(0)" }],
        { duration: 650, easing: ease });
    });

  }

  return { change };
}
