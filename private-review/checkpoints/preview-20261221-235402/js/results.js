(function () {
  var stage = document.getElementById("map-stage");
  var svg = document.getElementById("season-map");
  if (!stage || !svg) return;

  var VENUES = {
    home: { city: "Orange County", state: "CA", mx: 232, my: 538 },
    wfw: { city: "Pauma Valley", state: "CA", mx: 242, my: 552 },
    lir: { city: "Boulder City", state: "NV", mx: 298, my: 490 },
    sns: { city: "Wilseyville", state: "CA", mx: 252, my: 428 },
    nwef: { city: "Veneta", state: "OR", mx: 214, my: 292 },
    ds: { city: "Eureka Springs", state: "AR", mx: 828, my: 508 },
    amped: { city: "Bentonville", state: "AR", mx: 812, my: 492 },
    turkey: { city: "Tulsa", state: "OK", mx: 768, my: 522 },
    winman: { city: "Winchester", state: "WI", mx: 858, my: 318 }
  };

  var yearRow = document.getElementById("year-row");
  var stopRow = document.getElementById("stop-row");
  var detail = document.getElementById("map-detail");
  var status = document.getElementById("map-status");
  var playBtn = document.getElementById("map-play");
  var pauseBtn = document.getElementById("map-pause");
  var stopBtn = document.getElementById("map-stop");
  var routePath = svg.querySelector(".route");
  var traveledPath = svg.querySelector(".traveled");
  var van = document.getElementById("map-van");
  var pinLayer = document.getElementById("map-pins");
  var list = document.getElementById("results-list");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var year = 2026;
  var route = [];
  var segments = [];
  var current = 0;
  var u = 0;
  var dur = 0;
  var phase = "park";
  var playing = false;
  var paused = false;
  var gen = 0;
  var raf = 0;
  var timer = 0;
  var box = { w: 640, h: 480 };

  function readBox() {
    box.w = stage.clientWidth || 640;
    box.h = stage.clientHeight || 480;
  }
  readBox();
  if (window.ResizeObserver) {
    new ResizeObserver(function () {
      readBox();
      placePins();
    }).observe(stage);
  }

  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function sampleCurve(a, b) {
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    var len = Math.hypot(dx, dy) || 1;
    var bulge = Math.min(90, len * 0.18);
    var cx = (a.x + b.x) / 2 - (dy / len) * bulge * 0.2;
    var cy = (a.y + b.y) / 2 - bulge;
    var pts = [a];
    var steps = 40;
    for (var i = 1; i <= steps; i++) {
      var t = i / steps;
      var u1 = 1 - t;
      pts.push({
        x: u1 * u1 * a.x + 2 * u1 * t * cx + t * t * b.x,
        y: u1 * u1 * a.y + 2 * u1 * t * cy + t * t * b.y
      });
    }
    var dist = 0;
    for (var j = 1; j < pts.length; j++) dist += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
    return { pts: pts, dist: dist };
  }

  function pointAlong(seg, t) {
    var pts = seg.pts;
    if (t <= 0) return { x: pts[0].x, y: pts[0].y, a: 0 };
    if (t >= 1) {
      var last = pts[pts.length - 1];
      var prev = pts[pts.length - 2];
      return { x: last.x, y: last.y, a: Math.atan2(last.y - prev.y, last.x - prev.x) };
    }
    var target = seg.dist * t;
    var acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var step = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      if (acc + step >= target) {
        var k = step ? (target - acc) / step : 0;
        return {
          x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k,
          y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k,
          a: Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x)
        };
      }
      acc += step;
    }
    return { x: pts[0].x, y: pts[0].y, a: 0 };
  }

  function articlesFor(y) {
    if (!list) return [];
    return Array.prototype.slice.call(list.querySelectorAll('.stop[data-year="' + y + '"][data-venue]'))
      .filter(function (el) { return VENUES[el.getAttribute("data-venue")]; })
      .sort(function (a, b) {
        return Number(a.getAttribute("data-leg")) - Number(b.getAttribute("data-leg"));
      });
  }

  function seasonHeading() {
    return document.getElementById("season-" + year);
  }

  function jumpToSeason(e) {
    if (e) e.preventDefault();
    var heading = seasonHeading();
    if (!heading) return;
    heading.scrollIntoView({ block: "start" });
    heading.focus({ preventScroll: true });
  }

  function buildRoute() {
    var home = { id: "home", venue: VENUES.home, article: null, label: "Home" };
    var stops = articlesFor(year).map(function (el) {
      var id = el.getAttribute("data-venue");
      return { id: id, venue: VENUES[id], article: el, label: el.querySelector("h3").textContent };
    });
    route = [home].concat(stops);
    segments = [];
    for (var i = 0; i < route.length - 1; i++) {
      segments.push(sampleCurve(
        { x: route[i].venue.mx, y: route[i].venue.my },
        { x: route[i + 1].venue.mx, y: route[i + 1].venue.my }
      ));
    }
    var d = "";
    segments.forEach(function (seg, i) {
      seg.pts.forEach(function (p, j) {
        d += (i === 0 && j === 0 ? "M" : "L") + p.x.toFixed(1) + " " + p.y.toFixed(1) + " ";
      });
    });
    routePath.setAttribute("d", d);
    stopRow.innerHTML = route.map(function (stop, i) {
      return '<button type="button" data-stop="' + i + '">' + stop.label + "</button>";
    }).join("");
    pinLayer.innerHTML = route.map(function (stop, i) {
      return '<button type="button" class="map-pin" data-stop="' + i + '" data-x="' + stop.venue.mx + '" data-y="' + stop.venue.my + '" aria-label="' + stop.label + '">' + (i === 0 ? "H" : i) + "</button>";
    }).join("");
  }

  function seasonView() {
    var minX = 1600, minY = 900, maxX = 0, maxY = 0;
    route.forEach(function (stop) {
      minX = Math.min(minX, stop.venue.mx);
      maxX = Math.max(maxX, stop.venue.mx);
      minY = Math.min(minY, stop.venue.my);
      maxY = Math.max(maxY, stop.venue.my);
    });
    var pad = box.w < 520 ? 56 : 78;
    minX -= pad; maxX += pad; minY -= pad; maxY += pad;
    var w = Math.max(220, maxX - minX);
    var h = Math.max(180, maxY - minY);
    var aspect = box.h / Math.max(box.w, 1);
    if (h / w < aspect) h = w * aspect;
    else w = h / aspect;
    if (w > 1600) { w = 1600; h = Math.min(900, w * aspect); }
    if (h > 900) { h = 900; w = Math.min(1600, h / Math.max(aspect, 0.2)); }
    var cx = (minX + maxX) / 2;
    var cy = (minY + maxY) / 2;
    var vx = clamp(cx - w / 2, 0, Math.max(0, 1600 - w));
    var vy = clamp(cy - h / 2, 0, Math.max(0, 900 - h));
    if (minX < vx) vx = clamp(minX, 0, Math.max(0, 1600 - w));
    if (maxX > vx + w) vx = clamp(maxX - w, 0, Math.max(0, 1600 - w));
    if (minY < vy) vy = clamp(minY, 0, Math.max(0, 900 - h));
    if (maxY > vy + h) vy = clamp(maxY - h, 0, Math.max(0, 900 - h));
    return [vx, vy, w, h];
  }

  function pinPos(mx, my, vb) {
    var scale = Math.max(box.w / vb[2], box.h / vb[3]);
    var ox = (box.w - vb[2] * scale) / 2;
    var oy = (box.h - vb[3] * scale) / 2;
    return {
      left: ox + (mx - vb[0]) * scale,
      top: oy + (my - vb[1]) * scale
    };
  }

  function traveledD(upto) {
    if (!segments.length || upto <= 0) return "";
    var d = "";
    var started = false;
    for (var i = 0; i < segments.length && i < Math.ceil(upto); i++) {
      var t = i < Math.floor(upto) ? 1 : upto - i;
      var count = Math.max(1, Math.round(t * (segments[i].pts.length - 1)));
      for (var j = 0; j <= count; j++) {
        var p = segments[i].pts[j];
        d += (started ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1) + " ";
        started = true;
      }
    }
    return d;
  }

  function say(text) {
    if (status) status.textContent = text;
  }

  function shortDetail(stop) {
    if (!stop || stop.id === "home") {
      return "<p class=\"kicker\">Start</p><h2>Orange County, California</h2>";
    }
    var finish = stop.article && stop.article.querySelector(".finishes li");
    var place = stop.venue.city + ", " + stop.venue.state;
    return "<p class=\"kicker\">" + place + "</p><h2>" + stop.label + "</h2>" + (finish ? "<p>" + finish.textContent + "</p>" : "");
  }

  function showDetail() {
    var stop = route[current];
    Array.prototype.forEach.call(document.querySelectorAll(".stop"), function (el) {
      el.classList.remove("is-on");
    });
    var phone = window.matchMedia("(max-width: 899px)").matches;
    if (!stop || stop.id === "home") {
      detail.innerHTML = phone
        ? shortDetail(stop)
        : "<p class=\"kicker\">Start</p><h2>Orange County, California</h2>";
      say(year + ", start, Orange County");
      return;
    }
    if (stop.article) stop.article.classList.add("is-on");
    if (phone) {
      detail.innerHTML = shortDetail(stop);
    } else {
      var clone = stop.article.cloneNode(true);
      clone.removeAttribute("id");
      clone.classList.remove("is-on");
      Array.prototype.forEach.call(clone.querySelectorAll("[id]"), function (n) { n.removeAttribute("id"); });
      detail.replaceChildren(clone);
    }
    var city = stop.venue.city + ", " + stop.venue.state;
    say(year + ", " + stop.label + ", " + city);
  }

  function placePins(vb) {
    if (!vb) {
      var raw = (svg.getAttribute("viewBox") || "").trim();
      if (!raw) return;
      vb = raw.split(/[\s,]+/).map(Number);
    }
    var buttons = Array.prototype.slice.call(pinLayer.querySelectorAll(".map-pin"));
    var pts = buttons.map(function (btn) {
      var pos = pinPos(Number(btn.getAttribute("data-x")), Number(btn.getAttribute("data-y")), vb);
      return { btn: btn, left: pos.left, top: pos.top };
    });
    var minGap = 36;
    for (var n = 0; n < 8; n++) {
      for (var i = 0; i < pts.length; i++) {
        for (var j = i + 1; j < pts.length; j++) {
          var dx = pts[j].left - pts[i].left;
          var dy = pts[j].top - pts[i].top;
          var dist = Math.hypot(dx, dy) || 0.01;
          if (dist < minGap) {
            var push = (minGap - dist) / 2;
            var ux = dx / dist;
            var uy = dy / dist;
            pts[i].left -= ux * push;
            pts[i].top -= uy * push;
            pts[j].left += ux * push;
            pts[j].top += uy * push;
          }
        }
      }
    }
    pts.forEach(function (pt) {
      pt.btn.style.left = clamp(pt.left, 14, Math.max(14, box.w - 14)) + "px";
      pt.btn.style.top = clamp(pt.top, 14, Math.max(14, box.h - 14)) + "px";
    });
  }

  function inTransit() {
    return Boolean(segments[current] && (phase === "run") && (playing || paused));
  }

  function paint(full) {
    var from = route[Math.min(current, route.length - 1)];
    var moving = playing && !paused && phase === "run" && segments[current];
    var frozen = paused && phase === "run" && segments[current];
    var pos;
    if (moving || frozen) {
      pos = pointAlong(segments[current], ease(u));
    } else {
      pos = { x: from.venue.mx, y: from.venue.my, a: 0 };
    }
    var vb = seasonView();
    svg.setAttribute("viewBox", vb.map(function (n) { return n.toFixed(1); }).join(" "));
    var angle = pos.a ? (pos.a * 180 / Math.PI) : 0;
    van.setAttribute("transform", "translate(" + pos.x.toFixed(1) + " " + pos.y.toFixed(1) + ") rotate(" + angle.toFixed(1) + ")");
    var drawn = current + ((moving || frozen) ? ease(u) : 0);
    traveledPath.setAttribute("d", traveledD(drawn));
    placePins(vb);
    if (full === false) return;
    Array.prototype.forEach.call(pinLayer.querySelectorAll(".map-pin"), function (btn) {
      var i = Number(btn.getAttribute("data-stop"));
      btn.classList.toggle("is-on", i === current && !moving && !frozen);
      btn.classList.toggle("is-next", (moving || frozen) && i === current + 1);
    });
    Array.prototype.forEach.call(stopRow.querySelectorAll("[data-stop]"), function (btn) {
      var on = Number(btn.getAttribute("data-stop")) === current && !moving && !frozen;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Array.prototype.forEach.call(yearRow.querySelectorAll("[data-year]"), function (btn) {
      btn.setAttribute("aria-pressed", Number(btn.getAttribute("data-year")) === year ? "true" : "false");
    });
    if (!moving) showDetail();
    playBtn.textContent = paused ? "Resume" : "Play";
    playBtn.setAttribute("aria-pressed", playing && !paused ? "true" : "false");
    pauseBtn.disabled = !playing || paused;
    stopBtn.disabled = !playing && !paused && u === 0;
  }

  function haltTimers() {
    gen += 1;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    raf = 0;
    timer = 0;
  }

  function park() {
    playing = false;
    paused = false;
    phase = "park";
    u = 0;
    haltTimers();
    paint();
  }

  function begin(token) {
    if (token !== gen || !playing || paused) return;
    if (current >= route.length - 1) {
      playing = false;
      phase = "park";
      paint();
      return;
    }
    phase = "run";
    u = 0;
    dur = reduced ? 0 : Math.min(3400, 1000 + segments[current].dist * 3.4);
    paint();
    var t0 = performance.now();
    function step(now) {
      if (token !== gen || !playing || paused) return;
      u = dur === 0 ? 1 : Math.min(1, (now - t0) / dur);
      paint(u >= 1);
      if (u < 1) {
        raf = requestAnimationFrame(step);
        return;
      }
      current += 1;
      u = 0;
      phase = "hold";
      paint();
      if (current >= route.length - 1) {
        playing = false;
        phase = "park";
        paint();
        return;
      }
      timer = setTimeout(function () {
        if (token !== gen || !playing || paused) return;
        begin(token);
      }, reduced ? 450 : 780);
    }
    if (dur === 0) step(performance.now());
    else raf = requestAnimationFrame(step);
  }

  function continueRun(token, elapsed) {
    phase = "run";
    paint();
    var t0 = performance.now() - elapsed;
    function step(now) {
      if (token !== gen || !playing || paused) return;
      u = dur === 0 ? 1 : Math.min(1, (now - t0) / dur);
      paint(u >= 1);
      if (u < 1) {
        raf = requestAnimationFrame(step);
        return;
      }
      current += 1;
      u = 0;
      phase = "hold";
      paint();
      if (current >= route.length - 1) {
        playing = false;
        phase = "park";
        paint();
        return;
      }
      timer = setTimeout(function () {
        if (token !== gen || !playing || paused) return;
        begin(token);
      }, reduced ? 450 : 780);
    }
    raf = requestAnimationFrame(step);
  }

  function play() {
    if (playing && paused) {
      paused = false;
      var token = gen;
      if (phase === "hold") {
        timer = setTimeout(function () {
          if (token !== gen || !playing || paused) return;
          begin(token);
        }, 180);
      } else {
        continueRun(token, u * dur);
      }
      paint();
      return;
    }
    if (playing) return;
    if (current >= route.length - 1) current = 0;
    playing = true;
    paused = false;
    var token = ++gen;
    begin(token);
  }

  function pause() {
    if (!playing || paused) return;
    paused = true;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    paint();
  }

  function interrupt() {
    if (!playing && !paused) return;
    park();
  }

  function choose(index) {
    park();
    current = clamp(index, 0, route.length - 1);
    paint();
  }

  function setYear(next) {
    haltTimers();
    playing = false;
    paused = false;
    phase = "park";
    u = 0;
    year = next;
    current = 0;
    buildRoute();
    paint();
  }

  yearRow.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-year]");
    if (!btn) return;
    setYear(Number(btn.getAttribute("data-year")));
  });
  document.getElementById("map-panel").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-stop]");
    if (!btn) return;
    choose(Number(btn.getAttribute("data-stop")));
  });
  playBtn.addEventListener("click", play);
  pauseBtn.addEventListener("click", pause);
  stopBtn.addEventListener("click", function () { park(); });

  Array.prototype.forEach.call(document.querySelectorAll('a[href="#results-list"]'), function (link) {
    link.addEventListener("click", jumpToSeason);
  });

  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("touchmove", interrupt, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab" || e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
    var inMap = document.getElementById("map-panel").contains(document.activeElement);
    if (playing || paused) {
      var activating = (e.key === " " || e.key === "Enter") && document.activeElement && document.activeElement.tagName === "BUTTON";
      if (!activating) interrupt();
    }
    if (!inMap) return;
    if (e.key === "ArrowRight") { e.preventDefault(); choose(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); choose(Math.max(0, current - 1)); }
    if (e.key === "Escape") park();
  });

  var years = {};
  Array.prototype.forEach.call(list.querySelectorAll(".stop[data-year]"), function (el) {
    years[el.getAttribute("data-year")] = true;
  });
  Object.keys(years).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
    if (yearRow.querySelector('[data-year="' + y + '"]')) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-year", String(y));
    btn.textContent = String(y);
    yearRow.appendChild(btn);
  });

  buildRoute();
  paint();
})();
