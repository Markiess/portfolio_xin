"use strict";

function createArtwork() {
  function register(edge, front, work) {
    front.style.backgroundImage = 'url("' + work.image + '")';
    edge.style.backgroundImage = 'url("' + (work.narrowImage || work.image) + '")';
    edge.parentElement.style.setProperty("--velvet", work.colour);
  }

  function showPoster(image, work) {
    image.setAttribute("href", work.detailImage || work.image);
  }

  return { register, showPoster };
}
