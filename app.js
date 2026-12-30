/*
 * LocalPaperAI: Automotive Studio Interface (Day Default + Dark Mode + Guided Diagnostics)
 */
(function () {
  "use strict";

  var CHECK_SVG =
    '<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M3.5 8.2 6.6 11.3 12.5 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var SCREENS = {
    wireless: {
      src: "assets/screens/tab-wireless.png",
      tag: "CarPlay & SSH (v2.9.0)",
      text: "5 GHz wireless CarPlay and Android Auto, Apple and Google Maps EV battery routing (kWh and CCS2/NACS), and Cluster/HUD turn-by-turn filter."
    },
    split: {
      src: "assets/screens/split-ev-dark.jpg",
      tag: "Split-Screen EV Telemetry",
      text: "Real-time traction kW, per-km consumption bar graph, HV and 12V battery state, and cell temperatures beside Maps or Media."
    },
    vehicle: {
      src: "assets/screens/tab-vehicle.png",
      tag: "800V Preconditioning & Controls",
      text: "Manual 1-tap and Google/Apple Maps automatic DC fast-charger battery heating, ISLA chime mute, HUD brightness, and Star button remap."
    },
    climate: {
      src: "assets/screens/tab-climate.png",
      tag: "Cold-Start & Bluelink Climate",
      text: "Automatic heated or ventilated seats and steering wheel on cold ignition and during Bluelink remote climatization."
    },
    home: {
      src: "assets/screens/home-dark.png",
      fallbackSrc: "assets/screens/home-grid.jpg",
      tag: "Native Factory Home Grid",
      text: "IONIQ Control and on-screen Terminal tiles mounted cleanly into Hyundai eco3.0, Kia new2.0, and Genesis Home screens."
    },
    tools: {
      src: "assets/screens/tab-tools.png",
      tag: "Tools, CAN Logger & Terminal",
      text: "1-tap Export All to USB, live boot and service logs, CAN bus logger, custom boot logos, and full touch Terminal."
    },
    settings: {
      src: "assets/screens/tab-settings.png",
      tag: "Settings, Languages & OEM Themes",
      text: "9 built-in languages (EN, IT, DE, FR, ES, SV, PL, SK, TR) and automatic Hyundai, Kia, and Genesis Day and Night palettes."
    }
  };

  var SYMPTOM_GUIDES = {
    wireless: {
      repo: "addioCable-HyundaiCarplay",
      label: "Wireless CarPlay / Android Auto connection or Wi-Fi",
      badge: "Log Required",
      badgeCls: "needed",
      file: "Attach addioCable-bugreport.txt",
      text: "Export logs right after the disconnect or connection failure happens (before rebooting the screen if possible) so the live 5 GHz Wi-Fi and Bluetooth handshake trace is preserved.",
      placeholder: "Describe whether wireless CarPlay or Android Auto failed to connect or dropped mid-drive, and what appeared on screen..."
    },
    audio: {
      repo: "addioCable-HyundaiCarplay",
      label: "Audio skip, stutter, or echo",
      badge: "Log Required",
      badgeCls: "needed",
      file: "Attach addioCable-bugreport.txt after the drive",
      text: "Export logs at the end of a drive where you heard audio skips and note roughly how many minutes into the drive it happened. The report includes cpaac-run.log frame and buffer timing counters.",
      placeholder: "Mention which music or podcast app was playing, whether navigation voice was active, and roughly how many minutes into the drive skips occurred..."
    },
    hud: {
      repo: "addioCable-HyundaiCarplay",
      label: "Cluster / AR-HUD directions or Now Playing",
      badge: "Log Required",
      badgeCls: "needed",
      file: "Start a route first, then attach addioCable-bugreport.txt",
      text: "Start active turn-by-turn guidance in Apple Maps, Google Maps, or ABRP, wait ~15 seconds while the cluster or HUD symptom is visible, then tap Export All to USB.",
      placeholder: "Which navigation app (Apple Maps, Google Maps, ABRP, Waze) were you using, and what did the instrument cluster or HUD display?"
    },
    ev: {
      repo: "ioniqApp",
      label: "800V Preconditioning, Climate, Seats, or EV Split-Screen",
      badge: "Log Required (+ Optional CAN)",
      badgeCls: "can",
      file: "Attach ioniqApp-bugreport.txt (turn on CAN Logger for missing values)",
      text: "Standard logs cover preconditioning, Bluelink climate, and auto-heat. If a battery temperature, kW, or 12V reading is missing on your trim, record 60 seconds in Tools & Logs > CAN Logger before tapping Export All to USB.",
      placeholder: "Which tile, temperature, or climate action did not behave as expected, and was the car driving, parked, or fast-charging?"
    },
    install: {
      repo: "addioCable-HyundaiCarplay",
      label: "USB stick refused to install or did not start",
      badge: "Log Required",
      badgeCls: "needed",
      file: "Attach INSTALL.log from the root of your USB stick",
      text: "Plug the install USB stick into your computer and pick INSTALL.log (or CONTROL.log) from the top folder. If no log file was created on the stick, confirm payload.sh sits directly in the USB root and ERIS or SINON is active.",
      placeholder: "Did an installation popup appear on the car screen, or did preflight report an unsupported firmware hash?"
    },
    ui: {
      repo: "ioniqApp",
      label: "Touchscreen layout, translation, or button behavior",
      badge: "Log Required",
      badgeCls: "needed",
      file: "Attach ioniqApp-bugreport.txt from Export All to USB",
      text: "Tap Export All to USB in Tools & Logs (~15 seconds, no reboot) and attach ioniqApp-bugreport.txt so we have your exact vehicle model, firmware build, installed version, and active config.",
      placeholder: "Which tab, language, or physical button (Star, MAP, MODE) was involved, and what happened when you tapped it?"
    }
  };

  var CARS = [
    {
      id: "ioniq6",
      shortName: "IONIQ 6",
      name: "Hyundai IONIQ 6",
      meta: "CE_E / 260128, 260820",
      brand: "hyundai",
      warn: false,
      noteTitle: "Hyundai IONIQ 6 (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, CarPlay Ultra, cluster and AR-HUD turn-by-turn, Now Playing artwork, 800V preconditioning, auto-heat, and CAN-FD EV telemetry."
    },
    {
      id: "ioniq5",
      shortName: "IONIQ 5",
      name: "Hyundai IONIQ 5",
      meta: "NE_E / 260128, 260820",
      brand: "hyundai",
      warn: false,
      noteTitle: "Hyundai IONIQ 5 Gen5W_L (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, CarPlay Ultra, AR-HUD and cluster turn-by-turn, Apple Maps EV routing, 800V preconditioning, and EV dashboard."
    },
    {
      id: "ev6_wifi",
      shortName: "EV6",
      name: "Kia EV6 (built-in Wi-Fi)",
      meta: "CV / 260128, 260820",
      brand: "kia",
      warn: false,
      noteTitle: "Kia EV6 Wi-Fi Equipped (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay and Android Auto, cluster and AR-HUD turn-by-turn, Kia UI palette, 800V battery preconditioning, and split-screen EV telemetry."
    },
    {
      id: "ev6_usb",
      shortName: "EV6 USB Wi-Fi",
      name: "Kia EV6 (no built-in Wi-Fi)",
      meta: "vbtd-63 + USB Wi-Fi",
      brand: "kia",
      warn: true,
      noteTitle: "Kia EV6 without internal Wi-Fi (vbtd-63)",
      note: "Car-verified on 260128 and 260820 with a 5 GHz USB Wi-Fi adapter (TP-Link Archer T3U or T2U) plugged through an unpowered USB 2.0 data hub. Without the adapter inserted, wired projection stays 100% stock."
    },
    {
      id: "inster",
      shortName: "Inster",
      name: "Hyundai Inster / Casper",
      meta: "AX_E / 260128, 260820",
      brand: "hyundai",
      warn: false,
      noteTitle: "Hyundai Inster / Casper Electric (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay and Android Auto, 2D cluster turn-by-turn, Inster 0x558/0x227 battery preconditioning, and 2D M-CAN EV telemetry."
    },
    {
      id: "kona",
      shortName: "Kona EV",
      name: "Hyundai Kona Electric",
      meta: "OS_E_PE / 260128, 260820",
      brand: "hyundai",
      warn: false,
      noteTitle: "Hyundai Kona Electric MY21-23 (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless projection, cluster turn-by-turn, and full 2D M-CAN EV telemetry (HV SoC, range, traction/climate/battery-care kW, outside temp, and 12V SoC)."
    },
    {
      id: "tucson",
      shortName: "Tucson",
      name: "Hyundai Tucson (NX4)",
      meta: "NX4 / 260128, 260820",
      brand: "hyundai",
      warn: false,
      noteTitle: "Hyundai Tucson NX4 (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, 3Gen digital cluster turn-by-turn (Apple Maps, Google Maps, and ABRP), Now Playing, and automatic ICE/HEV IONIQ Tools mode."
    },
    {
      id: "elantra",
      shortName: "Elantra / i30",
      name: "Hyundai Elantra / i30 Sedan",
      meta: "CN7_PE / 260128, 260820",
      brand: "hyundai",
      warn: false,
      noteTitle: "Hyundai Elantra / i30 Sedan CN7_PE (Car-Verified)",
      note: "Road-verified on 260128 and 260820: Wireless CarPlay, Wireless Android Auto, cluster turn-by-turn, Now Playing, and IONIQ Tools (automatic ICE/HEV profile)."
    },
    {
      id: "sportage",
      shortName: "Sportage",
      name: "Kia Sportage (NQ5)",
      meta: "260128, 260820, 260319 Beta",
      brand: "kia",
      warn: true,
      noteTitle: "Kia Sportage NQ5",
      note: "Firmware 260128 and 260820 run on Stable; firmware 260319 is supported on the Beta track while final road-test sign-off completes."
    },
    {
      id: "genesis",
      shortName: "Genesis",
      name: "Genesis GV60 / G80 (S5W_L)",
      meta: "JW1, RG3 / 260128, 260820",
      brand: "genesis",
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
    theme: "day",
    brand: "hyundai",
    activeScreen: "wireless",
    selectedCar: CARS[0],
    selectedPkg: PACKAGES[0],
    channel: "stable",
    intakeKind: "bug",
    symptom: "wireless",
    ticketFilter: "all",
    allTickets: [],
    apiBase: "https://localpaperai-intake.localpaper.workers.dev",
    intakeEndpoint: "https://localpaperai-intake.localpaper.workers.dev/api/intake",
    attachedLogName: "",
    attachedLogText: "",
    releases: {
      addio: { stableTag: "v1.2.104", betaTag: "v1.2.105-beta7", stableAssets: {}, betaAssets: {} },
      tools: { stableTag: "v2.8.66", betaTag: "v2.9.0-beta7", stableAssets: {}, betaAssets: {} },
      luce: { stableTag: "v0.4.0", betaTag: "", stableAssets: {}, betaAssets: {} }
    }
  };

  function timeAgo(iso) {
    if (!iso) return "";
    var ms = Date.now() - Date.parse(iso);
    if (!isFinite(ms) || ms < 0) return "just now";
    var mins = Math.floor(ms / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + "h ago";
    var days = Math.floor(hrs / 24);
    return days + "d ago";
  }

  function showScreen(key) {
    var spec = SCREENS[key];
    if (!spec) return;
    state.activeScreen = key;

    var tabs = document.querySelectorAll(".hu-tab");
    for (var i = 0; i < tabs.length; i++) {
      var match = tabs[i].getAttribute("data-screen") === key;
      tabs[i].classList.toggle("active", match);
    }

    var img = document.getElementById("hu-preview-img");
    var nextSrc = spec.src;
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
    state.theme = theme === "dark" ? "dark" : "day";
    document.documentElement.setAttribute("data-theme", state.theme);
    var btns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-set-theme") === state.theme);
    }
    try { localStorage.setItem("lp_site_mode_v2", state.theme); } catch (e) {}
  }

  function setBrand(brand) {
    state.brand = /^(hyundai|kia|genesis)$/.test(brand) ? brand : "hyundai";
    document.documentElement.setAttribute("data-brand", state.brand);
    var btns = document.querySelectorAll("[data-set-brand]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-set-brand") === state.brand);
    }
    try { localStorage.setItem("lp_site_brand_v2", state.brand); } catch (e) {}
  }

  try {
    var savedMode = localStorage.getItem("lp_site_mode_v2");
    setTheme(savedMode === "dark" ? "dark" : "day");
    var savedBrand = localStorage.getItem("lp_site_brand_v2");
    if (savedBrand) setBrand(savedBrand);
  } catch (e) {
    setTheme("day");
  }

  function applySymptomGuide(key, syncRepo) {
    var g = SYMPTOM_GUIDES[key] || SYMPTOM_GUIDES.wireless;
    state.symptom = key;
    var badge = document.getElementById("advice-badge");
    var fileEl = document.getElementById("advice-file");
    var textEl = document.getElementById("advice-text");
    if (badge) {
      badge.className = "advice-badge " + g.badgeCls;
      badge.textContent = g.badge;
    }
    if (fileEl) fileEl.textContent = g.file;
    if (textEl) textEl.textContent = g.text;

    if (syncRepo && g.repo && !state.attachedLogName) {
      var proj = document.getElementById("f-project");
      if (proj) proj.value = g.repo;
    }
    if (state.intakeKind === "bug") {
      var det = document.getElementById("f-details");
      if (det && g.placeholder) det.placeholder = g.placeholder;
    }
  }

  var symEl = document.getElementById("f-symptom");
  if (symEl) {
    symEl.addEventListener("change", function () {
      applySymptomGuide(symEl.value, true);
    });
  }
  applySymptomGuide("wireless", false);

  function setIntakeKind(kind, focusTitle) {
    state.intakeKind = kind;
    var mTabs = document.querySelectorAll(".intake-tab");
    for (var j = 0; j < mTabs.length; j++) {
      mTabs[j].classList.toggle("active", mTabs[j].getAttribute("data-kind") === kind);
    }
    var feat = kind === "feature";
    document.getElementById("bug-guide-box").hidden = feat;
    document.getElementById("feature-guide-box").hidden = !feat;
    document.getElementById("lbl-title").textContent = feat ? "Feature summary" : "One-line Summary";
    document.getElementById("lbl-details").textContent = feat ? "Proposed behavior & use case" : "What happened & steps to reproduce";
    document.getElementById("btn-submit-label").textContent = feat ? "Submit Feature Request" : "Submit Report Directly";
    if (!state.attachedLogName) {
      var dzEl = document.getElementById("log-dropzone");
      if (dzEl && feat) dzEl.classList.remove("missing");
      document.getElementById("dropzone-title").textContent = feat
        ? "Attach sample CAN or diagnostic log (optional)"
        : "Attach bugreport.txt or INSTALL.log (required for bug reports)";
    }
    var det = document.getElementById("f-details");
    if (det) {
      if (feat) {
        det.placeholder = "Describe how the feature should work, which screen or button should trigger it, and which vehicle you drive...";
      } else {
        applySymptomGuide(state.symptom, false);
      }
    }
    if (focusTitle) {
      var box = document.getElementById("intake-box");
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      var ti = document.getElementById("f-title");
      if (ti) ti.focus();
    }
  }

  document.addEventListener("click", function (ev) {
    var tb = ev.target.closest("[data-set-theme]");
    if (tb) {
      setTheme(tb.getAttribute("data-set-theme"));
      return;
    }
    var bb = ev.target.closest("[data-set-brand]");
    if (bb) {
      setBrand(bb.getAttribute("data-set-brand"));
      return;
    }
    var sb = ev.target.closest("[data-screen]");
    if (sb) {
      showScreen(sb.getAttribute("data-screen"));
      return;
    }
    var fb = ev.target.closest("[data-ticket-filter]");
    if (fb) {
      state.ticketFilter = fb.getAttribute("data-ticket-filter");
      var fts = document.querySelectorAll("[data-ticket-filter]");
      for (var i = 0; i < fts.length; i++) fts[i].classList.toggle("active", fts[i] === fb);
      renderTicketsBoard();
      return;
    }
    var jb = ev.target.closest("[data-jump-intake]");
    if (jb) {
      setIntakeKind(jb.getAttribute("data-jump-intake"), true);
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
    setBrand(car.brand);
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
      chk.innerHTML = CHECK_SVG;

      var body = document.createElement("div");
      var title = document.createElement("div");
      title.className = "pkg-title";
      var ts = document.createElement("span");
      ts.textContent = pkg.title;
      title.appendChild(ts);
      if (pkg.tag) {
        var tg = document.createElement("span");
        tg.className = "pkg-note-tag";
        tg.textContent = "(" + pkg.tag + ")";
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
      state.selectedCar.name + " / " + dl.tag + (dl.isBeta ? " (pre-release)" : " (stable)");
    document.getElementById("dl-primary-btn").href = dl.url;
    document.getElementById("dl-btn-label").textContent = "Download " + state.selectedPkg.asset;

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
        " / ADDIOCABLE " + state.releases.addio.stableTag;
    }
  }

  var chBtns = document.querySelectorAll("[data-channel]");
  for (var i = 0; i < chBtns.length; i++) {
    chBtns[i].addEventListener("click", function () {
      state.channel = this.getAttribute("data-channel");
      renderWizard();
    });
  }

  showScreen("wireless");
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
        state.apiBase = state.intakeEndpoint.replace(/\/api\/intake\/?$/, "");
      }
    })
    .catch(function () {});

  function renderTicketsBoard() {
    var feed = document.getElementById("live-issues-feed");
    if (!feed) return;

    var all = state.allTickets;
    var openBugs = all.filter(function (t) { return t.state === "open" && t.kind === "bug"; });
    var openFeats = all.filter(function (t) { return t.state === "open" && t.kind === "feature"; });
    var closedList = all.filter(function (t) { return t.state === "closed"; });

    document.getElementById("cnt-all").textContent = String(all.length);
    document.getElementById("cnt-bug").textContent = String(openBugs.length);
    document.getElementById("cnt-feature").textContent = String(openFeats.length);
    document.getElementById("cnt-closed").textContent = String(closedList.length);

    var filtered = all;
    if (state.ticketFilter === "bug") filtered = openBugs;
    else if (state.ticketFilter === "feature") filtered = openFeats;
    else if (state.ticketFilter === "closed") filtered = closedList;

    if (!filtered.length) {
      feed.innerHTML = '<div class="tracker-empty">No matching tickets in this view.</div>';
      return;
    }

    feed.innerHTML = "";
    filtered.slice(0, 15).forEach(function (it) {
      var a = document.createElement("a");
      a.className = "ticket-card";
      a.href = it.url;
      a.target = "_blank";
      a.rel = "noopener";

      var left = document.createElement("div");
      var top = document.createElement("div");
      top.className = "ticket-top";

      var kp = document.createElement("span");
      kp.className = "kind-pill " + (it.kind === "feature" ? "feature" : "bug");
      kp.textContent = it.kind === "feature" ? "Feature" : "Bug";

      var rp = document.createElement("span");
      rp.className = "ticket-repo mono";
      rp.textContent = it.repo + " #" + it.number + (it.comments ? " (" + it.comments + " replies)" : "");

      top.appendChild(kp);
      top.appendChild(rp);

      var tt = document.createElement("div");
      tt.className = "ticket-title";
      tt.textContent = it.title;

      left.appendChild(top);
      left.appendChild(tt);

      var right = document.createElement("div");
      right.className = "ticket-right mono";

      var st = document.createElement("span");
      st.className = "ticket-state" + (it.state === "closed" ? " closed" : "");
      st.textContent = it.state === "closed" ? "shipped" : "open";

      var age = document.createElement("span");
      age.className = "ticket-age";
      age.textContent = timeAgo(it.updatedAt);

      right.appendChild(st);
      right.appendChild(age);

      a.appendChild(left);
      a.appendChild(right);
      feed.appendChild(a);
    });
  }

  function setCardLink(el, lblEl, href, text) {
    if (!el) return;
    el.href = href;
    if (lblEl) {
      lblEl.textContent = text;
    } else {
      el.textContent = text;
    }
  }

  function renderLabFeed(data) {
    var lab = (data && data.lab) || {};
    var runs = Array.isArray(data && data.runs) ? data.runs : [];
    var commits = Array.isArray(data && data.commits) ? data.commits : [];
    var notes = Array.isArray(lab.notes) ? lab.notes : [];

    var runningRun = null;
    for (var i = 0; i < runs.length; i++) {
      if (runs[i].status === "in_progress" || runs[i].status === "queued") {
        runningRun = runs[i];
        break;
      }
    }

    var heroDot = document.getElementById("hero-lab-dot");
    var heroBadge = document.getElementById("hero-lab-badge");
    var heroText = document.getElementById("hero-lab-text");

    var cardDot = document.getElementById("lab-card-dot");
    var cardState = document.getElementById("lab-card-state");
    var cardPill = cardState ? cardState.parentElement : null;
    var cardMod = document.getElementById("lab-card-module");
    var cardFocus = document.getElementById("lab-card-focus");
    var cardDetail = document.getElementById("lab-card-detail");
    var cardUpdated = document.getElementById("lab-card-updated");
    var cardLink = document.getElementById("lab-card-link");
    var cardLinkLbl = document.getElementById("lab-card-link-lbl");

    if (runningRun) {
      var buildHeadline = "Building " + runningRun.repo + ": " + (runningRun.title || runningRun.name);
      heroDot.className = "live-dot building";
      heroBadge.className = "live-tag building";
      heroBadge.textContent = "Building Now";
      heroText.textContent = buildHeadline;

      cardDot.className = "live-dot building";
      if (cardPill) cardPill.className = "lab-status-pill building";
      cardState.textContent = "CI Build in Progress";
      cardMod.textContent = runningRun.repo;
      cardFocus.textContent = buildHeadline;
      cardDetail.textContent = (lab.focus ? "Bench focus: " + lab.focus : "Compiling and running automated vehicle matrix checks on GitHub Actions.");
      cardUpdated.textContent = "Started " + timeAgo(runningRun.at);
      setCardLink(cardLink, cardLinkLbl, runningRun.url || "https://github.com/LocalPaperAI", "Inspect live build");
    } else if (lab.state === "active" && lab.focus) {
      heroDot.className = "live-dot active";
      heroBadge.className = "live-tag";
      heroBadge.textContent = "Live Lab";
      heroText.textContent = (lab.ref ? lab.ref + ": " : "") + lab.focus;

      cardDot.className = "live-dot active";
      if (cardPill) cardPill.className = "lab-status-pill";
      cardState.textContent = "Active in Lab";
      cardMod.textContent = lab.ref || lab.module || "Gen5W Lab";
      cardFocus.textContent = lab.focus;
      cardDetail.textContent = lab.detail || "Verifying behavior against real Gen5W_L firmware and vehicle logs.";
      cardUpdated.textContent = "Updated " + timeAgo(lab.updatedAt);
      setCardLink(cardLink, cardLinkLbl, lab.url || "https://github.com/LocalPaperAI", lab.url ? "Open active ticket" : "View repositories");
    } else {
      var latestCommit = commits[0];
      var standbyLine = latestCommit
        ? ("Latest landed in " + latestCommit.repo + ": " + latestCommit.message)
        : "Monitoring new bug reports, feature requests, and test logs";
      heroDot.className = "live-dot";
      heroBadge.className = "live-tag standby";
      heroBadge.textContent = "Lab Ready";
      heroText.textContent = standbyLine;

      cardDot.className = "live-dot";
      if (cardPill) cardPill.className = "lab-status-pill standby";
      cardState.textContent = "Bench on Standby";
      cardMod.textContent = "Gen5W VM Bench";
      cardFocus.textContent = lab.focus || "Monitoring incoming bug reports, feature requests, and pre-release road tests.";
      cardDetail.textContent = latestCommit
        ? ("Most recent commit (" + timeAgo(latestCommit.at) + "): " + latestCommit.repo + " " + latestCommit.sha + " / " + latestCommit.message)
        : "Submit a bug report or feature request below to trigger triage.";
      cardUpdated.textContent = latestCommit ? ("Last commit " + timeAgo(latestCommit.at)) : "Watching live";
      setCardLink(cardLink, cardLinkLbl, (latestCommit && latestCommit.url) || "https://github.com/LocalPaperAI", "View latest commits");
    }

    var streamItems = [];
    runs.forEach(function (r) {
      if (r.status === "in_progress" || r.status === "queued") {
        streamItems.push({
          badge: "BUILD",
          cls: "running",
          text: r.name + ": " + (r.title || r.branch),
          sub: r.repo + " (" + r.status.replace("_", " ") + ")",
          at: r.at,
          url: r.url
        });
      }
    });

    notes.forEach(function (n) {
      var k = String(n.kind || "LAB").toUpperCase();
      streamItems.push({
        badge: k,
        cls: k === "RELEASE" ? "release" : "firmware",
        text: n.text,
        sub: n.module || "Gen5W Lab",
        at: n.at,
        url: n.url
      });
    });

    commits.forEach(function (c) {
      streamItems.push({
        badge: "COMMIT",
        cls: "commit",
        text: c.message,
        sub: c.repo + " @ " + c.sha,
        at: c.at,
        url: c.url
      });
    });

    streamItems.sort(function (a, b) {
      if (a.cls === "running" && b.cls !== "running") return -1;
      if (b.cls === "running" && a.cls !== "running") return 1;
      return (Date.parse(b.at || "") || 0) - (Date.parse(a.at || "") || 0);
    });

    var listEl = document.getElementById("lab-stream-list");
    if (!listEl) return;
    if (!streamItems.length) {
      listEl.innerHTML = '<div class="tracker-empty">No recent lab events available.</div>';
      return;
    }

    listEl.innerHTML = "";
    streamItems.slice(0, 10).forEach(function (ev) {
      var row = document.createElement(ev.url ? "a" : "div");
      row.className = "stream-row";
      if (ev.url) {
        row.href = ev.url;
        row.target = "_blank";
        row.rel = "noopener";
      }

      var b = document.createElement("span");
      b.className = "stream-badge mono " + ev.cls;
      b.textContent = ev.badge;

      var m = document.createElement("div");
      m.className = "stream-main";
      var tx = document.createElement("div");
      tx.className = "stream-text";
      tx.textContent = ev.text;
      var sb = document.createElement("div");
      sb.className = "stream-sub mono";
      sb.textContent = ev.sub;
      m.appendChild(tx);
      m.appendChild(sb);

      var ag = document.createElement("span");
      ag.className = "stream-age mono";
      ag.textContent = timeAgo(ev.at);

      row.appendChild(b);
      row.appendChild(m);
      row.appendChild(ag);
      listEl.appendChild(row);
    });
  }

  function loadFallbackGitHubDirect() {
    Promise.all([
      fetch("https://api.github.com/repos/LocalPaperAI/ioniqApp/issues?state=all&per_page=12").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      fetch("https://api.github.com/repos/LocalPaperAI/addioCable-HyundaiCarplay/issues?state=all&per_page=12").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      fetch("https://api.github.com/repos/LocalPaperAI/ioniqApp/commits?per_page=3").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      fetch("https://api.github.com/repos/LocalPaperAI/addioCable-HyundaiCarplay/commits?per_page=3").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      function mapRawIssues(arr, shortName) {
        return (Array.isArray(arr) ? arr : [])
          .filter(function (x) { return x && !x.pull_request && x.title; })
          .map(function (x) {
            var lbs = (x.labels || []).map(function (l) { return String(l.name || "").toLowerCase(); });
            var isFeat = lbs.indexOf("enhancement") !== -1 || /^\[feature/i.test(x.title);
            return {
              repo: shortName,
              number: x.number,
              title: x.title.replace(/^\[(Bug|Feature|Feature Request)\]:?\s*/i, ""),
              kind: isFeat ? "feature" : "bug",
              state: x.state === "closed" ? "closed" : "open",
              comments: x.comments || 0,
              updatedAt: x.updated_at,
              url: x.html_url
            };
          });
      }
      state.allTickets = mapRawIssues(res[0], "ioniqApp")
        .concat(mapRawIssues(res[1], "addioCable"))
        .sort(function (a, b) { return Date.parse(b.updatedAt) - Date.parse(a.updatedAt); });
      renderTicketsBoard();

      function mapRawCommits(arr, shortName) {
        return (Array.isArray(arr) ? arr : []).map(function (c) {
          return {
            repo: shortName,
            sha: String(c.sha || "").slice(0, 7),
            message: String((c.commit && c.commit.message) || "").split("\n")[0],
            at: (c.commit && c.commit.author && c.commit.author.date) || "",
            url: c.html_url
          };
        });
      }
      renderLabFeed({
        lab: { state: "standby", focus: "Monitoring incoming bug reports, feature requests, and road tests" },
        commits: mapRawCommits(res[2], "ioniqApp").concat(mapRawCommits(res[3], "addioCable")),
        runs: []
      });
    });
  }

  function refreshLabAndTickets() {
    fetch(state.apiBase + "/api/lab")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.ok) {
          loadFallbackGitHubDirect();
          return;
        }
        if (Array.isArray(data.tickets) && data.tickets.length) {
          state.allTickets = data.tickets;
          renderTicketsBoard();
        } else {
          loadFallbackGitHubDirect();
        }
        renderLabFeed(data);
      })
      .catch(function () {
        loadFallbackGitHubDirect();
      });
  }

  refreshLabAndTickets();
  setInterval(refreshLabAndTickets, 45000);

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
      })
      .replace(/\b(ffffff[0-9a-f]{2}:ffffff[0-9a-f]{2}:)ffffff[0-9a-f]{2}:ffffff[0-9a-f]{2}:ffffff[0-9a-f]{2}(:ffffff[0-9a-f]{2})\b/gi, function (_, a, b) {
        macs++;
        return a + "XX:XX:XX" + b;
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
    var lowerName = String(f.name || "").toLowerCase();
    if (/\.(zip|tar|gz|tgz|7z|rar)$/.test(lowerName)) {
      showNotice(
        "err",
        "That file is a compressed archive (<code>" + escapeHtml(f.name) + "</code>). On the same USB stick, pick the plain-text <strong>addioCable-bugreport.txt</strong>, <strong>ioniqApp-bugreport.txt</strong>, or <strong>INSTALL.log</strong> file sitting right next to it."
      );
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      showNotice("err", "Log file is over 5 MB. Pick addioCable-bugreport.txt, ioniqApp-bugreport.txt, or INSTALL.log from your USB stick.");
      return;
    }
    var r = new FileReader();
    r.onload = function () {
      var res = scrubTextWithStats(String(r.result || ""));
      var det = detectFromLog(res.text, f.name);
      var finalLog = res.text;
      var trimmedNote = "";
      if (finalLog.length > 245000) {
        finalLog =
          finalLog.slice(0, 100000) +
          "\n\n... [middle section trimmed in browser to fit ticket size limit; header and latest tail preserved] ...\n\n" +
          finalLog.slice(-140000);
        trimmedNote = " (auto-trimmed to latest 240 KB)";
      }
      state.attachedLogName = f.name;
      state.attachedLogText = finalLog;
      dz.classList.remove("missing");
      dz.classList.add("loaded");
      document.getElementById("dropzone-title").textContent =
        f.name + " (" + Math.max(1, Math.round(finalLog.length / 1024)) + " KB ready)" + trimmedNote;
      var bits = [det.car, det.fw, det.ver].filter(Boolean);
      document.getElementById("dropzone-sub").textContent = bits.length
        ? "Auto-detected: " + bits.join(" / ")
        : "Log attached and verified.";
      document.getElementById("dropzone-btn-lbl").textContent = "Replace file";

      var xray = document.getElementById("redaction-xray");
      var xsum = document.getElementById("redaction-summary");
      if (xray && xsum) {
        xray.hidden = false;
        xsum.textContent =
          "Scrubbed locally before upload: " +
          res.vins + " VIN" + (res.vins === 1 ? "" : "s") + ", " +
          res.psks + " Wi-Fi key" + (res.psks === 1 ? "" : "s") + ", " +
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
      setIntakeKind(this.getAttribute("data-kind"), false);
    });
  }

  // Also support ?theme=dark or ?brand=kia|genesis query param for direct linking & automated audits
  try {
    var qp = new URLSearchParams(window.location.search);
    if (qp.get("theme") === "dark" || qp.get("theme") === "day") {
      setTheme(qp.get("theme"));
    }
    if (qp.get("brand")) {
      setBrand(qp.get("brand"));
    }
  } catch (e) {}

  function readPayload() {
    var rawDetails = document.getElementById("f-details").value.trim();
    var symInfo = SYMPTOM_GUIDES[state.symptom];
    var enrichedDetails = rawDetails;
    if (state.intakeKind === "bug" && symInfo && rawDetails) {
      enrichedDetails = "Area: " + symInfo.label + "\n\n" + rawDetails;
    }
    return {
      kind: state.intakeKind,
      repo: document.getElementById("f-project").value,
      car: document.getElementById("f-car").value.trim(),
      firmware: document.getElementById("f-fw").value.trim(),
      phone: document.getElementById("f-phone").value.trim(),
      title: document.getElementById("f-title").value.trim(),
      details: scrubText(enrichedDetails),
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

  function requireBugLogOrWarn(p) {
    if (p.kind !== "bug") return true;
    if (p.logText && p.logText.trim().length >= 20) return true;
    dz.classList.add("missing");
    var drawer = document.getElementById("howto-logs-drawer");
    if (drawer) drawer.open = true;
    showNotice(
      "err",
      "A diagnostic log file is required for bug reports. Attach <strong>addioCable-bugreport.txt</strong>, <strong>ioniqApp-bugreport.txt</strong>, or <strong>INSTALL.log</strong> above (see the 3 ways to export logs from your car in 15 seconds)."
    );
    if (dz.scrollIntoView) dz.scrollIntoView({ behavior: "smooth", block: "center" });
    dz.focus();
    return false;
  }

  document.getElementById("btn-open-github").addEventListener("click", function () {
    var p = readPayload();
    if (!requireBugLogOrWarn(p)) return;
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
    if (!requireBugLogOrWarn(p)) return;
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
          refreshLabAndTickets();
        } else {
          showNotice("err", escapeHtml((res.d && res.d.error) || "Relay error.") + ' <a href="' + escapeHtml(ghFallbackUrl(p)) + '" target="_blank" rel="noopener">Open pre-filled ticket on GitHub</a>');
        }
      })
      .catch(function () {
        btn.disabled = false;
        lbl.textContent = prev;
        showNotice("err", 'Relay unreachable. <a href="' + escapeHtml(ghFallbackUrl(p)) + '" target="_blank" rel="noopener">Open pre-filled ticket on GitHub</a>');
      });
  });
})();
