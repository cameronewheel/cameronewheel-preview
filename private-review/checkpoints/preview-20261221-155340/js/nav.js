(function () {
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("site-menu");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    if (open) menu.removeAttribute("hidden");
    else menu.setAttribute("hidden", "");
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.textContent = open ? "Close" : "Menu";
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
  var racing = document.querySelector(".racing");
  var racingBtn = document.querySelector(".racing-btn");
  if (racing && racingBtn) {
    racingBtn.addEventListener("click", function () {
      var open = racing.classList.toggle("is-open");
      racingBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!racing.contains(e.target)) {
        racing.classList.remove("is-open");
        racingBtn.setAttribute("aria-expanded", "false");
      }
    });
  }
})();
