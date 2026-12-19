(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var REPO = "tybit323/Arcs-Sparks-releases";
  var WEAPONS = ["Rocket", "Grenade", "Sword", "Thumper", "Cluster Bomb", "Homing Missile", "Poison Bomb",
    "Heal Bomb", "Molotov", "Shotgun", "Uzi", "Airstrike", "Bow", "Land Mine", "Flamethrower", "Frost Grenade",
    "Baseball Bat", "Teleport", "Bunker Buster", "Chain Kunai", "Frag Shell", "Barrel Bomb", "Sticky Charge",
    "Shaped Charge", "Thermobaric Shell", "Arc Bolt", "Meteor Sigil", "Blink Rune", "Frost Lance", "Mirror Ward",
    "Acid Spitter", "Spore Pod", "Thorn Vine", "Hive Bomb", "Carnivorous Bloom", "Railgun", "Gravity Grenade",
    "Recon Drone", "Nanite Cloud", "Orbital Laser", "Spirit Wisp", "Banshee Wail", "Fate Coin", "Soul Chain",
    "Hex Totem"];
  // In the game's numbering (see assets/pixel-data.js).
  var SPECIALTIES = ["ELEMENTALIST", "ENGINEER", "MYSTIC", "DEMOLITIONIST", "GEOMANCER"];
  var OUTLINE = "#0d0b16";

  // --- Pixel art as SVG ------------------------------------------------------

  // Squares, merged into runs along each row, as SVG rects.
  function runs(cells, fill) {
    var rows = {};
    cells.forEach(function (key) {
      var p = key.split(",");
      (rows[p[1]] = rows[p[1]] || []).push(+p[0]);
    });
    var out = "";
    Object.keys(rows).forEach(function (y) {
      var xs = rows[y].sort(function (a, b) { return a - b; });
      for (var i = 0; i < xs.length; ) {
        var j = i;
        while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1) j++;
        out += '<rect x="' + xs[i] + '" y="' + y + '" width="' + (xs[j] - xs[i] + 1) + '" height="1"/>';
        i = j + 1;
      }
    });
    return '<g fill="' + fill + '">' + out + "</g>";
  }

  // A bitmap with a one-square dark outline round its lit squares, as the game draws it.
  function svg(lit, dark, width, height, color, scale) {
    var edge = new Set(dark);
    lit.forEach(function (key) {
      var p = key.split(",").map(Number);
      for (var dy = -1; dy <= 1; dy++)
        for (var dx = -1; dx <= 1; dx++) edge.add((p[0] + dx) + "," + (p[1] + dy));
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 ' +
      width + " " + height + '" width="' + width * scale + '" height="' + height * scale + '">' +
      runs(edge, OUTLINE) + runs(lit, color) + "</svg>";
  }

  // Text in the game's font: letters 6 x 10, one starting every 8.
  function textSvg(text, color, scale) {
    var glyphs = window.PIXEL_GLYPHS, lit = new Set();
    var chars = Array.from(text.toUpperCase());
    chars.forEach(function (ch, i) {
      (glyphs[ch] || glyphs[" "]).forEach(function (row, y) {
        Array.from(row).forEach(function (c, x) {
          if (c === "#") lit.add((i * 8 + x + 1) + "," + (y + 1));
        });
      });
    });
    return svg(lit, [], chars.length * 8, 12, color, scale);
  }

  function emblemSvg(index, scale) {
    var lit = new Set(), dark = [];
    window.PIXEL_EMBLEMS[index].forEach(function (row, y) {
      Array.from(row).forEach(function (c, x) {
        if (c === "w") lit.add((x + 1) + "," + (y + 1));
        if (c === "k") dark.push((x + 1) + "," + (y + 1));
      });
    });
    return svg(lit, dark, 13, 13, window.SPECIALTY_COLORS[index], scale);
  }

  // Whole-number scales keep every square sharp; shrink only to fit.
  function fitScale(el) {
    var text = el.dataset.text || (el.dataset.text = el.textContent.trim());
    var want = +el.dataset.scale || 3;
    var units = Array.from(text).length * 8;
    var room;
    var button = el.closest(".cta .button");
    if (button) {
      // The row's width, less the button's own padding and border.
      room = el.closest(".cta").clientWidth - (button.offsetWidth - el.offsetWidth) - 2;
    } else if (el.closest(".sound")) {
      room = window.innerWidth - 96;
    } else {
      room = (el.parentElement.clientWidth || window.innerWidth) - 8;
    }
    return Math.max(1, Math.min(want, Math.floor(room / units)));
  }

  function renderText(el, scale) {
    var text = el.dataset.text || (el.dataset.text = el.textContent.trim());
    var color = getComputedStyle(el).getPropertyValue("--px").trim() || "#ffffff";
    el.innerHTML = textSvg(text, color, scale || fitScale(el)) + '<span class="sr">' + text + "</span>";
  }

  // Text in the same group (data-group) shares the smallest scale that fits all of it.
  function renderAllText() {
    var els = Array.from(document.querySelectorAll("[data-px]"));
    var groups = {};
    els.forEach(function (el) {
      if (!el.dataset.text) el.dataset.text = el.textContent.trim();
      el.innerHTML = "";  // measure the room without the old drawing in it
      var g = el.dataset.group;
      if (g) groups[g] = Math.min(groups[g] || 99, fitScale(el));
    });
    els.forEach(function (el) { renderText(el, el.dataset.group ? groups[el.dataset.group] : 0); });
  }

  // --- Weapons and specialties -------------------------------------------------

  function range(spec) {
    var p = spec.split("-").map(Number), out = [];
    for (var i = p[0]; i <= p[1]; i++) out.push(i);
    return out;
  }

  function iconRow(ids) {
    var row = document.createElement("div");
    row.className = "icons";
    ids.forEach(function (id) {
      var slot = document.createElement("span");
      slot.className = "slot";
      slot.title = WEAPONS[id];
      slot.innerHTML = '<i class="icon" style="--i:' + id + '" role="img" aria-label="' + WEAPONS[id] + '"></i>';
      row.appendChild(slot);
    });
    return row;
  }

  document.querySelectorAll("[data-icons]").forEach(function (el) {
    el.replaceWith(iconRow(range(el.dataset.icons)));
  });

  document.querySelectorAll(".class").forEach(function (card) {
    var s = +card.dataset.specialty, color = window.SPECIALTY_COLORS[s];
    card.style.setProperty("--c", color);
    var emblem = document.createElement("div");
    emblem.className = "emblem";
    emblem.innerHTML = emblemSvg(s, 5);
    var name = document.createElement("h3");
    name.setAttribute("data-px", "");
    name.dataset.scale = "3";
    name.dataset.group = "specialty";
    name.style.setProperty("--px", color);
    name.textContent = SPECIALTIES[s];
    var info = document.createElement("div");
    info.className = "info";
    info.appendChild(name);
    info.appendChild(card.querySelector("p"));
    card.appendChild(emblem);
    card.appendChild(info);
    card.appendChild(iconRow(range(card.dataset.items)));
  });

  renderAllText();
  var resizing;
  window.addEventListener("resize", function () {
    clearTimeout(resizing);
    resizing = setTimeout(renderAllText, 120);
  });

  // --- Downloads ---------------------------------------------------------------

  var mac = /Mac|iPhone|iPad/.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "");
  if (mac) {
    document.querySelectorAll(".cta").forEach(function (cta) {
      var m = cta.querySelector('[data-download="mac"]'), w = cta.querySelector('[data-download="windows"]');
      m.classList.add("primary");
      w.classList.remove("primary");
      cta.prepend(m);
    });
  }

  fetch("https://api.github.com/repos/" + REPO + "/releases/latest")
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (release) {
      var assets = release.assets || [];
      var files = {
        windows: assets.find(function (a) { return /\.exe$/i.test(a.name); }),
        mac: assets.find(function (a) { return /mac/i.test(a.name) && /\.zip$/i.test(a.name); })
      };
      document.querySelectorAll("[data-download]").forEach(function (a) {
        var file = files[a.dataset.download];
        if (file) {
          a.href = file.browser_download_url;
          a.title = file.name + " (" + Math.round(file.size / 1e6) + " MB)";
        }
      });
      document.querySelectorAll("[data-version]").forEach(function (el) {
        el.textContent = release.tag_name;
      });
    })
    .catch(function () { /* The buttons already lead to the latest release's page. */ });

  // --- Video -------------------------------------------------------------------

  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var videos = document.querySelectorAll("video");
  if (still) {
    videos.forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
  } else if ("IntersectionObserver" in window) {
    // Play only what is on screen.
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var p = e.target.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          e.target.pause();
        }
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { seen.observe(v); });
  }

  var trailer = document.getElementById("trailer");
  var sound = document.querySelector(".sound");
  sound.addEventListener("click", function () {
    trailer.muted = !trailer.muted;
    if (!trailer.muted) {
      trailer.currentTime = 0;
      trailer.play();
    }
    sound.setAttribute("aria-pressed", String(!trailer.muted));
    var label = sound.querySelector("[data-px]");
    label.dataset.text = trailer.muted ? "SOUND ON" : "SOUND OFF";
    renderText(label);
  });
})();
