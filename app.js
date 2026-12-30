/*
 * LocalPaperAI — Option 4: Night-Drive Editorial Monograph
 * Interactive vehicle quick-picker, OEM night illumination, real 1920x720 screenshot switcher,
 * persistent bottom Quick-Flash Dock, live GitHub release resolver, and zero-account Concierge Desk.
 */
(function () {
  "use strict";

  var SCREENS = {
    wireless: {
      nightSrc: "assets/screens/tab-wireless.png",
      daySrc: "assets/screens/tab-wireless.png",
      tag: "01 · CarPlay & SSH (v2.9.0)",
      text: "5 GHz wireless CarPlay & Android Auto, Apple/Google Maps EV battery routing (kWh & CCS2/NACS), and Cluster/HUD TBT filter."
    },
    split: {
      nightSrc: "assets/screens/split-ev-dark.jpg",
      daySrc: "assets/screens/split-ev.jpg",
      tag: "02 · Split-Screen EV Telemetry",
      text: "Real-time traction kW, per-km consumption bar graph, HV & 12V battery state, and cell temperatures beside Maps or Media."
    },
    vehicle: {
      nightSrc: "assets/screens/tab-vehicle.png",
      daySrc: "assets/screens/tab-vehicle.png",
      tag: "03 · 800V Preconditioning & Controls",
      text: "Manual 1-tap and Google/Apple Maps automatic DC fast-charger battery heating, ISLA chime mute, HUD brightness, and Star (★) remap."
    },
    climate: {
      nightSrc: "assets/screens/tab-climate.png",
      daySrc: "assets/screens/tab-climate.png",
      tag: "04 · Cold-Start & Bluelink Climate",
      text: "Automatic heated or ventilated seats and steering wheel on cold ignition and during Bluelink remote climatization."
    },
    home: {
      nightSrc: "assets/screens/home-dark.png",
      fallbackSrc: "assets/screens/home-grid.jpg",
      daySrc: "assets/screens/home-grid.jpg",
      tag: "05 · Native Factory Home Grid",
      text: "IONIQ Control and on-screen Terminal tiles mounted cleanly into Hyundai eco3.0, Kia new2.0, and Genesis Home screens."
    },
    tools: {
      nightSrc: "assets/screens/tab-tools.png",
      daySrc: "assets/screens/terminal-day.jpg",
      tag: "06 · Tools, CAN Logger & On-Screen Terminal",
      text: "1-tap Export All to USB, live boot & service logs, CAN bus logger, custom boot logos, and full touch Terminal."
    },
    settings: {
      nightSrc: "assets/screens/tab-settings.png",
      daySrc: "assets/screens/tab-settings.png",
      tag: "07 · Settings, Languages & OEM Themes",
      text: "9 built-in languages (EN, IT, DE, FR, ES, SV, PL, SK, TR) and automatic Hyundai, Kia, and Genesis Day/Night palettes."
    }
  };

  var CARS = [
    {
      id: "ioniq6",
      shortName: "IONIQ 6",
      name: "Hyundai IONIQ 6",
      meta: "CE_E · 260128 / 260820",
      theme: "hyundai",
      warn: false,
      noteTitle: "Hyundai IONIQ 6 (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, CarPlay Ultra, cluster & AR-HUD turn-by-turn, Now Playing artwork, 800V preconditioning, auto-heat, and CAN-FD EV telemetry."
    },
    {
      id: "ioniq5",
      shortName: "IONIQ 5",
      name: "Hyundai IONIQ 5",
      meta: "NE_E · 260128 / 260820",
      theme: "hyundai",
      warn: false,
      noteTitle: "Hyundai IONIQ 5 Gen5W_L (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, CarPlay Ultra, AR-HUD + cluster turn-by-turn, Apple Maps EV routing, 800V preconditioning, and EV dashboard."
    },
    {
      id: "ev6_wifi",
      shortName: "EV6",
      name: "Kia EV6 (built-in Wi-Fi)",
      meta: "CV · 260128 / 260820",
      theme: "kia",
      warn: false,
      noteTitle: "Kia EV6 — Wi-Fi Equipped (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay & Android Auto, cluster + AR-HUD turn-by-turn, Kia UI palette, 800V battery preconditioning, and split-screen EV telemetry."
    },
    {
      id: "ev6_usb",
      shortName: "EV6 USB Wi-Fi",
      name: "Kia EV6 (no built-in Wi-Fi)",
      meta: "vbtd-63 + USB Wi-Fi",
      theme: "kia",
      warn: true,
      noteTitle: "Kia EV6 without internal Wi-Fi (vbtd-63)",
      note: "Car-verified on 260128 & 260820 with a 5 GHz USB Wi-Fi adapter (TP-Link Archer T3U or T2U) plugged through an unpowered USB 2.0 data hub. Without the adapter inserted, wired projection stays 100% stock."
    },
    {
      id: "inster",
      shortName: "Inster",
      name: "Hyundai Inster / Casper",
      meta: "AX_E · 260128 / 260820",
      theme: "hyundai",
      warn: false,
      noteTitle: "Hyundai Inster / Casper Electric (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay & Android Auto, 2D cluster turn-by-turn, Inster 0x558/0x227 battery preconditioning, and 2D M-CAN EV telemetry."
    },
    {
      id: "kona",
      shortName: "Kona EV",
      name: "Hyundai Kona Electric",
      meta: "OS_E_PE · 260128 / 260820",
      theme: "hyundai",
      warn: false,
      noteTitle: "Hyundai Kona Electric MY21–23 (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless projection, cluster turn-by-turn, and full 2D M-CAN EV telemetry (HV SoC, range, traction/climate/battery-care kW, outside °C, and 12V SoC)."
    },
    {
      id: "tucson",
      shortName: "Tucson",
      name: "Hyundai Tucson (NX4)",
      meta: "NX4 · 260128 / 260820",
      theme: "hyundai",
      warn: false,
      noteTitle: "Hyundai Tucson NX4 (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, 3Gen digital cluster turn-by-turn (Apple Maps, Google Maps & ABRP), Now Playing, and automatic ICE/HEV IONIQ Tools mode."
    },
    {
      id: "elantra",
      shortName: "Elantra / i30",
      name: "Hyundai Elantra / i30 Sedan",
      meta: "CN7_PE · 260128 / 260820",
      theme: "hyundai",
      warn: false,
      noteTitle: "Hyundai Elantra / i30 Sedan CN7_PE (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, cluster turn-by-turn, Now Playing, and IONIQ Tools (automatic ICE/HEV profile)."
    },
    {
      id: "sportage",
      shortName: "Sportage",
      name: "Kia Sportage (NQ5)",
      meta: "260128 / 260820 / 260319 Beta",
      theme: "kia",
      warn: true,
      noteTitle: "Kia Sportage NQ5",
      note: "Firmware 260128 and 260820 run on Stable; firmware 260319 is supported on the Beta track while final road-test sign-off completes."
    },
    {
      id: "genesis",
      shortName: "Genesis",
      name: "Genesis GV60 / G80 (S5W_L)",
      meta: "JW1 / RG3 · 260128 / 260820",
      theme: "genesis",
      warn: false,
      noteTitle: "Genesis GV60 / G80 & Other S5W_L Units",
      note: "Includes native Genesis Champagne Bronze UI theme and JW1 GV60 boot-logo support on Beta (v2.9.0-beta6+). Preflight verifies exact binary hashes first and exits untouched if unsupported."
    }
  ];

  var PACKAGES = [
    {
      id: "aio",
      shortTitle: "All-in-One Bundle",
      title: "All-in-One Bundle (addioCable + IONIQ Tools)",
      tag: "Recommended",
      sub: "Installs wireless CarPlay/Android Auto and the IONIQ Tools touchscreen app together.",
      repo: "addio",
      asset: "IONIQ-AIO-USB-Install.zip"
    },
    {
      id: "tools_only",
      shortTitle: "IONIQ Tools Only",
      title: "IONIQ Tools Only",
      tag: "App standalone",
      sub: "Installs or updates only the on-screen IONIQ Tools app without modifying wireless projection.",
      repo: "tools",
      asset: "IONIQ-Tools-USB-Install.zip"
    },
    {
      id: "wireless_only",
      shortTitle: "addioCable Only",
      title: "addioCable Only",
      tag: "Bridge standalone",
      sub: "Wireless CarPlay, Wireless Android Auto, and cluster/HUD turn-by-turn without the Home screen app.",
      repo: "addio",
      asset: "addioCable-USB-Install.zip"
    },
    {
      id: "luce",
      shortTitle: "Luce Ambient",
      title: "Luce Ambient Controller",
      tag: "Optional add-on",
      sub: "Multi-zone interior RGB ambient lighting add-on (coexists with IONIQ Tools).",
      repo: "luce",
      asset: "luce-USB-Install.zip"
    },
    {
      id: "collect",
      shortTitle: "Collect Logs",
      title: "Collect Diagnostic Logs",
      tag: "Read-only",
      sub: "Exports redacted diagnostic logs to the USB stick in ~15 seconds without rebooting.",
      repo: "addio",
      asset: "IONIQ-AIO-USB-Collect-Logs.zip"
    },
    {
      id: "uninstall",
      shortTitle: "Factory Uninstall",
      title: "Factory Uninstall",
      tag: "Rollback",
      sub: "Removes addioCable and IONIQ Tools and reboots cleanly back to stock firmware.",
      repo: "addio",
      asset: "IONIQ-AIO-USB-Uninstall.zip"
    }
  ];

  var state = {
    theme: "hyundai",
    activeScreen: "wireless",
    manualScreenChosen: false,
    selectedCar: CARS[0],
    selectedPkg: PACKAGES[0],
    channel: "stable",
    intakeKind: "bug",
    intakeEndpoint: "https://localpaperai-intake.localpaper.workers.dev/api/intake",
    attachedLogName: "",
    attachedLogText: "",
    releases: {
      addio: { stableTag: "v1.2.104", betaTag: "v1.2.105-beta6", stableAssets: {}, betaAssets: {} },
      tools: { stableTag: "v2.8.66", betaTag: "v2.9.0-beta6", stableAssets: {}, betaAssets: {} },
      luce: { stableTag: "v0.4.0", betaTag: "", stableAssets: {}, betaAssets: {} }
    }
  };

  function resolveScreenSrc(key) {
    var spec = SCREENS[key] || SCREENS.wireless;
    return state.theme === "day" ? (spec.daySrc || spec.nightSrc) : spec.nightSrc;
  }

  function showScreen(key, markManual) {
    var spec = SCREENS[key];
    if (!spec) return;
    state.activeScreen = key;
    if (markManual) state.manualScreenChosen = true;

    var tabs = document.querySelectorAll(".hu-tab");
    for (var i = 0; i < tabs.length; i++) {
      var match = tabs[i].getAttribute("data-screen") === key;
      tabs[i].classList.toggle("active", match);
    }

    var img = document.getElementById("hu-preview-img");
    var nextSrc = resolveScreenSrc(key);
    if (img.getAttribute("data-cur-src") !== nextSrc) {
      img.classList.add("fading");
      img.onerror = function () {
        if (spec.fallbackSrc && img.getAttribute("data-cur-src") !== spec.fallbackSrc) {
          img.setAttribute("data-cur-src", spec.fallbackSrc);
          img.src = spec.fallbackSrc;
        }
        img.classList.remove("fading");
      };
      img.onload = function () {
        img.classList.remove("fading");
      };
      img.setAttribute("data-cur-src", nextSrc);
      img.src = nextSrc;
    }

    document.getElementById("hu-caption-tag").textContent = spec.tag;
    document.getElementById("hu-caption-text").textContent = spec.text;
  }

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    var btns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-set-theme") === theme);
    }
    showScreen(state.activeScreen, false);
    try { localStorage.setItem("lp_monograph_theme", theme); } catch (e) {}
  }

  try {
    var saved = localStorage.getItem("lp_monograph_theme");
    if (saved && /^(hyundai|kia|genesis|day)$/.test(saved)) {
      setTheme(saved);
    }
  } catch (e) {}

  document.addEventListener("click", function (ev) {
    var tb = ev.target.closest("[data-set-theme]");
    if (tb) {
      setTheme(tb.getAttribute("data-set-theme"));
      return;
    }
    var sb = ev.target.closest("[data-screen]");
    if (sb) {
      showScreen(sb.getAttribute("data-screen"), true);
    }
  });

  function repoSlug(key) {
    if (key === "tools") return "LocalPaperAI/ioniqApp";
    if (key === "luce") return "LocalPaperAI/luce";
    return "LocalPaperAI/addioCable-HyundaiCarplay";
  }

  function resolveDownload(pkg, channel) {
    var r = state.releases[pkg.repo];
    var slug = repoSlug(pkg.repo);
    if (channel === "beta" && r.betaTag) {
      return {
        url: r.betaAssets[pkg.asset] || ("https://github.com/" + slug + "/releases/download/" + r.betaTag + "/" + pkg.asset),
        tag: r.betaTag,
        isBeta: true
      };
    }
    return {
      url: r.stableAssets[pkg.asset] || ("https://github.com/" + slug + "/releases/latest/download/" + pkg.asset),
      tag: r.stableTag,
      isBeta: false
    };
  }

  function selectCar(car) {
    state.selectedCar = car;
    if (car.id === "sportage" || car.id === "genesis") {
      state.channel = "beta";
    }
    if (state.theme !== "day") {
      setTheme(car.theme);
    }
    var ci = document.getElementById("f-car");
    if (ci && (!ci.value || ci.getAttribute("data-autofilled") === "1")) {
      ci.value = car.name;
      ci.setAttribute("data-autofilled", "1");
    }
    renderWizard();
  }

  var carInputEl = document.getElementById("f-car");
  if (carInputEl) {
    carInputEl.addEventListener("input", function () {
      carInputEl.setAttribute("data-autofilled", "0");
    });
  }

  function renderHeroCarPills() {
    var strip = document.getElementById("hero-car-pills");
    if (!strip) return;
    strip.innerHTML = "";
    CARS.forEach(function (car) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "car-pill" + (state.selectedCar.id === car.id ? " active" : "");
      btn.textContent = car.shortName;
      btn.addEventListener("click", function () {
        selectCar(car);
      });
      strip.appendChild(btn);
    });
  }

  function renderWizard() {
    renderHeroCarPills();

    var rail = document.getElementById("car-rail");
    rail.innerHTML = "";
    CARS.forEach(function (car) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "car-item" + (state.selectedCar.id === car.id ? " active" : "");
      var t = document.createElement("span");
      t.className = "car-item-title";
      t.textContent = car.name;
      var s = document.createElement("span");
      s.className = "car-item-sub mono";
      s.textContent = car.meta;
      b.appendChild(t);
      b.appendChild(s);
      b.addEventListener("click", function () {
        selectCar(car);
      });
      rail.appendChild(b);
    });

    var rows = document.getElementById("pkg-rows");
    rows.innerHTML = "";
    PACKAGES.forEach(function (pkg) {
      var sel = state.selectedPkg.id === pkg.id;
      var row = document.createElement("div");
      row.className = "pkg-row" + (sel ? " selected" : "");
      row.tabIndex = 0;
      row.setAttribute("role", "radio");
      row.setAttribute("aria-checked", sel ? "true" : "false");

      var chk = document.createElement("div");
      chk.className = "usm-chk";
      chk.textContent = "✓";

      var body = document.createElement("div");
      var title = document.createElement("div");
      title.className = "pkg-title";
      var ts = document.createElement("span");
      ts.textContent = pkg.title;
      title.appendChild(ts);
      if (pkg.tag) {
        var tg = document.createElement("span");
        tg.className = "pkg-note-tag mono";
        tg.textContent = "· " + pkg.tag;
        title.appendChild(tg);
      }
      var sub = document.createElement("div");
      sub.className = "pkg-sub";
      sub.textContent = pkg.sub;
      body.appendChild(title);
      body.appendChild(sub);

      row.appendChild(chk);
      row.appendChild(body);
      function pick() {
        state.selectedPkg = pkg;
        renderWizard();
      }
      row.addEventListener("click", pick);
      row.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick();
        }
      });
      rows.appendChild(row);
    });

    var cbs = document.querySelectorAll("[data-channel]");
    for (var i = 0; i < cbs.length; i++) {
      cbs[i].classList.toggle("active", cbs[i].getAttribute("data-channel") === state.channel);
    }
    document.getElementById("channel-label").textContent = state.channel === "beta" ? "Beta" : "Stable";

    var noteBox = document.getElementById("car-compat-note");
    noteBox.className = "compat-note" + (state.selectedCar.warn ? " warn" : "");
    noteBox.querySelector("strong").textContent = state.selectedCar.noteTitle;
    document.getElementById("car-compat-text").textContent = state.selectedCar.note;

    var dl = resolveDownload(state.selectedPkg, state.channel);
    document.getElementById("dl-version-badge").textContent = dl.tag;
    document.getElementById("dl-filename").textContent = state.selectedPkg.asset;
    document.getElementById("dl-filemeta").textContent =
      state.selectedCar.name + " · " + dl.tag + (dl.isBeta ? " (pre-release)" : " (stable)");
    document.getElementById("dl-primary-btn").href = dl.url;
    document.getElementById("dl-btn-label").textContent = "Download " + state.selectedPkg.asset;

    // Sync Persistent Bottom USB Quick-Flash Dock
    document.getElementById("dock-car-name").textContent = state.selectedCar.name;
    document.getElementById("dock-car-meta").textContent = state.selectedCar.meta;
    document.getElementById("dock-pkg-name").textContent = state.selectedPkg.shortTitle;
    document.getElementById("dock-ch-stable").textContent = "Stable " + state.releases[state.selectedPkg.repo].stableTag;
    var bTag = state.releases[state.selectedPkg.repo].betaTag;
    var dockBetaBtn = document.getElementById("dock-ch-beta");
    if (bTag) {
      dockBetaBtn.style.display = "";
      dockBetaBtn.textContent = "Beta " + bTag;
    } else {
      dockBetaBtn.style.display = "none";
    }
    document.getElementById("dock-dl-btn").href = dl.url;
    document.getElementById("dock-dl-label").textContent = "Download " + (state.selectedPkg.id === "aio" ? "USB Zip" : state.selectedPkg.shortTitle);

    var liveVer = document.getElementById("hu-live-ver");
    if (liveVer) {
      liveVer.textContent =
        "IONIQ CONTROL " + (state.releases.tools.betaTag || state.releases.tools.stableTag) +
        " · ADDIOCABLE " + state.releases.addio.stableTag;
    }
  }

  var chBtns = document.querySelectorAll("[data-channel]");
  for (var i = 0; i < chBtns.length; i++) {
    chBtns[i].addEventListener("click", function () {
      state.channel = this.getAttribute("data-channel");
      renderWizard();
    });
  }

  showScreen("wireless", false);
  renderWizard();

  function mapAssets(rel) {
    var m = {};
    if (rel && Array.isArray(rel.assets)) {
      rel.assets.forEach(function (a) {
        if (a && a.name && a.browser_download_url) m[a.name] = a.browser_download_url;
      });
    }
    return m;
  }

  function fetchReleases(key, slug) {
    fetch("https://api.github.com/repos/" + slug + "/releases?per_page=8")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (list) {
        if (!Array.isArray(list)) return;
        var st = null, bt = null;
        for (var j = 0; j < list.length; j++) {
          if (list[j].draft) continue;
          if (!list[j].prerelease && !st) st = list[j];
          if (list[j].prerelease && !bt) bt = list[j];
        }
        if (st) {
          state.releases[key].stableTag = st.tag_name;
          state.releases[key].stableAssets = mapAssets(st);
        }
        if (bt) {
          state.releases[key].betaTag = bt.tag_name;
          state.releases[key].betaAssets = mapAssets(bt);
        }
        var elAddio = document.getElementById("ver-addio-stable");
        var elTools = document.getElementById("ver-tools");
        var elLuce = document.getElementById("ver-luce");
        if (elAddio) {
          elAddio.textContent = state.releases.addio.stableTag +
            (state.releases.addio.betaTag ? " / " + state.releases.addio.betaTag : "");
        }
        if (elTools) {
          elTools.textContent = state.releases.tools.stableTag +
            (state.releases.tools.betaTag ? " / " + state.releases.tools.betaTag : "");
        }
        if (elLuce) {
          elLuce.textContent = state.releases.luce.stableTag +
            (state.releases.luce.betaTag ? " / " + state.releases.luce.betaTag : "");
        }
        renderWizard();
      })
      .catch(function () {});
  }

  fetchReleases("addio", "LocalPaperAI/addioCable-HyundaiCarplay");
  fetchReleases("tools", "LocalPaperAI/ioniqApp");
  fetchReleases("luce", "LocalPaperAI/luce");

  fetch("config.json")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) {
      if (cfg && typeof cfg.intakeEndpoint === "string" && cfg.intakeEndpoint.trim()) {
        state.intakeEndpoint = cfg.intakeEndpoint.trim();
      }
    })
    .catch(function () {});

  function loadTickets() {
    var feed = document.getElementById("live-issues-feed");
    Promise.all([
      fetch("https://api.github.com/repos/LocalPaperAI/ioniqApp/issues?state=all&per_page=5").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      fetch("https://api.github.com/repos/LocalPaperAI/addioCable-HyundaiCarplay/issues?state=all&per_page=5").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      var list = []
        .concat(Array.isArray(res[0]) ? res[0].map(function (x) { x._p = "ioniqApp"; return x; }) : [])
        .concat(Array.isArray(res[1]) ? res[1].map(function (x) { x._p = "addioCable"; return x; }) : [])
        .filter(function (x) { return x && !x.pull_request && x.title; });
      list.sort(function (a, b) { return new Date(b.updated_at) - new Date(a.updated_at); });
      list = list.slice(0, 8);
      if (!list.length) {
        feed.innerHTML = '<div class="tracker-empty">No recent tickets loaded.</div>';
        return;
      }
      feed.innerHTML = "";
      list.forEach(function (it) {
        var a = document.createElement("a");
        a.className = "tracker-row";
        a.href = it.html_url;
        a.target = "_blank";
        a.rel = "noopener";

        var left = document.createElement("div");
        var tt = document.createElement("div");
        tt.className = "tracker-title";
        tt.textContent = it.title;
        var mm = document.createElement("div");
        mm.className = "tracker-meta mono";
        mm.textContent = it._p + " #" + it.number + " · " + (it.comments || 0) + " comments";
        left.appendChild(tt);
        left.appendChild(mm);

        var st = document.createElement("span");
        st.className = "tracker-state mono" + (it.state === "closed" ? " closed" : "");
        st.textContent = it.state === "closed" ? "closed" : "open";

        a.appendChild(left);
        a.appendChild(st);
        feed.appendChild(a);
      });
    });
  }
  loadTickets();

  function scrubTextWithStats(raw) {
    if (!raw) return { text: "", psks: 0, vins: 0, macs: 0 };
    var psks = 0, vins = 0, macs = 0;
    var text = String(raw)
      .replace(/((?:wpa_passphrase|passphrase|ap_psk|psk)\s*[=:]\s*)([^\r\n]+)/gi, function (_, k) {
        psks++;
        return k + "[REDACTED]";
      })
      .replace(/\b[A-HJ-NPR-Z0-9]{17}\b/g, function (tok) {
        if (/^(KMH|KN|TMA|KNA|KM8|5NM|5XY|MAL)/i.test(tok)) {
          vins++;
          return "[VIN-REDACTED]";
        }
        return tok;
      })
      .replace(/\b([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}\b/g, function (mac) {
        macs++;
        var p = mac.split(":");
        return p[0] + ":" + p[1] + ":XX:XX:XX:" + p[5];
      });
    return { text: text, psks: psks, vins: vins, macs: macs };
  }

  function scrubText(raw) {
    return scrubTextWithStats(raw).text;
  }

  function detectFromLog(text, fname) {
    var out = { fw: "", car: "", ver: "" };
    var fw = text.match(/[A-Z0-9_]+\.[A-Z]+\.S5W_L\.[0-9.]+\.(260128|260319|260820|[0-9]{6})/);
    if (fw) out.fw = fw[0];

    var aVer = text.match(/addioCable[:= ]+(v[0-9]+\.[0-9]+\.[0-9A-Za-z.-]+)/i);
    var tVer = text.match(/(?:IONIQ Tools|IONIQ Control|ioniqApp|app_version)[:= "]+(v?[0-9]+\.[0-9]+\.[0-9A-Za-z.-]+)/i);
    var vs = [];
    if (tVer) vs.push("IONIQ Tools " + tVer[1]);
    if (aVer) vs.push("addioCable " + aVer[1]);
    if (vs.length) out.ver = vs.join(" + ");

    if (/CE_E|IONIQ\s*6/i.test(text)) out.car = "Hyundai IONIQ 6";
    else if (/NE_E|IONIQ\s*5/i.test(text)) out.car = "Hyundai IONIQ 5";
    else if (/AX_E|Inster|Casper/i.test(text)) out.car = "Hyundai Inster";
    else if (/OS_E|Kona/i.test(text)) out.car = "Hyundai Kona Electric";
    else if (/CV_E|\bEV6\b/i.test(text)) out.car = "Kia EV6";
    else if (/NQ5|Sportage/i.test(text)) out.car = "Kia Sportage NQ5";
    else if (/NX4|Tucson/i.test(text)) out.car = "Hyundai Tucson NX4";
    else if (/CN7|Elantra|i30/i.test(text)) out.car = "Hyundai Elantra / i30 Sedan";
    else if (/JW1|RG3|Genesis|GV60/i.test(text)) out.car = "Genesis GV60 / G80";

    if (/addioCable|USB-WIFI/i.test(fname) && !/ioniqApp/i.test(fname)) {
      document.getElementById("f-project").value = "addioCable-HyundaiCarplay";
    } else if (/ioniqApp/i.test(fname)) {
      document.getElementById("f-project").value = "ioniqApp";
    }
    var fCar = document.getElementById("f-car");
    if (out.car && (!fCar.value || fCar.getAttribute("data-autofilled") === "1")) {
      fCar.value = out.car;
      fCar.setAttribute("data-autofilled", "1");
    }
    if (out.fw) document.getElementById("f-fw").value = out.fw;
    if (out.ver && !document.getElementById("f-phone").value) document.getElementById("f-phone").value = out.ver;
    return out;
  }

  var dz = document.getElementById("log-dropzone");
  var fi = document.getElementById("log-file-input");

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function showNotice(kind, html) {
    var box = document.getElementById("intake-result");
    box.className = "status-notice " + kind;
    box.innerHTML = html;
  }

  function loadFile(f) {
    if (!f) return;
    if (f.size > 450 * 1024) {
      showNotice("err", "Select the plain-text bugreport.txt or INSTALL.log file (max 450 KB), not a zip archive.");
      return;
    }
    var r = new FileReader();
    r.onload = function () {
      var res = scrubTextWithStats(String(r.result || ""));
      state.attachedLogName = f.name;
      state.attachedLogText = res.text;
      var det = detectFromLog(res.text, f.name);
      dz.classList.add("loaded");
      document.getElementById("dropzone-title").textContent =
        f.name + " (" + Math.max(1, Math.round(res.text.length / 1024)) + " KB ready)";
      var bits = [det.car, det.fw, det.ver].filter(Boolean);
      document.getElementById("dropzone-sub").textContent = bits.length
        ? "Auto-detected: " + bits.join(" · ")
        : "Log attached and verified.";

      var xray = document.getElementById("redaction-xray");
      var xsum = document.getElementById("redaction-summary");
      if (xray && xsum) {
        xray.hidden = false;
        xsum.textContent =
          "Scrubbed in browser before upload: " +
          res.vins + " VIN" + (res.vins === 1 ? "" : "s") + " · " +
          res.psks + " Wi-Fi key" + (res.psks === 1 ? "" : "s") + " · " +
          res.macs + " MAC address" + (res.macs === 1 ? "" : "es") + " masked";
      }
    };
    r.readAsText(f);
  }

  dz.addEventListener("click", function () { fi.click(); });
  dz.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fi.click(); }
  });
  fi.addEventListener("change", function () { if (fi.files && fi.files[0]) loadFile(fi.files[0]); });
  dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("dragover"); });
  dz.addEventListener("dragleave", function () { dz.classList.remove("dragover"); });
  dz.addEventListener("drop", function (e) {
    e.preventDefault();
    dz.classList.remove("dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  });

  var mTabs = document.querySelectorAll(".intake-tab");
  for (var k = 0; k < mTabs.length; k++) {
    mTabs[k].addEventListener("click", function () {
      state.intakeKind = this.getAttribute("data-kind");
      for (var j = 0; j < mTabs.length; j++) mTabs[j].classList.toggle("active", mTabs[j] === this);
      var feat = state.intakeKind === "feature";
      document.getElementById("log-drop-section").style.display = feat ? "none" : "block";
      document.getElementById("lbl-title").textContent = feat ? "Feature summary" : "One-line Summary";
      document.getElementById("lbl-details").textContent = feat ? "Proposed behavior & use case" : "What happened & steps to reproduce";
      document.getElementById("btn-submit-label").textContent = feat ? "Submit Feature Request" : "Submit Report Directly";
    });
  }

  function readPayload() {
    return {
      kind: state.intakeKind,
      repo: document.getElementById("f-project").value,
      car: document.getElementById("f-car").value.trim(),
      firmware: document.getElementById("f-fw").value.trim(),
      phone: document.getElementById("f-phone").value.trim(),
      title: document.getElementById("f-title").value.trim(),
      details: scrubText(document.getElementById("f-details").value.trim()),
      nickname: document.getElementById("f-name").value.trim(),
      website: document.getElementById("f-website").value.trim(),
      logName: state.attachedLogName,
      logText: state.attachedLogText
    };
  }

  function ghFallbackUrl(p) {
    var pref = p.kind === "feature" ? "[Feature]: " : "[Bug]: ";
    var t = p.title.indexOf("[") === 0 ? p.title : pref + p.title;
    var body = [
      "### Car Model & Region",
      p.car || "Not specified",
      "",
      "### Car Software Version",
      p.firmware || "Not specified",
      "",
      "### Phone / Installed Package",
      p.phone || "Not specified",
      "",
      "### Description",
      p.details || ""
    ];
    if (p.nickname) body.push("", "Submitted by: " + p.nickname);
    if (p.logName && p.logText) {
      body.push("", "<details><summary>Log excerpt (" + p.logName + ")</summary>", "", "```text", p.logText.slice(0, 4500), "```", "</details>");
    }
    return "https://github.com/LocalPaperAI/" + encodeURIComponent(p.repo) +
      "/issues/new?labels=" + encodeURIComponent(p.kind === "feature" ? "enhancement" : "bug") +
      "&title=" + encodeURIComponent(t) +
      "&body=" + encodeURIComponent(body.join("\n"));
  }

  document.getElementById("btn-open-github").addEventListener("click", function () {
    var p = readPayload();
    if (!p.title) {
      showNotice("err", "Enter a summary line first.");
      document.getElementById("f-title").focus();
      return;
    }
    window.open(ghFallbackUrl(p), "_blank", "noopener");
  });

  document.getElementById("intake-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = readPayload();
    if (!p.car || !p.title || !p.details) {
      showNotice("err", "Fill in vehicle, summary, and details before submitting.");
      return;
    }
    if (!state.intakeEndpoint) {
      showNotice("err", "Direct submission relay is not connected yet. Use \"Or open with your GitHub account\" below to submit with your fields pre-filled.");
      return;
    }
    var btn = document.getElementById("btn-submit-direct");
    var lbl = document.getElementById("btn-submit-label");
    var prev = lbl.textContent;
    btn.disabled = true;
    lbl.textContent = "Submitting...";

    fetch(state.intakeEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p)
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        btn.disabled = false;
        lbl.textContent = prev;
        if (res.ok && res.d && res.d.ok) {
          showNotice("ok", "Submitted as ticket #" + escapeHtml(res.d.issueNumber) + ": <a href=\"" + escapeHtml(res.d.issueUrl) + "\" target=\"_blank\" rel=\"noopener\">" + escapeHtml(res.d.issueUrl) + "</a>");
          document.getElementById("f-title").value = "";
          document.getElementById("f-details").value = "";
          loadTickets();
        } else {
          showNotice("err", escapeHtml((res.d && res.d.error) || "Relay error.") + ' <a href="' + escapeHtml(ghFallbackUrl(p)) + '" target="_blank" rel="noopener">Open pre-filled ticket on GitHub →</a>');
        }
      })
      .catch(function () {
        btn.disabled = false;
        lbl.textContent = prev;
        showNotice("err", 'Relay unreachable. <a href="' + escapeHtml(ghFallbackUrl(p)) + '" target="_blank" rel="noopener">Open pre-filled ticket on GitHub →</a>');
      });
  });
})();
