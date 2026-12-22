(function () {
  var root = document.getElementById("gear-root");
  if (!root) return;
  document.documentElement.classList.add("js");

  var layers = [
    { key: "neck", pieceId: "neck", worn: "/kit-worn/neck.png", plate: "/kit-plate/neck.png", z: 8, label: "Neck", home: { x: 50, y: 11, w: 30 }, orbit: { x: 18, y: 12, w: 18 }, peel: { x: 0, y: -18 }, order: 0 },
    { key: "bionic", pieceId: "main", worn: "/kit-worn/chest.png", plate: "/kit-plate/chest.png", z: 4, label: "Bionic", home: { x: 50, y: 26, w: 46 }, orbit: { x: 18, y: 28, w: 22 }, peel: { x: 0, y: -16 }, order: 1 },
    { key: "jacket", pieceId: "jacket", worn: "/kit-worn/jacket.png", plate: "/kit-plate/jacket.png", z: 3, label: "Jacket", home: { x: 50, y: 30, w: 70 }, orbit: { x: 82, y: 16, w: 22 }, peel: { x: 0, y: -22 }, order: 2 },
    { key: "shirt", pieceId: "football", worn: "/kit-worn/shirt.png", plate: "/kit-plate/shirt.png", z: 2, label: "Shirt", home: { x: 50, y: 28, w: 42 }, orbit: { x: 82, y: 32, w: 20 }, peel: { x: 0, y: 12 }, order: 3 },
    { key: "elbow-l", pieceId: "demon", worn: "/kit-worn/elbow.png", plate: "/kit-plate/elbow.png", z: 6, home: { x: 22, y: 36, w: 16 }, peel: { x: -22, y: 0 }, flip: true },
    { key: "elbow-r", pieceId: "demon", worn: "/kit-worn/elbow.png", plate: "/kit-plate/elbow.png", z: 6, label: "Elbows", home: { x: 78, y: 36, w: 16 }, orbit: { x: 18, y: 44, w: 16 }, peel: { x: 22, y: 0 }, order: 4 },
    { key: "kidney", pieceId: "kidney", worn: "/kit-worn/kidney.png", plate: "/kit-plate/kidney.png", z: 5, label: "Belt", home: { x: 50, y: 40, w: 48 }, orbit: { x: 82, y: 48, w: 22 }, peel: { x: 16, y: 0 }, order: 5 },
    { key: "hips", pieceId: "hips", worn: "/kit-worn/hips.png", plate: "/kit-plate/hips.png", z: 4, label: "Hips", home: { x: 50, y: 52, w: 38 }, orbit: { x: 82, y: 64, w: 20 }, peel: { x: 0, y: 14 }, order: 6 },
    { key: "d3o-l", pieceId: "d3o-knees", worn: "/kit-worn/knees_d3o.png", plate: "/kit-plate/knees_d3o.png", z: 5, home: { x: 37, y: 61, w: 19 }, peel: { x: -14, y: 0 }, flip: true },
    { key: "d3o-r", pieceId: "d3o-knees", worn: "/kit-worn/knees_d3o.png", plate: "/kit-plate/knees_d3o.png", z: 5, label: "D3O knees", home: { x: 63, y: 61, w: 19 }, orbit: { x: 82, y: 80, w: 16 }, peel: { x: 14, y: 0 }, order: 7 },
    { key: "scoyco-l", pieceId: "scoyco", worn: "/kit-worn/knees_race.png", plate: "/kit-plate/knees_race.png", z: 7, home: { x: 36, y: 63, w: 21 }, peel: { x: -24, y: 4 }, flip: true },
    { key: "scoyco-r", pieceId: "scoyco", worn: "/kit-worn/knees_race.png", plate: "/kit-plate/knees_race.png", z: 7, label: "Scoyco", home: { x: 64, y: 63, w: 21 }, orbit: { x: 18, y: 60, w: 16 }, peel: { x: 24, y: 4 }, order: 8 },
    { key: "ankle-l", pieceId: "t2", worn: "/kit-worn/ankles.png", plate: "/kit-plate/ankles.png", z: 6, home: { x: 38, y: 74, w: 14 }, peel: { x: -12, y: 0 }, flip: true },
    { key: "ankle-r", pieceId: "t2", worn: "/kit-worn/ankles.png", plate: "/kit-plate/ankles.png", z: 6, label: "Braces", home: { x: 62, y: 74, w: 14 }, orbit: { x: 18, y: 76, w: 14 }, peel: { x: 12, y: 0 }, order: 9 },
    { key: "shoe-l", pieceId: "landed", worn: "/kit-worn/shoes.png", plate: "/kit-plate/shoes.png", z: 8, home: { x: 36, y: 84, w: 22 }, peel: { x: -10, y: 10 }, flip: true },
    { key: "shoe-r", pieceId: "landed", worn: "/kit-worn/shoes.png", plate: "/kit-plate/shoes.png", z: 8, label: "Shoes", home: { x: 64, y: 84, w: 22 }, orbit: { x: 18, y: 90, w: 16 }, peel: { x: 10, y: 10 }, order: 10 }
  ];

  var buttons = Array.prototype.slice.call(root.querySelectorAll("[data-setup-btn]"));
  var sections = Array.prototype.slice.call(root.querySelectorAll("[data-setup]"));
  var stage = document.getElementById("kit-stage");
  var modes = document.getElementById("kit-modes");
  var current = "race";
  var selected = "";
  var exploded = false;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function section(id) {
    return sections.filter(function (s) { return s.getAttribute("data-setup") === id; })[0];
  }
  function itemIn(setupId, itemId) {
    var sec = section(setupId);
    if (!sec) return null;
    return sec.querySelector('[data-item="' + itemId + '"]');
  }
  function visibleArticle(itemId) {
    var target = itemIn(current, itemId);
    if (target) return target;
    return document.getElementById("item-" + current + "-" + itemId) || document.getElementById("item-" + itemId);
  }
  function setupForItem(itemId) {
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].querySelector('[data-item="' + itemId + '"]')) return sections[i].getAttribute("data-setup");
    }
    return current;
  }
  function inSetup(pieceId) {
    return Boolean(itemIn(current, pieceId));
  }
  function parseHash() {
    var hash = (window.location.hash || "").replace(/^#/, "");
    if (!hash) return { setup: "", item: "" };
    var byId = document.getElementById(hash);
    if (byId && byId.classList.contains("gear-item")) {
      var owner = byId.closest("[data-setup]");
      return {
        setup: owner ? owner.getAttribute("data-setup") : "",
        item: byId.getAttribute("data-item") || ""
      };
    }
    if (hash.indexOf("item-") !== 0) return { setup: "", item: "" };
    var rest = hash.slice(5);
    var prefixed = rest.match(/^(race|trail|casual)-(.+)$/);
    if (prefixed && itemIn(prefixed[1], prefixed[2])) {
      return { setup: prefixed[1], item: prefixed[2] };
    }
    return { setup: "", item: rest };
  }
  function syncUrl() {
    if (!selected) return;
    var next = window.location.pathname + "?setup=" + encodeURIComponent(current) + "&item=" + encodeURIComponent(selected);
    if (window.location.pathname + window.location.search !== next) {
      history.replaceState(null, "", next);
    }
  }
  function showPhoto(article, on) {
    var photo = article && article.querySelector(".inline-photo");
    if (!photo) return;
    if (on) photo.style.display = "block";
    else photo.style.removeProperty("display");
  }

  function buildStage() {
    if (!stage) return;
    stage.innerHTML =
      '<svg class="kit-ghost" viewBox="0 0 120 280" aria-hidden="true"><path fill="currentColor" d="M60 18c12 0 20 10 20 22s-8 20-20 20-20-8-20-20 8-22 20-22zm-28 52c8-8 18-12 28-12s20 4 28 12l14 36-16 8-6-16v96h-16V168h-8v26H40V98l-6 16-16-8 14-36z"/></svg>' +
      layers.map(function (layer) {
        return '<button class="kit-piece" type="button" data-piece="' + layer.pieceId + '" data-key="' + layer.key + '" aria-label="' + (layer.label || "Kit piece") + '"><img class="worn" src="' + layer.worn + '" alt=""><img class="plate" src="' + layer.plate + '" alt="">' + (layer.label ? '<span class="kit-tag">' + layer.label + "</span>" : "") + "</button>";
      }).join("");
  }

  function place() {
    if (!stage) return;
    stage.classList.toggle("is-explode", exploded);
    layers.forEach(function (layer) {
      var el = stage.querySelector('[data-key="' + layer.key + '"]');
      var shown = inSetup(layer.pieceId);
      var hero = Boolean(layer.orbit);
      var pos = exploded && hero ? layer.orbit : layer.home;
      var delay = reduced ? 0 : (exploded ? layer.order || 0 : 10 - (layer.order || 0)) * 36;
      var peel = !exploded && layer.pieceId === selected ? layer.peel : { x: 0, y: 0 };
      var flip = layer.flip && !exploded ? " scaleX(-1)" : "";
      el.hidden = !shown;
      el.style.left = pos.x + "%";
      el.style.top = pos.y + "%";
      el.style.width = pos.w + "%";
      el.style.zIndex = layer.pieceId === selected ? "9" : String(layer.z);
      el.style.setProperty("--d", delay + "ms");
      el.style.transform = "translate(-50%,-50%) translate(" + peel.x + "px," + peel.y + "px)" + flip;
      el.classList.toggle("is-hero", hero);
      el.classList.toggle("is-gone", exploded && !hero);
      el.classList.toggle("is-lit", shown && layer.pieceId === selected && (!exploded || hero));
      el.setAttribute("aria-pressed", layer.pieceId === selected ? "true" : "false");
    });
  }

  function selectItem(itemId, scroll) {
    var sec = section(current);
    if (!sec) return;
    var target = visibleArticle(itemId);
    if (!target || !sec.contains(target)) return;
    selected = itemId;
    Array.prototype.forEach.call(root.querySelectorAll(".gear-item"), function (li) {
      var on = li === target;
      li.classList.toggle("is-on", on);
      var pick = li.querySelector(".item-pick");
      if (pick) pick.setAttribute("aria-pressed", on ? "true" : "false");
      showPhoto(li, on);
    });
    place();
    syncUrl();
    if (scroll && target) target.scrollIntoView({ block: "nearest" });
  }

  function show(setupId, itemId, scroll) {
    if (!section(setupId)) setupId = "race";
    current = setupId;
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-setup-btn") === setupId ? "true" : "false");
    });
    sections.forEach(function (sec) {
      sec.hidden = sec.getAttribute("data-setup") !== setupId;
    });
    var sec = section(setupId);
    var first = sec && sec.querySelector("[data-item]");
    var next = itemId && itemIn(setupId, itemId) ? itemId : (first ? first.getAttribute("data-item") : "");
    selectItem(next, scroll);
  }

  buildStage();

  root.addEventListener("click", function (e) {
    var setupBtn = e.target.closest("[data-setup-btn]");
    if (setupBtn) {
      show(setupBtn.getAttribute("data-setup-btn"), "", false);
      return;
    }
    var modeBtn = e.target.closest("[data-mode]");
    if (modeBtn && modes && modes.contains(modeBtn)) {
      exploded = modeBtn.getAttribute("data-mode") === "explode";
      Array.prototype.forEach.call(modes.querySelectorAll("[data-mode]"), function (btn) {
        btn.setAttribute("aria-pressed", btn === modeBtn ? "true" : "false");
      });
      place();
      return;
    }
    var pieceBtn = e.target.closest("[data-piece]");
    if (pieceBtn && stage && stage.contains(pieceBtn) && !pieceBtn.hidden) {
      var pieceId = pieceBtn.getAttribute("data-piece");
      if (inSetup(pieceId)) selectItem(pieceId, true);
      return;
    }
    var pick = e.target.closest(".item-pick");
    if (!pick || !root.contains(pick)) return;
    var id = pick.getAttribute("data-item-btn");
    if (id) selectItem(id, false);
  });

  var params = new URLSearchParams(window.location.search);
  var fromQuery = params.get("setup");
  var item = params.get("item");
  var hashed = parseHash();
  if (hashed.item) item = item || hashed.item;
  if (hashed.setup && !fromQuery) fromQuery = hashed.setup;
  if (item && !fromQuery) fromQuery = setupForItem(item);
  if (item && fromQuery && !itemIn(fromQuery, item)) fromQuery = setupForItem(item);
  show(fromQuery || "race", item || "", Boolean(item));
})();
