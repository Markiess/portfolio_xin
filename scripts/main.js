"use strict";

(() => {
  const archive = document.querySelector("#archive");
  const page = document.querySelector("#page");
  const sheet = document.querySelector(".detail");
  const back = document.querySelector("#back");
  const tabs = [...document.querySelectorAll(".navigation a")];
  const indicator = document.querySelector(".indicator");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let route = "", frame = null, previous = 0;

  function requestFrame() {
    if (frame !== null || document.hidden) return;
    previous = performance.now();
    frame = requestAnimationFrame(render);
  }

  function render(now) {
    const dt = Math.max(0, Math.min(.05, (now - previous) / 1000));
    previous = now;
    const moving = !archive.hidden && shelf.draw(dt);
    const printing = detail.draw(now);
    frame = moving || printing ? requestAnimationFrame(render) : null;
  }

  const artwork = createArtwork();
  const detail = createWorkDetail({ artwork, reduced, requestFrame });
  const shelf = createShelf({
    artwork, reduced, requestFrame,
    openWork(work) { location.hash = "work/" + work.id; },
    isBrowsing: () => route === "portfolio" && sheet.hidden
  });

  function moveIndicator() {
    const tab = tabs.find(item => item.hasAttribute("aria-current"));
    indicator.style.width = tab.offsetWidth + "px";
    indicator.style.transform = "translateX(" + tab.offsetLeft + "px)";
  }

  function navigate() {
    let next = location.hash.slice(1) || "portfolio";
    const work = works.find(item => next === "work/" + item.id);
    const project = projects.find(item => next === "project/" + item.id);
    const pages = { about: aboutPage, projects: projectsPage, contact: contactPage, index: indexPage };
    if (!work && !project && !Object.hasOwn(pages, next) && next !== "portfolio") {
      history.replaceState(null, "", "#portfolio");
      next = "portfolio";
    }
    const old = route;
    route = next;
    const active = project ? "projects" : work || next === "index" ? "portfolio" : next;
    for (const tab of tabs) {
      if (tab.hash === "#" + active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
    moveIndicator();
    back.href = project ? "#projects" : next === "portfolio" ? "#index" : "#portfolio";
    back.textContent = project ? "Back / Projects" : next === "portfolio" ? "Work index" : "Back / Portfolio";
    back.setAttribute("aria-label", back.textContent);
    document.body.classList.toggle("inner-page", next !== "portfolio");
    page.hidden = Boolean(work) || next === "portfolio";
    archive.hidden = !page.hidden;
    archive.inert = Boolean(work);
    if (work) {
      shelf.measure();
      detail.open(work, shelf.selectImmediately(works.indexOf(work)));
    } else if (next === "portfolio") {
      shelf.measure();
      shelf.draw(0);
      if (!sheet.hidden) {
        archive.inert = true;
        detail.close(() => { archive.inert = false; shelf.focusCover(); });
      } else if (old) shelf.focusCover();
    } else {
      detail.reset();
      page.replaceChildren(project ? projectPage(project) : pages[next]());
      page.scrollTop = 0;
      page.querySelector("h1").focus({ preventScroll: true });
    }
    const title = work?.title || project?.title || (next === "index" ? "Work index" : tabs.find(tab => tab.hasAttribute("aria-current")).textContent);
    document.title = title + " | " + profile.name;
    requestFrame();
  }

  window.addEventListener("hashchange", navigate);
  document.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "Escape" && route !== "portfolio") {
      event.preventDefault();
      location.hash = back.hash;
      return;
    }
    if (route !== "portfolio" || !sheet.hidden) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      shelf.step(event.key === "ArrowLeft" ? -1 : 1);
    }
    if (event.key === "Enter" && (document.activeElement === document.body || document.activeElement.matches(".jewel-box"))) {
      event.preventDefault();
      shelf.openCurrent();
    }
  });

  function measure() {
    moveIndicator();
    if (!archive.hidden) shelf.measure();
  }
  window.addEventListener("resize", measure);
  reduced.addEventListener("change", requestFrame);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = null; }
    else requestFrame();
  });
  navigate();
  document.fonts.ready.then(measure);
})();
