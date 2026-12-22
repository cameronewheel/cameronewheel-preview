(function () {
  var link = document.querySelector("[data-play]");
  if (!link) return;
  link.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    var frame = link.closest(".video-frame");
    var id = link.closest("[data-video]").getAttribute("data-video");
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
    iframe.title = link.getAttribute("aria-label") || "YouTube video";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    link.classList.add("is-playing");
    frame.replaceChildren(iframe);
  });
})();
