(function () {
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("site-menu");
  var desktop = window.matchMedia("(min-width: 900px)");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    if (open) menu.removeAttribute("hidden");
    else menu.setAttribute("hidden", "");
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.textContent = open ? "Close" : "Menu";
  }
  function closeMenuForDesktop() {
    if (!desktop.matches) return;
    if (menu && !menu.hasAttribute("hidden")) setMenu(false);
    document.body.classList.remove("menu-open");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menu.hasAttribute("hidden"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hasAttribute("hidden")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }
  if (desktop.addEventListener) desktop.addEventListener("change", closeMenuForDesktop);
  else if (desktop.addListener) desktop.addListener(closeMenuForDesktop);
  closeMenuForDesktop();

  var racing = document.querySelector(".racing");
  var racingBtn = document.querySelector(".racing-btn");
  function closeRacing() {
    if (!racing || !racingBtn) return;
    racing.classList.remove("is-open");
    racing.classList.add("is-quiet");
    racingBtn.setAttribute("aria-expanded", "false");
  }
  if (racing && racingBtn) {
    racingBtn.addEventListener("click", function () {
      racing.classList.remove("is-quiet");
      var open = racing.classList.toggle("is-open");
      racingBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    racing.addEventListener("mouseleave", function () {
      racing.classList.remove("is-quiet");
    });
    document.addEventListener("click", function (e) {
      if (!racing.contains(e.target)) closeRacing();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!racing.classList.contains("is-open") && !racing.matches(":focus-within") && !racing.matches(":hover")) return;
      closeRacing();
      racingBtn.focus();
    });
  }
})();
