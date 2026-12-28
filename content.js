(() => {
  // src/debug.js
  var DEBUG = false;
  function debugLog(message) {
    if (DEBUG) console.log("[Clio Satellite]:", message);
  }
  function getLastError() {
    try {
      return chrome.runtime.lastError || null;
    } catch (e) {
      return null;
    }
  }

  // src/menuConfig.js
  var SCRIPT_FILES = [
    "Features.js",
    "Application_Managment.js",
    "Lookups.js",
    "Process_library.js",
    "Process_log.js",
    "SysSettings.js",
    "Users.js",
    "Configuration.js"
  ];
  var SCRIPT_LABELS = {
    "Application_Managment": "App Hub"
  };
  var MENU_ICONS = {
    "Features": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.75" y="1.75" width="12.5" height="5" rx="2.5" fill="var(--csl-icon-accent, #ff5722)" fill-opacity=".35"/><circle cx="11.75" cy="4.25" r="1.25" fill="var(--csl-icon-accent, #ff5722)" stroke="none"/><rect x="1.75" y="9.25" width="12.5" height="5" rx="2.5"/><circle cx="4.25" cy="11.75" r="1.25" fill="currentColor" stroke="none"/></svg>`,
      name: "online-help"
    },
    "Application_Managment": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.75" y="1.75" width="5" height="5" rx="1.25" fill="var(--csl-icon-accent, #ff5722)" stroke="var(--csl-icon-accent, #ff5722)"/><rect x="9.25" y="1.75" width="5" height="5" rx="1.25"/><rect x="1.75" y="9.25" width="5" height="5" rx="1.25"/><rect x="9.25" y="9.25" width="5" height="5" rx="1.25"/></svg>`,
      name: "application_management"
    },
    "Lookups": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.75 3h12.5M1.75 7.5h4M1.75 12h3"/><circle cx="10.25" cy="10.25" r="3" fill="var(--csl-icon-accent, #ff5722)" fill-opacity=".35"/><path d="M12.5 12.5l1.75 1.75"/></svg>`,
      name: "lookups"
    },
    "Process_library": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="1.75" width="6" height="3.75" rx="1" fill="var(--csl-icon-accent, #ff5722)" stroke="var(--csl-icon-accent, #ff5722)"/><path d="M8 5.5v2.75M4 10.5V8.25h8v2.25"/><rect x="1.75" y="10.5" width="4.5" height="3.75" rx="1"/><rect x="9.75" y="10.5" width="4.5" height="3.75" rx="1"/></svg>`,
      name: "process_library"
    },
    "Process_log": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7.25 14.25H3.25a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1h5l3.5 3.5v2"/><path d="M4.75 5.5h2.5M4.75 8.5h2.5"/><circle cx="11.25" cy="11.25" r="3" fill="var(--csl-icon-accent, #ff5722)" fill-opacity=".35"/><path d="M11.25 9.75v1.5l1 1"/></svg>`,
      name: "process_log"
    },
    "SysSettings": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.75 4h6.25M12 4h2.25M1.75 8h1.25M7 8h7.25M1.75 12h7.25M13 12h1.25"/><g fill="var(--csl-icon-accent, #ff5722)" stroke="none"><circle cx="10" cy="4" r="2"/><circle cx="5" cy="8" r="2"/><circle cx="11" cy="12" r="2"/></g></svg>`,
      name: "sys_settings"
    },
    "Users": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.25 2.75a2.5 2.5 0 0 1 0 4.5M12.25 9.6c1.2.55 2 1.85 2 3.65"/><circle cx="6" cy="5" r="2.5" fill="var(--csl-icon-accent, #ff5722)" fill-opacity=".35"/><path d="M1.75 13.25c0-2.35 1.9-4 4.25-4s4.25 1.65 4.25 4z" fill="var(--csl-icon-accent, #ff5722)" fill-opacity=".35"/></svg>`,
      name: "users"
    },
    "Configuration": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.75" y="1.75" width="12.5" height="12.5" rx="2.5"/><path d="M6 5.5L4 8l2 2.5M10 5.5l2 2.5-2 2.5M8.75 5l-1.5 6" stroke="var(--csl-icon-accent, #ff5722)"/></svg>`,
      name: "configuration"
    },
    "Settings": {
      svg: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.38 3.54L6.76 1.62L9.24 1.62L9.62 3.54L10.01 3.70L11.63 2.61L13.39 4.37L12.30 5.99L12.46 6.38L14.38 6.76L14.38 9.24L12.46 9.62L12.30 10.01L13.39 11.63L11.63 13.39L10.01 12.30L9.62 12.46L9.24 14.38L6.76 14.38L6.38 12.46L5.99 12.30L4.37 13.39L2.61 11.63L3.70 10.01L3.54 9.62L1.62 9.24L1.62 6.76L3.54 6.38L3.70 5.99L2.61 4.37L4.37 2.61L5.99 3.70z"/><circle cx="8" cy="8" r="2" fill="var(--csl-icon-accent, #ff5722)" stroke="none"/></svg>`,
      name: "settings"
    }
  };
  var ACTION_DETAILS = {
    "RestartApp": {
      file: "RestartApp.js",
      icon: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13.75 8A5.75 5.75 0 1 1 11.3 3.29"/><path d="M12.2 1.48l1.23 3.3-3.52-.02z" fill="var(--csl-icon-accent, #ff5722)" stroke="var(--csl-icon-accent, #ff5722)" stroke-width="1"/></svg>`,
      name: "refresh",
      desc: "Reload the Creatio application"
    },
    "FlushRedisDB": {
      file: "FlushRedisDB.js",
      icon: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="5.75" cy="3.5" rx="4" ry="1.75" fill="var(--csl-icon-accent, #ff5722)" fill-opacity=".35"/><path d="M1.75 3.5v8.5c0 .97 1.8 1.75 4 1.75"/><path d="M1.75 7.75c0 .97 1.8 1.75 4 1.75.55 0 1.05-.04 1.5-.1"/><path d="M9.75 3.5v3"/><g transform="rotate(20 12.25 11)"><path d="M12.25 1.75v7.25"/><path d="M10.5 9.25h3.5l1.25 5h-6z" fill="var(--csl-icon-accent, #ff5722)" stroke="var(--csl-icon-accent, #ff5722)"/></g></svg>`,
      name: "delete",
      desc: "Clear Redis database"
    },
    "EnableAutologin": {
      file: null,
      icon: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="5.5" r="3"/><path d="M8.4 7.6L2 14M3.25 12.75l1.5 1.5M5 11l1.25 1.25"/><path d="M9.5 12.25l1.5 1.5 3.25-3.5" stroke="var(--csl-icon-accent, #ff5722)" stroke-width="1.75"/></svg>`,
      name: "check",
      desc: "Enable autologin for this site"
    },
    "DisableAutologin": {
      file: null,
      icon: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="5.5" r="3"/><path d="M8.4 7.6L2 14M3.25 12.75l1.5 1.5M5 11l1.25 1.25"/><path d="M10 10l3.75 3.75M13.75 10L10 13.75" stroke="var(--csl-icon-accent, #ff5722)" stroke-width="1.75"/></svg>`,
      name: "block",
      desc: "Disable autologin for this site"
    },
    "Settings": {
      file: null,
      icon: `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.38 3.54L6.76 1.62L9.24 1.62L9.62 3.54L10.01 3.70L11.63 2.61L13.39 4.37L12.30 5.99L12.46 6.38L14.38 6.76L14.38 9.24L12.46 9.62L12.30 10.01L13.39 11.63L11.63 13.39L10.01 12.30L9.62 12.46L9.24 14.38L6.76 14.38L6.38 12.46L5.99 12.30L4.37 13.39L2.61 11.63L3.70 10.01L3.54 9.62L1.62 9.24L1.62 6.76L3.54 6.38L3.70 5.99L2.61 4.37L4.37 2.61L5.99 3.70z"/><circle cx="8" cy="8" r="2" fill="var(--csl-icon-accent, #ff5722)" stroke="none"/></svg>`,
      name: "settings",
      desc: "Open plugin settings"
    }
  };
  var EXCLUDED_DOMAINS = [
    "gitlab.com",
    "github.com",
    "bitbucket.org",
    "google.com",
    "mail.google.com",
    "youtube.com",
    "atlassian.net",
    "upsource.creatio.com",
    "work.creatio.com",
    "community.creatio.com",
    "academy.creatio.com",
    "www.creatio.com",
    "marketplace.creatio.com",
    "partners.creatio.com",
    "events.creatio.com",
    "blog.creatio.com"
  ];
  var SHELL_URL_PATTERNS = [
    "/shell/",
    "/clientapp/",
    "#section",
    "#shell",
    "workspaceexplorer",
    "listpage",
    "cardpage",
    "dashboardmodule"
  ];

  // src/pageDetection.js
  function getCreatioPageType() {
    const currentHost = window.location.hostname;
    const currentPath = window.location.pathname.toLowerCase();
    const currentUrl = window.location.href.toLowerCase();
    for (const domain of EXCLUDED_DOMAINS) {
      if (currentHost.includes(domain)) {
        debugLog(`Domain ${currentHost} is in the exclusion list. Skipping activation.`);
        return null;
      }
    }
    const loginIndicators = [
      document.querySelector("#loginEdit-el"),
      document.querySelector("#passwordEdit-el"),
      document.querySelector(".login-button-login"),
      currentPath === "/login" || currentPath.startsWith("/login/"),
      currentPath === "/auth" || currentPath.startsWith("/auth/")
    ];
    if (loginIndicators.some(Boolean)) {
      debugLog("LOGIN PAGE DETECTED - Navigation/Actions buttons will be blocked");
      return "login";
    }
    if (document.querySelector("ts-workspace-section")) {
      debugLog("Configuration page detected");
      return "configuration";
    }
    const urlMatchesShell = SHELL_URL_PATTERNS.some((p) => currentUrl.includes(p.toLowerCase()));
    const shellSelectors = [
      document.getElementById("ShellContainerWithBackground"),
      document.querySelector("mainshell"),
      document.querySelector("crt-schema-outlet"),
      document.querySelector('[data-item-marker="AppToolbarGlobalSearch"]'),
      document.querySelector("crt-app-toolbar"),
      document.querySelector("crt-root"),
      document.querySelector("crt-page"),
      document.querySelector("crt-reusable-schema")
    ];
    const foundCount = shellSelectors.filter(Boolean).length;
    const minRequired = 1;
    debugLog(`Shell detection: ${foundCount}/${minRequired} indicators, URL match: ${urlMatchesShell}`);
    if (DEBUG) {
      const names = [
        "ShellContainerWithBackground",
        "mainshell",
        "crt-schema-outlet",
        "AppToolbarGlobalSearch",
        "crt-app-toolbar",
        "crt-root",
        "crt-page",
        "crt-reusable-schema"
      ];
      shellSelectors.forEach((el5, i) => {
        if (el5) debugLog(`\u2713 Found: ${names[i]}`);
      });
      if (urlMatchesShell) debugLog("\u2713 URL pattern matches Shell page");
    }
    if (foundCount >= minRequired || urlMatchesShell) {
      debugLog(`Shell page detected: ${foundCount} indicators, URL match: ${urlMatchesShell}`);
      return "shell";
    }
    debugLog(`Page not recognized (${foundCount}/${minRequired} indicators, URL match: ${urlMatchesShell})`);
    return null;
  }

  // src/state.js
  var state = {
    menuCreated: false,
    menuCreating: false,
    // true while DOM is being built — guards monitorButtons from interfering
    clickAbortController: null
  };
  function resetState() {
    state.menuCreated = false;
    state.menuCreating = false;
    state.clickAbortController?.abort();
    state.clickAbortController = null;
  }

  // src/menuVisibility.js
  function hideMenuContainer(menuContainer) {
    if (menuContainer) {
      menuContainer.classList.remove("visible");
      menuContainer.classList.add("hidden");
    }
  }
  function showMenuContainer(menuContainer) {
    if (menuContainer) {
      menuContainer.classList.remove("hidden");
      menuContainer.classList.add("visible");
    }
  }
  function adjustMenuPosition(relatedContainer, container) {
    container.style.top = "";
    container.style.left = "";
    container.style.right = "";
    container.style.bottom = "";
    container.style.transform = "none";
    container.style.position = "fixed";
    container.style.zIndex = "9999";
    const floating = relatedContainer.closest(".creatio-satelite-floating");
    if (floating) {
      const btnRect = relatedContainer.getBoundingClientRect();
      const extensionContainer = document.querySelector(".creatio-satelite-extension-container");
      if (extensionContainer && container.parentNode !== extensionContainer) {
        extensionContainer.appendChild(container);
      }
      container.style.position = "fixed";
      container.style.zIndex = "9999";
      container.style.visibility = "hidden";
      container.style.top = "0px";
      container.style.left = "0px";
      container.style.minWidth = btnRect.width + "px";
      container.offsetHeight;
      const menuRect = container.getBoundingClientRect();
      const buttons = relatedContainer.closest(".creatio-satelite")?.getBoundingClientRect() || btnRect;
      let newLeft = btnRect.left;
      let newTop = btnRect.bottom + 8;
      if (btnRect.left + menuRect.width > window.innerWidth) {
        newLeft = Math.max(0, buttons.right - menuRect.width);
      }
      if (btnRect.bottom + 8 + menuRect.height > window.innerHeight) {
        newTop = btnRect.top - menuRect.height - 8;
      }
      if (newTop < 0) {
        newTop = Math.max(8, Math.min(btnRect.top, window.innerHeight - menuRect.height - 8));
        newLeft = buttons.right + 8;
        if (newLeft + menuRect.width > window.innerWidth) newLeft = Math.max(0, buttons.left - menuRect.width - 8);
      }
      container.style.top = newTop + "px";
      container.style.left = newLeft + "px";
      container.style.visibility = "visible";
      return;
    }
    const rect = relatedContainer.getBoundingClientRect();
    container.style.top = `${rect.bottom + 8}px`;
    container.style.left = `${rect.left}px`;
  }
  function menuPositionAtEdge(edge, blob, menu, vw, vh, gap = 8) {
    const clamp2 = (v, max) => Math.max(gap, Math.min(max, v));
    const alongX = clamp2(blob.left + blob.width / 2 - menu.width / 2, vw - menu.width - gap);
    const alongY = clamp2(blob.top + blob.height / 2 - menu.height / 2, vh - menu.height - gap);
    switch (edge) {
      case "left":
        return { left: blob.left + blob.width + gap, top: alongY };
      case "right":
        return { left: Math.max(0, blob.left - menu.width - gap), top: alongY };
      case "top":
        return { left: alongX, top: blob.top + blob.height + gap };
      default:
        return { left: alongX, top: Math.max(0, blob.top - menu.height - gap) };
    }
  }
  function adjustMenuPositionAtEdge(edge, blob, container) {
    const extensionContainer = document.querySelector(".creatio-satelite-extension-container");
    if (extensionContainer && container.parentNode !== extensionContainer) extensionContainer.appendChild(container);
    container.style.right = "";
    container.style.bottom = "";
    container.style.transform = "none";
    container.style.position = "fixed";
    container.style.zIndex = "9999";
    container.style.visibility = "hidden";
    container.style.top = "0px";
    container.style.left = "0px";
    container.offsetHeight;
    const menuRect = container.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const pos = menuPositionAtEdge(edge, blob, menuRect, vw, vh);
    container.style.top = pos.top + "px";
    container.style.left = pos.left + "px";
    container.style.visibility = "visible";
  }

  // src/positionManager.js
  var STABLE_CHECK_MS = 120;
  var ANCHOR_GAP = 20;
  var GROUP_GAP_MAX = 48;
  var lastTargetRect = /* @__PURE__ */ new WeakMap();
  function anchorRightEdge(target, floatingContainer) {
    const rect = target.getBoundingClientRect();
    let right = rect.right;
    for (let sib = target.nextElementSibling; sib; sib = sib.nextElementSibling) {
      if (sib === floatingContainer || sib.contains(floatingContainer)) break;
      const b = sib.getBoundingClientRect();
      if (!b.width || !b.height) continue;
      if (b.bottom <= rect.top || b.top >= rect.bottom) continue;
      if (b.left - right > GROUP_GAP_MAX) break;
      right = Math.max(right, b.right);
    }
    return right;
  }
  function positionFloatingContainerRelativeToSearch(floatingContainer = document.querySelector(".creatio-satelite-floating")) {
    if (!floatingContainer) {
      debugLog("Cannot position floating container - not found");
      return false;
    }
    if (floatingContainer.hasAttribute("data-user-positioned")) {
      debugLog("Container was manually positioned, skipping auto-positioning");
      return true;
    }
    let searchElement = document.querySelector("crt-global-search") || document.querySelector('[data-item-marker="GlobalSearch"]') || document.querySelector(".global-search") || document.querySelector('input[placeholder*="Search"], input[placeholder*="search"]');
    const actionButton = document.querySelector("button[mat-button].action-button");
    const targetElement = searchElement || actionButton;
    if (!targetElement) {
      if (floatingContainer.hasAttribute("data-auto-restored")) {
        debugLog("Anchor not ready, keeping restored position");
        return true;
      }
      const containerRect2 = floatingContainer.getBoundingClientRect();
      const centerX = (window.innerWidth - containerRect2.width) / 2;
      floatingContainer.style.left = centerX + "px";
      floatingContainer.style.top = "16px";
      floatingContainer.style.right = "auto";
      floatingContainer.setAttribute("data-fallback-position", "true");
      debugLog(`Fallback positioning: center horizontally (${centerX}px)`);
      return true;
    }
    floatingContainer.removeAttribute("data-fallback-position");
    const targetRect = targetElement.getBoundingClientRect();
    const containerRect = floatingContainer.getBoundingClientRect();
    if (targetRect.width < 20 || targetRect.height < 10) {
      debugLog(`Target element too small: ${targetRect.width}x${targetRect.height}`);
      return false;
    }
    const computed = window.getComputedStyle(targetElement);
    if (computed.display === "none" || computed.visibility === "hidden" || computed.opacity === "0") {
      debugLog("Target element not visible");
      return false;
    }
    if (targetRect.top < 0 || targetRect.left < 0 || targetRect.bottom > window.innerHeight || targetRect.right > window.innerWidth) {
      debugLog("Target element outside viewport");
      return false;
    }
    const anchorRight = searchElement ? anchorRightEdge(targetElement, floatingContainer) : targetRect.right;
    const rectKey = `${Math.round(targetRect.left)},${Math.round(anchorRight)},${Math.round(targetRect.top)}`;
    const now = Date.now();
    const seen = lastTargetRect.get(floatingContainer);
    if (!seen || seen.key !== rectKey) {
      lastTargetRect.set(floatingContainer, { key: rectKey, since: now });
      setTimeout(() => positionFloatingContainerRelativeToSearch(floatingContainer), STABLE_CHECK_MS);
      debugLog("Target element still moving, retrying");
      return false;
    }
    if (now - seen.since < STABLE_CHECK_MS) {
      debugLog("Target element not stable long enough yet");
      return false;
    }
    const leftPosition = anchorRight + ANCHOR_GAP;
    const topPosition = targetRect.top + (targetRect.height - containerRect.height) / 2 - 20;
    const finalLeft = Math.min(window.innerWidth - containerRect.width - 10, leftPosition);
    const finalTop = Math.max(10, Math.min(window.innerHeight - containerRect.height - 10, topPosition));
    floatingContainer.style.left = finalLeft + "px";
    floatingContainer.style.top = finalTop + "px";
    floatingContainer.style.right = "auto";
    floatingContainer.removeAttribute("data-auto-restored");
    saveAutoPosition(floatingContainer.getAttribute("data-page-type"), finalLeft, finalTop);
    debugLog(`Positioned container: left=${finalLeft}, top=${finalTop}`);
    return true;
  }
  var autoPositionKey = (pageType) => `menuAutoPosition_${pageType}_${window.location.origin}`;
  var lastSavedAuto = null;
  function saveAutoPosition(pageType, x, y) {
    if (!pageType) return;
    const key = autoPositionKey(pageType);
    const vw = window.innerWidth;
    if (lastSavedAuto && lastSavedAuto.key === key && lastSavedAuto.x === x && lastSavedAuto.y === y && lastSavedAuto.vw === vw) return;
    lastSavedAuto = { key, x, y, vw };
    chrome.storage.local.set({ [key]: { x, y, vw, timestamp: Date.now() } }, () => {
      const err = getLastError();
      if (err) console.error("[Clio Satellite] Failed to save auto position:", err.message);
    });
  }
  function loadAutoPosition(pageType, callback) {
    const key = autoPositionKey(pageType);
    chrome.storage.local.get([key], (result) => {
      const err = getLastError();
      const pos = err ? null : result[key];
      if (!pos || pos.vw !== window.innerWidth) {
        callback(null);
        return;
      }
      callback(pos);
    });
  }
  function applyAutoPosition(floatingContainer, pos) {
    const containerRect = floatingContainer.getBoundingClientRect();
    const x = Math.max(10, Math.min(window.innerWidth - containerRect.width - 10, pos.x));
    const y = Math.max(10, Math.min(window.innerHeight - containerRect.height - 10, pos.y));
    floatingContainer.style.left = x + "px";
    floatingContainer.style.top = y + "px";
    floatingContainer.style.right = "auto";
    floatingContainer.setAttribute("data-auto-restored", "true");
    debugLog(`Restored auto position: x=${x}, y=${y}`);
  }
  function saveMenuPosition(x, y, pageType) {
    const key = `menuPosition_${pageType}_${window.location.origin}`;
    chrome.storage.local.set({ [key]: { x, y, timestamp: Date.now() } }, () => {
      const err = getLastError();
      if (err) {
        console.error("[Clio Satellite] Failed to save position:", err.message);
        return;
      }
      debugLog(`Position saved for ${pageType}: x=${x}, y=${y}`);
    });
  }
  function loadMenuPosition(pageType, callback) {
    const key = `menuPosition_${pageType}_${window.location.origin}`;
    chrome.storage.local.get([key], (result) => {
      const err = getLastError();
      if (err) {
        console.error("[Clio Satellite] Failed to load position:", err.message);
        callback(null, null);
        return;
      }
      const position = result[key];
      if (position) {
        const thirtyDays = 30 * 24 * 60 * 60 * 1e3;
        if (Date.now() - position.timestamp < thirtyDays) {
          debugLog(`Position loaded for ${pageType}: x=${position.x}, y=${position.y}`);
          callback(position.x, position.y);
          return;
        }
        chrome.storage.local.remove([key], () => {
          const err2 = getLastError();
          if (err2) {
            console.error("[Clio Satellite] Failed to remove stale position:", err2.message);
          }
        });
      }
      callback(null, null);
    });
  }
  function applySavedPosition(floatingContainer, x, y) {
    const containerRect = floatingContainer.getBoundingClientRect();
    const maxX = window.innerWidth - containerRect.width - 10;
    const maxY = window.innerHeight - containerRect.height - 10;
    const finalX = Math.max(10, Math.min(maxX, x));
    const finalY = Math.max(10, Math.min(maxY, y));
    floatingContainer.style.left = finalX + "px";
    floatingContainer.style.top = finalY + "px";
    floatingContainer.style.right = "auto";
    floatingContainer.setAttribute("data-user-positioned", "true");
    debugLog(`Applied saved position: x=${finalX}, y=${finalY}`);
    return true;
  }

  // src/edgeBlob.js
  var PRESS_DISTANCE = 20;
  var EDGE_HOLD_MS = 600;
  var TEAR_DISTANCE = 36;
  var PEEK_HOVER_MS = 2e3;
  var PEEK_IDLE_MS = 1e4;
  var EDGE_GAP = 8;
  var DOT_FLIGHT_MS = 420;
  var EDGES = ["left", "right", "top", "bottom"];
  var BLOB_W = 36;
  var BLOB_H = 100;
  var BLOB_SCALE = 0.45;
  var GOO_TOP = (BLOB_H - 160 * BLOB_SCALE) / 2;
  var ROT = { left: 0, top: 90, right: 180, bottom: -90 };
  var ORIGIN = { left: "left center", right: "right center", top: "center top", bottom: "center bottom" };
  var STYLE_ID = "csl-edge-blob-style";
  var BLOB_COLOR = "#151515";
  var FILTER_ID = "csl-edge-blob-goo";
  var viewportWidth = () => document.documentElement?.clientWidth || window.innerWidth;
  var viewportHeight = () => document.documentElement?.clientHeight || window.innerHeight;
  function isVertical(edge) {
    return edge === "left" || edge === "right";
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function pressedEdge(rawX, rawY, width, height, vw, vh) {
    const over = { left: -rawX, right: rawX - (vw - width), top: -rawY, bottom: rawY - (vh - height) };
    let edge = null;
    for (const e of EDGES) if (over[e] > 0 && (!edge || over[e] > over[edge])) edge = e;
    return edge ? { edge, over: over[edge] } : null;
  }
  var EDGE_CURSOR_SLACK = 4;
  function isCursorAtEdge(edge, x, y, vw, vh, slack = EDGE_CURSOR_SLACK) {
    return { left: x < slack, right: x >= vw - slack, top: y < slack, bottom: y >= vh - slack }[edge];
  }
  function cursorEdge(x, y, vw, vh) {
    return EDGES.find((e) => isCursorAtEdge(e, x, y, vw, vh)) || null;
  }
  var CORNER_SNAP = 30;
  function clampAlong(edge, along, vw, vh) {
    const span = isVertical(edge) ? vh : vw;
    if (along < CORNER_SNAP) return CORNER_INSET;
    if (along > span - CORNER_SNAP) return span - CORNER_INSET;
    return along;
  }
  function alongForRect(edge, rect, vw, vh) {
    const vertical = isVertical(edge);
    const start = vertical ? rect.top : rect.left;
    const size = vertical ? rect.height : rect.width;
    const span = vertical ? vh : vw;
    if (start < 0) return CORNER_INSET;
    if (start + size > span) return span - CORNER_INSET;
    return clampAlong(edge, start + size / 2, vw, vh);
  }
  function buttonsPositionFor(edge, along, width, height, vw, vh, gap = EDGE_GAP) {
    const x = clamp(along - width / 2, 8, vw - width - 8);
    const y = clamp(along - height / 2, 8, vh - height - 8);
    if (edge === "left") return { x: gap, y };
    if (edge === "right") return { x: vw - width - gap, y };
    if (edge === "top") return { x, y: gap };
    return { x, y: vh - height - gap };
  }
  var POOL_PAD = 6;
  var blobKey = (pageType) => `menuEdgeBlob_${pageType}`;
  var legacyBlobKey = (pageType) => `menuEdgeBlob_${pageType}_${window.location.origin}`;
  function saveBlobState(pageType, edge, along) {
    const span = isVertical(edge) ? window.innerHeight : window.innerWidth;
    chrome.storage.local.set({ [blobKey(pageType)]: { edge, along: along / span, timestamp: Date.now() } }, () => {
      const err = getLastError();
      if (err) console.error("[Clio Satellite] Failed to save edge blob:", err.message);
    });
  }
  function loadBlobState(pageType, callback) {
    const key = blobKey(pageType);
    const legacyKey = legacyBlobKey(pageType);
    chrome.storage.local.get([key, legacyKey], (result) => {
      const err = getLastError();
      const saved = err ? null : result[key] || result[legacyKey];
      if (!saved || !EDGES.includes(saved.edge) || typeof saved.along !== "number") {
        callback(null);
        return;
      }
      const span = isVertical(saved.edge) ? window.innerHeight : window.innerWidth;
      callback({ edge: saved.edge, along: clampAlong(saved.edge, saved.along * span, window.innerWidth, window.innerHeight) });
    });
  }
  function clearBlobState(pageType) {
    const legacyPrefix = `${blobKey(pageType)}_`;
    chrome.storage.local.get(null, (all) => {
      const legacyKeys = getLastError() ? [legacyBlobKey(pageType)] : Object.keys(all || {}).filter((k) => k.startsWith(legacyPrefix));
      chrome.storage.local.remove([blobKey(pageType), ...legacyKeys], () => {
        const err = getLastError();
        if (err) console.error("[Clio Satellite] Failed to clear edge blob:", err.message);
      });
    });
  }
  var CSS = `
.creatio-satelite-floating[data-edge-docked] { display: none !important; }
.csl-edge-wet, .csl-edge-blob { position: fixed; width: ${BLOB_W}px; height: ${BLOB_H}px; pointer-events: none; }
.csl-edge-wet { z-index: 9998; opacity: .9; }
.csl-edge-blob { z-index: 9998; filter: drop-shadow(0 3px 8px rgba(0,0,0,.35)); }
.csl-edge-wet[hidden], .csl-edge-blob[hidden] { display: none; }
.csl-edge-wet-grow { position: absolute; inset: 0; transform-origin: 0 50%; transform: scale(var(--csl-wx, 0), var(--csl-wy, 0)); }
.csl-edge-scale { position: absolute; left: 0; top: ${GOO_TOP}px; width: 80px; height: 160px; transform: scale(${BLOB_SCALE}); transform-origin: 0 0; }
.csl-edge-goo { position: absolute; inset: -20px; filter: url(#${FILTER_ID}); }
.csl-edge-goo > div { position: absolute; background: ${BLOB_COLOR}; }
.csl-edge-bell path, .csl-edge-pool path { fill: ${BLOB_COLOR}; }
/* Layers: pool 9996 < buttons 9997 < blob 9998 < menus 9999 < flying dot 10000, high enough for Creatio's
   own fixed panels along the edges not to cover the blob.
   The pool the buttons sit in while they are out of the blob is one viewport-sized SVG; only the shape
   itself takes the mouse */
.csl-edge-pool { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh; z-index: 9996; pointer-events: none; overflow: visible; filter: drop-shadow(0 3px 8px rgba(0,0,0,.35)); }
.csl-edge-pool path { pointer-events: auto; }
/* shrinking back into the blob or the edge: clicks go through to the page */
.csl-edge-pool[data-closing] path { pointer-events: none; }
.csl-edge-pool[hidden] { display: none; }
/* At rest the blob is a crisp bell (csl-edge-bell, blob px): a low dome in the middle and a thin skirt along
   the edge that runs out to nothing at both ends, like a drop of liquid on a surface. The goo filter cannot
   draw such tails (its threshold eats thin parts), so the goo shapes stay inside the bell until the blob is
   pulled and only then make the neck and the core that follows the mouse.
   Goo frame: the screen edge is x = 20, the middle of the blob y = 100. */
.csl-edge-bell { position: absolute; left: 0; top: 0; width: ${BLOB_W}px; height: ${BLOB_H}px; overflow: visible; transform-origin: 0 50%; }
.csl-edge-base { left: 0; top: 70px; width: 30px; height: 60px; border-radius: 0 50% 50% 0 / 0 50% 50% 0; transform-origin: 20px 30px; }
.csl-edge-wet .csl-edge-base { top: 50px; width: 40px; height: 100px; }
.csl-edge-core { left: -15px; top: 85px; width: 70px; height: 30px; border-radius: 50%; }
.csl-edge-drop { width: 16px; height: 16px; border-radius: 50%; }
.csl-edge-d1 { left: 6px; top: 56px; }
.csl-edge-d2 { left: 6px; top: 128px; }
/* Only the mound reacts to the mouse, not the empty corners of the 36x54 box */
.csl-edge-hit { position: absolute; left: 0; top: ${BLOB_H / 2 - 18}px; width: 24px; height: 36px; border-radius: 0 50% 50% 0; pointer-events: auto; cursor: pointer; }
/* Orange button in the middle of the dome */
.csl-edge-dot { position: absolute; left: 8.5px; top: ${BLOB_H / 2 - 2.5}px; width: 5px; height: 5px; border-radius: 50%; background: #ff5722; box-shadow: 0 0 0 1px rgba(255,87,34,.25); pointer-events: none; transition: box-shadow .15s ease; }
.csl-edge-hit:hover + .csl-edge-dot { box-shadow: 0 0 0 2px rgba(255,87,34,.35); }
/* While the mouse rests on the blob the ring grows until the buttons come out */
.csl-edge-charging .csl-edge-dot { box-shadow: 0 0 0 4px rgba(255,87,34,.45); transition: box-shadow ${PEEK_HOVER_MS}ms linear; }
/* The orange dot on its way between the blob and the icon of the first button */
.csl-edge-flydot { position: fixed; z-index: 10000; border-radius: 50%; background: #ff5722; pointer-events: none; }
`;
  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }
  function div(className, parent) {
    const el5 = document.createElement("div");
    el5.className = className;
    parent?.appendChild(el5);
    return el5;
  }
  var DOME_R = 13;
  var DOME_C = 7;
  var DOME_FILLET = 12;
  var skirt = (d) => 3 * Math.exp(-(d * d) / (2 * 22 * 22));
  var DOME_SINK = DOME_R + DOME_C;
  var CORNER_INSET = DOME_C;
  var DOME_RISE_MS = 480;
  function bellField(x, d, sink = 0) {
    const a = Math.hypot(x - DOME_C + sink, d) - DOME_R;
    const b = x - skirt(d);
    const h = Math.max(DOME_FILLET - Math.abs(a - b), 0) / DOME_FILLET;
    return Math.min(a, b) - h * h * DOME_FILLET / 4;
  }
  function bellHeight(d, sink = 0) {
    if (bellField(0, d, sink) > 0) return 0;
    let lo = 0, hi = 40;
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (bellField(m, d, sink) <= 0) lo = m;
      else hi = m;
    }
    return lo;
  }
  var POOL_R = 13;
  var POOL_FILLET = 12;
  function poolField(x, d, half, depth) {
    const hx = (depth + POOL_R) / 2, cx = (depth - POOL_R) / 2;
    const qx = Math.abs(x - cx) - Math.max(hx - POOL_R, 0);
    const qy = Math.abs(d) - Math.max(half - POOL_R, 0);
    const a = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - POOL_R;
    const out = Math.max(0, Math.abs(d) - half);
    const b = x - 3 * Math.exp(-(out * out) / (2 * 22 * 22));
    const h = Math.max(POOL_FILLET - Math.abs(a - b), 0) / POOL_FILLET;
    return Math.min(a, b) - h * h * POOL_FILLET / 4;
  }
  function poolHeight(d, half, depth) {
    if (poolField(0, d, half, depth) > 0) return 0;
    let lo = 0, hi = depth + 20;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (poolField(m, d, half, depth) <= 0) lo = m;
      else hi = m;
    }
    return lo;
  }
  var DOME_SHAPE = { half: 0, depth: 20 };
  function poolShapeFor(edge, box, vw, vh, pad = POOL_PAD) {
    if (isVertical(edge)) {
      const depth2 = edge === "left" ? box.left + box.width + pad : vw - box.left + pad;
      return { c: box.top + box.height / 2, half: box.height / 2 + pad, depth: depth2 };
    }
    const depth = edge === "top" ? box.top + box.height + pad : vh - box.top + pad;
    return { c: box.left + box.width / 2, half: box.width / 2 + pad, depth };
  }
  function poolPath(edge, shape, vw, vh) {
    const reach = shape.half + 90;
    const pts = [];
    for (let d = -reach; d <= reach; d += 2) {
      const h = poolHeight(d, shape.half, shape.depth);
      const a = shape.c + d;
      const p = { left: [h, a], right: [vw - h, a], top: [a, h], bottom: [a, vh - h] }[edge];
      pts.push(`${p[0].toFixed(1)},${p[1].toFixed(1)}`);
    }
    const s = shape.c - reach, e = shape.c + reach;
    const ends = { left: [[-4, e], [-4, s]], right: [[vw + 4, e], [vw + 4, s]], top: [[e, -4], [s, -4]], bottom: [[e, vh + 4], [s, vh + 4]] }[edge];
    return `M${pts.join(" L")} L${ends[0].join(",")} L${ends[1].join(",")} Z`;
  }
  function bellPath(sink = 0) {
    const pts = [];
    for (let y = 0; y <= BLOB_H; y += 1) pts.push(`${bellHeight(y - BLOB_H / 2, sink).toFixed(2)},${y}`);
    return `M-4,0 L${pts.join(" L")} L-4,${BLOB_H} Z`;
  }
  function bell(parent) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "csl-edge-bell");
    svg.setAttribute("viewBox", `0 0 ${BLOB_W} ${BLOB_H}`);
    svg.innerHTML = `<path d="${bellPath()}"/>`;
    parent.appendChild(svg);
    return svg;
  }
  function gooShapes(parent, withCore) {
    const bellEl = withCore ? bell(parent) : null;
    const scale = div("csl-edge-scale", parent);
    const goo = div("csl-edge-goo", scale);
    const parts = { base: div("csl-edge-base", goo) };
    if (bellEl) parts.bell = bellEl;
    if (withCore) parts.core = div("csl-edge-core", goo);
    parts.d1 = div("csl-edge-drop csl-edge-d1", goo);
    parts.d2 = div("csl-edge-drop csl-edge-d2", goo);
    return parts;
  }
  function gooFilter() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.innerHTML = `<defs><filter id="${FILTER_ID}">
    <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur"/>
    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo"/>
    <feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs>`;
    return svg;
  }
  function animate(el5, keyframes, options, done) {
    if (typeof el5.animate !== "function") {
      done?.();
      return null;
    }
    const a = el5.animate(keyframes, options);
    if (done) a.onfinish = done;
    return a;
  }
  function cancelAnimations(el5) {
    if (typeof el5.getAnimations === "function") el5.getAnimations().forEach((a) => a.cancel());
  }
  function createEdgeBlob({
    root,
    container,
    pageType,
    signal,
    tearDistance = () => TEAR_DISTANCE,
    iconDot = () => container?.querySelector(".csl-icon-dot"),
    buttons = () => container?.firstElementChild || container,
    onBlob,
    onPeek,
    onPeekEnd,
    onTearOff,
    onUndock,
    onSnapBack,
    onClick,
    onPullStart
  }) {
    ensureStyles();
    const svg = gooFilter();
    const wet = div("csl-edge-wet");
    wet.hidden = true;
    const wetGrow = div("csl-edge-wet-grow", wet);
    gooShapes(wetGrow, false);
    const blob = div("csl-edge-blob");
    blob.hidden = true;
    const parts = gooShapes(blob, true);
    const hit = div("csl-edge-hit", blob);
    const dot = div("csl-edge-dot", blob);
    hit.title = "Clio satellite";
    const pool = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    pool.setAttribute("class", "csl-edge-pool");
    pool.innerHTML = "<path/>";
    pool.setAttribute("hidden", "");
    const poolShapeEl = pool.firstChild;
    root.append(svg, wet, pool, blob);
    let edge = null;
    let along = 0;
    let pull = null;
    let edgeHoldTimer = null;
    let lastPress = null;
    let splatTimer = null;
    let peeking = false;
    let hoverTimer = null;
    let idleTimer = null;
    let pointerOnButtons = false;
    let blobGen = 0;
    let flight = null;
    let iconDotFrom = null;
    let peekBox = null;
    let dragBox = null;
    let poolGen = 0;
    let poolShape = null;
    let closing = false;
    let poolEdge = null;
    const vw = viewportWidth;
    const vh = viewportHeight;
    function placeOnEdge(el5, ed, a) {
      const half = BLOB_W / 2;
      let cx, cy;
      if (ed === "left") {
        cx = half;
        cy = a;
      }
      if (ed === "right") {
        cx = vw() - half;
        cy = a;
      }
      if (ed === "top") {
        cx = a;
        cy = half;
      }
      if (ed === "bottom") {
        cx = a;
        cy = vh() - half;
      }
      el5.style.left = cx - BLOB_W / 2 + "px";
      el5.style.top = cy - BLOB_H / 2 + "px";
      el5.style.transform = `rotate(${ROT[ed]}deg)`;
    }
    function placeBlob() {
      placeOnEdge(blob, edge, along);
      dot.style.transform = `rotate(${-ROT[edge]}deg)`;
    }
    function riseDome(gen) {
      const path = parts.bell.firstElementChild;
      const draw = (k) => path.setAttribute("d", bellPath(DOME_SINK * (1 - k)));
      if (typeof requestAnimationFrame !== "function") {
        draw(1);
        return;
      }
      draw(0);
      let start = null;
      const step = (now) => {
        if (gen !== blobGen) {
          draw(1);
          return;
        }
        start ??= now;
        const t = Math.min(1, (now - start) / DOME_RISE_MS);
        draw(t < 1 ? easeOutBack(t) : 1);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    function resetParts() {
      for (const el5 of Object.values(parts)) el5.style.transform = "";
      dot.style.translate = "";
    }
    const centre = (r) => r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width } : null;
    function domeDot() {
      const k = 11;
      const p = { left: [k, along], right: [vw() - k, along], top: [along, k], bottom: [along, vh() - k] }[edge];
      const rect = { left: p[0] - 2.5, top: p[1] - 2.5, width: 5, height: 5 };
      return { style: {}, getBoundingClientRect: () => rect };
    }
    function stopFlight() {
      if (!flight) return;
      cancelAnimationFrame(flight.frame);
      flight.el.remove();
      for (const el5 of flight.hide) el5.style.visibility = "";
      flight = null;
    }
    function flyDot(from, to) {
      stopFlight();
      const a = centre(from);
      const target = to();
      if (!a || !target || typeof requestAnimationFrame !== "function") return;
      const el5 = div("csl-edge-flydot", root);
      const hide = [dot, target].filter((h) => h instanceof Element);
      for (const h of hide) h.style.visibility = "hidden";
      flight = { el: el5, hide, frame: 0 };
      let start = null;
      const step = (now) => {
        start ??= now;
        const t = Math.min(1, (now - start) / DOT_FLIGHT_MS);
        const b = centre(to()?.getBoundingClientRect()) || a;
        const e = 1 - Math.pow(1 - t, 3);
        const hop = Math.sin(Math.PI * t) * Math.min(40, Math.hypot(b.x - a.x, b.y - a.y) * 0.15);
        const d = a.d + (b.d - a.d) * e;
        el5.style.width = el5.style.height = d + "px";
        el5.style.left = a.x + (b.x - a.x) * e - d / 2 + "px";
        el5.style.top = a.y + (b.y - a.y) * e - d / 2 - hop + "px";
        if (t < 1) flight.frame = requestAnimationFrame(step);
        else stopFlight();
      };
      flight.frame = requestAnimationFrame(step);
    }
    function showWet(ed, press, raw) {
      cancelAnimations(wet);
      placeOnEdge(wet, ed, alongForRect(ed, raw, vw(), vh()));
      wet.hidden = false;
      wet.style.setProperty("--csl-wy", Math.min(1, press * 1.6).toFixed(3));
      wet.style.setProperty("--csl-wx", Math.min(1, 0.25 + press * 0.9).toFixed(3));
    }
    function dryWet() {
      if (wet.hidden) return;
      animate(wet, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 220, easing: "ease-out" }, () => {
        wet.hidden = true;
      });
    }
    function clearEdgeHold() {
      clearTimeout(edgeHoldTimer);
      edgeHoldTimer = null;
    }
    function becomeBlob(container2, ed, raw, clientX, clientY) {
      clearEdgeHold();
      lastPress = null;
      edge = ed;
      along = alongForRect(ed, raw, vw(), vh());
      onBlob();
      squashInto(container2, ed);
      saveBlobState(pageType, edge, along);
      pull = { sx: clientX, sy: clientY, startAlong: along, moved: true };
      debugLog(`Buttons became a blob on the ${edge} edge`);
    }
    function squashInto(el5, ed) {
      const squashed = squashButtons(el5, ed);
      clearTimeout(splatTimer);
      splatTimer = setTimeout(splat, squashed ? 90 : 0);
    }
    function squashButtons(el5, ed) {
      stopFlight();
      const icon = iconDot();
      iconDotFrom = icon?.getBoundingClientRect() ?? null;
      if (iconDotFrom?.width) icon.style.visibility = "hidden";
      el5.style.transformOrigin = ORIGIN[ed];
      const end = isVertical(ed) ? "scale(.05,.4)" : "scale(.4,.05)";
      const mid = isVertical(ed) ? "scale(.55,1.15)" : "scale(1.15,.55)";
      const gen = ++blobGen;
      const squash = animate(el5, [
        { transform: "none", opacity: 1, borderRadius: "8px" },
        { transform: mid, opacity: 1, borderRadius: "40px", offset: 0.35 },
        { transform: end, opacity: 0, borderRadius: "50%" }
      ], { duration: 200, easing: "cubic-bezier(.5,0,.75,0)" }, () => {
        if (gen === blobGen && edge === ed && !peeking) el5.setAttribute("data-edge-docked", edge);
      });
      if (!squash) el5.setAttribute("data-edge-docked", edge);
      return !!squash;
    }
    function splat() {
      placeBlob();
      blob.hidden = false;
      cancelAnimations(wet);
      wet.hidden = true;
      const ease = "cubic-bezier(.2,1.6,.4,1)";
      for (const el5 of [parts.base, parts.bell]) {
        animate(el5, [{ transform: "scaleY(.1) scaleX(.3)" }, { transform: "scaleY(1.15) scaleX(1.1)", offset: 0.45 }, { transform: "scaleY(1)" }], { duration: 520, easing: "ease-out" });
      }
      animate(parts.core, [{ transform: "translateX(-30px) scale(.2)" }, { transform: "translateX(6px) scale(1.25, .85)", offset: 0.5 }, { transform: "translateX(0) scale(1)" }], { duration: 560, easing: ease });
      animate(parts.d1, [{ transform: "translate(-10px, 20px) scale(.2)" }, { transform: "translate(20px,-26px) scale(1.2)", offset: 0.4 }, { transform: "translate(0,0) scale(1)" }], { duration: 700, easing: "ease-out" });
      animate(parts.d2, [{ transform: "translate(-10px,-20px) scale(.2)" }, { transform: "translate(24px,30px) scale(1.1)", offset: 0.4 }, { transform: "translate(0,0) scale(1)" }], { duration: 760, easing: "ease-out" });
      const from = iconDotFrom;
      iconDotFrom = null;
      const icon = iconDot();
      if (icon) icon.style.visibility = "";
      if (from?.width && icon) flyDot(from, () => dot);
      else animate(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 260, fill: "backwards" });
    }
    function hideBlob(keyframes, duration = 260) {
      clearTimeout(splatTimer);
      iconDotFrom = null;
      const icon = iconDot();
      if (icon) icon.style.visibility = "";
      clearHover();
      const gen = ++blobGen;
      const full = blob.style.transform;
      const done = () => {
        if (gen !== blobGen) return;
        blob.hidden = true;
        resetParts();
      };
      cancelAnimations(blob);
      if (!keyframes || !animate(blob, keyframes(full), { duration, easing: "ease-in" }, done)) done();
    }
    function clearHover() {
      clearTimeout(hoverTimer);
      hoverTimer = null;
      blob.classList.remove("csl-edge-charging");
    }
    function drawPool(shape) {
      poolShape = shape;
      poolShapeEl.setAttribute("d", poolPath(poolEdge, shape, vw(), vh()));
      if (clipped) clipToPool(shape);
    }
    const mix = (a, b, t) => a + (b - a) * t;
    const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
    const easeIn = (t) => t * t;
    function morphPool(from, to, duration, ease, done) {
      const gen = ++poolGen;
      if (typeof requestAnimationFrame !== "function") {
        drawPool(to);
        done?.();
        return;
      }
      let start = null;
      const step = (now) => {
        if (gen !== poolGen) return;
        start ??= now;
        const t = Math.min(1, (now - start) / duration);
        const k = ease(t);
        drawPool({ c: mix(from.c, to.c, k), half: Math.max(0, mix(from.half, to.half, k)), depth: Math.max(0, mix(from.depth, to.depth, k)) });
        if (t < 1) requestAnimationFrame(step);
        else done?.();
      };
      requestAnimationFrame(step);
    }
    const domeShape = () => ({ c: along, ...DOME_SHAPE });
    function showPool(box) {
      poolEdge = edge;
      const from = domeShape();
      drawPool(from);
      pool.removeAttribute("data-closing");
      pool.removeAttribute("hidden");
      morphPool(from, poolShapeFor(edge, box, vw(), vh()), 380, easeOutBack, () => {
        const reveal = clipped?.reveal;
        stopClip();
        reveal?.onfinish?.();
      });
    }
    function hidePool() {
      ++poolGen;
      stopClip();
      pool.setAttribute("hidden", "");
      poolShape = null;
    }
    function peek() {
      clearHover();
      if (!edge || peeking) return;
      peeking = true;
      pointerOnButtons = false;
      const from = dot.getBoundingClientRect();
      hideBlob(null);
      peekBox = onPeek(edge, along) || container?.getBoundingClientRect() || null;
      if (peekBox) showPool(peekBox);
      else stopClip();
      flyDot(from, iconDot);
      armIdle();
      debugLog("Buttons came out of the blob");
    }
    function dragButtons(box) {
      if (!peeking || !peekBox) return false;
      clearTimeout(idleTimer);
      idleTimer = null;
      const away = { left: box.left - peekBox.left, right: peekBox.left - box.left, top: box.top - peekBox.top, bottom: peekBox.top - box.top }[edge];
      if (away <= tearDistance()) {
        ++poolGen;
        stopClip();
        dragBox = box;
        drawPool(poolShapeFor(edge, box, vw(), vh()));
        return false;
      }
      undock();
      return true;
    }
    function undock() {
      stopClip();
      dragBox = null;
      peeking = false;
      pointerOnButtons = false;
      edge = null;
      peekBox = null;
      clearTimeout(idleTimer);
      idleTimer = null;
      clearBlobState(pageType);
      pool.setAttribute("data-closing", "");
      if (poolShape) morphPool(poolShape, { c: poolShape.c, half: 0, depth: 0 }, 220, easeIn, hidePool);
      else hidePool();
      onUndock?.();
      debugLog("Buttons dragged out of the blob");
    }
    function releaseButtons() {
      if (!peeking || !peekBox) return;
      const box = { ...peekBox };
      if (dragBox) {
        if (isVertical(edge)) box.top = clamp(dragBox.top, 8, vh() - box.height - 8);
        else box.left = clamp(dragBox.left, 8, vw() - box.width - 8);
      }
      dragBox = null;
      if (box.top !== peekBox.top || box.left !== peekBox.left) {
        peekBox = box;
        along = clampAlong(edge, isVertical(edge) ? box.top + box.height / 2 : box.left + box.width / 2, vw(), vh());
        saveBlobState(pageType, edge, along);
      }
      if (poolShape) morphPool(poolShape, poolShapeFor(edge, peekBox, vw(), vh()), 420, easeOutBack);
      onSnapBack?.(peekBox);
      armIdle();
    }
    function armIdle() {
      clearTimeout(idleTimer);
      idleTimer = peeking && !pointerOnButtons ? setTimeout(endPeek, PEEK_IDLE_MS) : null;
    }
    function endPeek() {
      clearTimeout(idleTimer);
      idleTimer = null;
      if (!peeking) return;
      peeking = false;
      pointerOnButtons = false;
      onPeekEnd?.();
      peekBox = null;
      const ed = edge;
      stopFlight();
      iconDotFrom = null;
      const icon = iconDot();
      const from = icon?.getBoundingClientRect();
      if (from?.width && typeof requestAnimationFrame === "function") flyDot(from, domeDot);
      const gen = ++blobGen;
      closing = true;
      const covered = poolShape && !pool.hasAttribute("hidden") && startClip();
      if (!covered) container.setAttribute("data-edge-docked", ed);
      const back = () => {
        closing = false;
        hidePool();
        if (gen !== blobGen || edge !== ed || peeking) return;
        container.setAttribute("data-edge-docked", ed);
        placeBlob();
        resetParts();
        blob.hidden = false;
      };
      pool.setAttribute("data-closing", "");
      if (poolShape && !pool.hasAttribute("hidden")) morphPool(poolShape, domeShape(), 300, easeIn, back);
      else back();
      debugLog("Buttons went back into the blob");
    }
    let clipped = null;
    function clipToPool(shape) {
      const el5 = clipped?.el;
      const r = el5?.getBoundingClientRect();
      if (!r?.width) return;
      const lo = shape.c - shape.half + POOL_PAD, hi = shape.c + shape.half - POOL_PAD, reach = shape.depth - POOL_PAD;
      let top = 0, right = 0, bottom = 0, left = 0;
      if (isVertical(poolEdge)) {
        top = lo - r.top;
        bottom = r.bottom - hi;
        if (poolEdge === "left") right = r.right - reach;
        else left = vw() - reach - r.left;
      } else {
        left = lo - r.left;
        right = r.right - hi;
        if (poolEdge === "top") bottom = r.bottom - reach;
        else top = vh() - reach - r.top;
      }
      const px = (v) => `${Math.max(0, v).toFixed(1)}px`;
      el5.style.clipPath = `inset(${px(top)} ${px(right)} ${px(bottom)} ${px(left)} round 8px)`;
    }
    function startClip() {
      const el5 = buttons();
      if (!el5 || typeof requestAnimationFrame !== "function") return null;
      clipped = { el: el5, reveal: { onfinish: null } };
      return clipped;
    }
    function stopClip() {
      if (clipped) clipped.el.style.clipPath = "";
      clipped = null;
    }
    function uncoverButtons() {
      const c = startClip();
      if (!c) return null;
      poolEdge = edge;
      clipToPool(domeShape());
      return c.reveal;
    }
    function tearOff(clientX, clientY) {
      const from = dot.getBoundingClientRect();
      pull = null;
      edge = null;
      blob.classList.remove("csl-edge-charging");
      clearBlobState(pageType);
      resetParts();
      hideBlob((full) => [{ transform: full, opacity: 1 }, { transform: full, opacity: 0 }]);
      onTearOff(clientX, clientY);
      flyDot(from, iconDot);
      debugLog("Blob torn off the edge");
    }
    function springBack() {
      for (const el5 of [...Object.values(parts), dot]) {
        const from = el5 === dot ? el5.style.translate : el5.style.transform;
        if (!from) continue;
        if (el5 === dot) {
          el5.style.translate = "";
          animate(el5, [{ translate: from }, { translate: "0 0" }], { duration: 480, easing: "cubic-bezier(.34,1.8,.5,1)" });
        } else {
          el5.style.transform = "";
          animate(el5, [{ transform: from }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.34,1.8,.5,1)" });
        }
      }
    }
    hit.addEventListener("mouseenter", () => {
      if (!edge || peeking || pull || hoverTimer) return;
      blob.classList.add("csl-edge-charging");
      hoverTimer = setTimeout(peek, PEEK_HOVER_MS);
    }, { signal });
    hit.addEventListener("mouseleave", clearHover, { signal });
    document.addEventListener("mouseover", (e) => {
      if (!peeking) return;
      const onButtons = root.contains(e.target) && !blob.contains(e.target) && !wet.contains(e.target);
      if (onButtons === pointerOnButtons) return;
      pointerOnButtons = onButtons;
      armIdle();
    }, { signal });
    document.addEventListener("mousedown", (e) => {
      if (peeking && !root.contains(e.target)) endPeek();
    }, { capture: true, signal });
    hit.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || !edge || peeking) return;
      clearHover();
      pull = { sx: e.clientX, sy: e.clientY, startAlong: along, moved: false };
      e.preventDefault();
      e.stopPropagation();
    }, { signal });
    document.addEventListener("mousemove", (e) => {
      if (!pull || !edge) return;
      const dx = e.clientX - pull.sx, dy = e.clientY - pull.sy;
      if (!pull.moved && Math.hypot(dx, dy) < 4) return;
      if (!pull.moved) onPullStart?.();
      pull.moved = true;
      along = clampAlong(edge, pull.startAlong + (isVertical(edge) ? dy : dx), vw(), vh());
      placeBlob();
      const lx = { left: dx, right: -dx, top: dy, bottom: -dy }[edge];
      if (lx <= 0) {
        const push = Math.min(30, -lx) / 30;
        parts.core.style.transform = `translateX(${-push * 8}px) scale(${1 - push * 0.25}, ${1 + push * 0.18})`;
        parts.base.style.transform = parts.bell.style.transform = `scaleY(${1 + push * 0.3})`;
        parts.d1.style.transform = parts.d2.style.transform = dot.style.translate = "";
        return;
      }
      const tear = tearDistance();
      const k = Math.min(1, lx / tear);
      const L = lx / BLOB_SCALE;
      parts.core.style.transform = `translateX(${L}px) scale(${1 - k * 0.2})`;
      dot.style.translate = `${lx}px 0px`;
      const neck = (t, x0, y0, grow) => `translate(${20 + L * t - x0}px, ${100 - y0}px) scale(${grow - k * k * (grow - 1.1)})`;
      parts.d1.style.transform = neck(0.36, 14, 64, 2.4);
      parts.d2.style.transform = neck(0.7, 14, 136, 2.2);
      parts.base.style.transform = `scaleY(${1 - k * 0.4}) translateX(${L * 0.08}px)`;
      parts.bell.style.transform = `scaleY(${1 - k * 0.3})`;
      if (lx > tear) tearOff(e.clientX, e.clientY);
    }, { signal });
    document.addEventListener("mouseup", () => {
      if (!pull) return;
      const p = pull;
      pull = null;
      if (!edge) return;
      if (!p.moved) {
        if (onClick) onClick(edge, hit.getBoundingClientRect());
        else peek();
        return;
      }
      springBack();
      saveBlobState(pageType, edge, along);
    }, { signal });
    window.addEventListener("resize", () => {
      if (peeking && !dragBox) endPeek();
      if (!edge || peeking) return;
      along = clampAlong(edge, along, vw(), vh());
      placeBlob();
    }, { signal });
    signal?.addEventListener("abort", () => {
      clearEdgeHold();
      clearHover();
      clearTimeout(splatTimer);
      clearTimeout(idleTimer);
      stopFlight();
      ++poolGen;
      ++blobGen;
      stopClip();
      svg.remove();
      wet.remove();
      blob.remove();
      pool.remove();
    });
    return {
      get edge() {
        return edge;
      },
      get peeking() {
        return peeking;
      },
      // the buttons are on their way back into the blob: they cannot be dragged meanwhile
      get closing() {
        return closing;
      },
      dragButtons,
      releaseButtons,
      uncoverButtons,
      // The unpin button next to the buttons out of the blob: they stay where they are, free for good
      unpin() {
        if (!peeking || closing) return false;
        undock();
        return true;
      },
      // Called on every drag move. `raw` is the box of the visible buttons ({ left, top, width, height })
      // where the drag would put it without clamping it to the viewport.
      press(container2, raw, clientX, clientY) {
        if (edge) return false;
        let hitEdge = pressedEdge(raw.left, raw.top, raw.width, raw.height, vw(), vh());
        if (!hitEdge) {
          const held = cursorEdge(clientX, clientY, vw(), vh());
          if (held) hitEdge = { edge: held, over: 0 };
        }
        if (!hitEdge) {
          clearEdgeHold();
          dryWet();
          return false;
        }
        const press = hitEdge.over / PRESS_DISTANCE;
        if (press >= 1) {
          becomeBlob(container2, hitEdge.edge, raw, clientX, clientY);
          return true;
        }
        const atEdge = isCursorAtEdge(hitEdge.edge, clientX, clientY, vw(), vh());
        showWet(hitEdge.edge, atEdge ? Math.max(press, 0.5) : press, raw);
        lastPress = { container: container2, edge: hitEdge.edge, raw, clientX, clientY };
        if (atEdge) {
          if (!edgeHoldTimer) {
            edgeHoldTimer = setTimeout(() => {
              edgeHoldTimer = null;
              if (lastPress) becomeBlob(lastPress.container, lastPress.edge, lastPress.raw, lastPress.clientX, lastPress.clientY);
            }, EDGE_HOLD_MS);
          }
        } else {
          clearEdgeHold();
        }
        return false;
      },
      // The drag ended before the buttons became a blob
      release() {
        clearEdgeHold();
        lastPress = null;
        dryWet();
      },
      // Restores the blob saved on a previous visit: the skirt is there at once and only the dome rises out of
      // the edge with a small overshoot, then the orange dot fades in. Simpler than the splat of a new blob
      // (no drops): the page is still loading.
      dock(ed, a) {
        blobGen++;
        clearTimeout(splatTimer);
        iconDotFrom = null;
        edge = ed;
        along = clampAlong(ed, a, vw(), vh());
        placeBlob();
        resetParts();
        blob.hidden = false;
        riseDome(blobGen);
        animate(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 220, fill: "backwards" });
      }
    };
  }

  // src/floatingContainer.js
  var DRAG_THRESHOLD = 4;
  var resizeAbortController = null;
  var UNPIN_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.75 1.75h6.5M6 1.75v4.5L3.75 9.25h8.5L10 6.25v-4.5" fill="var(--csl-icon-accent, #ff5722)"/><path d="M8 9.25v5"/><path d="M2.25 1.75l11.5 12.5" stroke="var(--csl-unpin-bg, #1f2329)" stroke-width="3.5"/><path d="M2.25 1.75l11.5 12.5"/></svg>';
  var UNPIN_LABEL = "Unpin from the edge \u2014 keep the button here";
  function unpinTooltipPosition(buttons, tip, vw, vh, gap = 8) {
    const right = buttons.left + buttons.width + gap;
    const left = right + tip.width <= vw - gap ? right : Math.max(gap, buttons.left - gap - tip.width);
    const top = Math.max(gap, Math.min(vh - tip.height - gap, buttons.top + (buttons.height - tip.height) / 2));
    return { left, top };
  }
  function createUnpinButton() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "csl-unpin-button";
    btn.setAttribute("aria-label", UNPIN_LABEL);
    btn.innerHTML = UNPIN_ICON;
    btn.style.display = "none";
    return btn;
  }
  function setupFloatingContainer(pageType, buttonWrapper, extensionContainer, { onPeekShown, onBlobClick } = {}) {
    resizeAbortController?.abort();
    resizeAbortController = new AbortController();
    const isShell = pageType === "shell";
    const floatingContainer = document.createElement("div");
    floatingContainer.className = "creatio-satelite-floating";
    floatingContainer.setAttribute("data-page-type", pageType);
    floatingContainer.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 1000;
    display: flex;
    flex-direction: row;
    gap: 8px;
    cursor: move;
    user-select: none;
    width: auto;
    height: auto;
    background: transparent;
    padding: 0;
    min-width: auto;
    max-width: none;
    box-sizing: border-box;
    pointer-events: auto;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;
    floatingContainer.style.setProperty("z-index", "9997", "important");
    let isDragging = false;
    let endDrag = null;
    let suppressClick = false;
    floatingContainer.addEventListener("click", (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.stopPropagation();
      e.preventDefault();
    }, true);
    const visualBox = () => {
      const c = floatingContainer.getBoundingClientRect();
      const b = buttonWrapper.getBoundingClientRect();
      if (!b.width && !b.height) {
        return { left: c.left, top: c.top, width: floatingContainer.offsetWidth || c.width, height: floatingContainer.offsetHeight || c.height, offX: 0, offY: 0 };
      }
      const left = Math.min(c.left, b.left), top = Math.min(c.top, b.top);
      const right = Math.max(c.right, b.right), bottom = Math.max(c.bottom, b.bottom);
      return { left, top, width: right - left, height: bottom - top, offX: left - c.left, offY: top - c.top };
    };
    const buttonsBox = () => {
      const r = buttonWrapper.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    const moveButtonsTo = (left, top) => {
      const b = buttonsBox();
      const c = floatingContainer.getBoundingClientRect();
      showButtonsAt(c.left + left - b.left, c.top + top - b.top);
    };
    const unpinButton = createUnpinButton();
    const unpinTip = document.createElement("div");
    unpinTip.className = "csl-unpin-tooltip";
    unpinTip.setAttribute("role", "tooltip");
    unpinTip.id = "csl-unpin-tooltip";
    unpinTip.textContent = UNPIN_LABEL;
    unpinTip.hidden = true;
    unpinButton.setAttribute("aria-describedby", unpinTip.id);
    let tipTimer = null;
    const hideTip = () => {
      clearTimeout(tipTimer);
      tipTimer = null;
      unpinTip.hidden = true;
    };
    const showTip = () => {
      unpinTip.hidden = false;
      const at = unpinTooltipPosition(buttonWrapper.getBoundingClientRect(), unpinTip.getBoundingClientRect(), viewportWidth(), viewportHeight());
      unpinTip.style.left = at.left + "px";
      unpinTip.style.top = at.top + "px";
    };
    const tipSoon = () => {
      clearTimeout(tipTimer);
      tipTimer = setTimeout(showTip, 300);
    };
    unpinButton.addEventListener("mouseenter", tipSoon);
    unpinButton.addEventListener("focus", tipSoon);
    unpinButton.addEventListener("mouseleave", hideTip);
    unpinButton.addEventListener("blur", hideTip);
    unpinButton.addEventListener("mousedown", hideTip);
    resizeAbortController.signal.addEventListener("abort", () => {
      hideTip();
      unpinTip.remove();
    });
    const showUnpin = (on) => {
      unpinButton.style.display = on ? "" : "none";
      if (!on) hideTip();
    };
    unpinButton.addEventListener("click", (e) => {
      e.stopPropagation();
      const edge = floatingContainer.getAttribute("data-edge-peek");
      const before = buttonWrapper.getBoundingClientRect();
      if (!edgeBlob.unpin()) return;
      floatingContainer.style.cursor = "move";
      const shrunk = before.width - buttonWrapper.getBoundingClientRect().width;
      if (edge === "right" && shrunk > 0) {
        floatingContainer.style.left = parseFloat(floatingContainer.style.left) + shrunk + "px";
      }
      closeMenus();
      saveMenuPosition(parseFloat(floatingContainer.style.left), parseFloat(floatingContainer.style.top), pageType);
      debugLog("Buttons unpinned from the blob");
    });
    const closeMenus = () => {
      document.querySelectorAll(".scripts-menu-container").forEach(hideMenuContainer);
    };
    let peekDrag = false;
    const beginDrag = (clientX, clientY, { moved = false } = {}) => {
      peekDrag = edgeBlob.peeking;
      const startX = clientX, startY = clientY;
      floatingContainer.getAnimations?.().forEach((a) => a.cancel());
      const rect = floatingContainer.getBoundingClientRect();
      const initialX = rect.left, initialY = rect.top;
      const box = visualBox();
      isDragging = moved;
      floatingContainer.style.cursor = "grabbing";
      const onMouseMove = (e) => {
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (!isDragging) {
          if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
          isDragging = true;
          closeMenus();
        }
        const rawX = initialX + dx, rawY = initialY + dy;
        const newX = Math.max(-box.offX, Math.min(window.innerWidth - box.width - box.offX, rawX));
        const newY = Math.max(-box.offY, Math.min(window.innerHeight - box.height - box.offY, rawY));
        floatingContainer.style.left = newX + "px";
        floatingContainer.style.top = newY + "px";
        floatingContainer.style.right = "auto";
        if (peekDrag) {
          const b = buttonsBox();
          edgeBlob.dragButtons(b.width ? b : { left: newX + box.offX, top: newY + box.offY, width: box.width, height: box.height });
          return;
        }
        edgeBlob.press(floatingContainer, { left: rawX + box.offX, top: rawY + box.offY, width: box.width, height: box.height }, e.clientX, e.clientY);
      };
      const stop = () => {
        floatingContainer.style.cursor = "move";
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
        endDrag = null;
      };
      const onMouseUp = () => {
        const wasDragging = isDragging;
        isDragging = false;
        stop();
        edgeBlob.release();
        if (!wasDragging) return;
        suppressClick = true;
        setTimeout(() => {
          suppressClick = false;
        }, 0);
        if (peekDrag) {
          peekDrag = false;
          edgeBlob.releaseButtons();
          return;
        }
        floatingContainer.setAttribute("data-user-positioned", "true");
        saveMenuPosition(parseFloat(floatingContainer.style.left), parseFloat(floatingContainer.style.top), pageType);
        debugLog(`${isShell ? "Shell" : "Configuration"} container manually positioned`);
      };
      endDrag = () => {
        isDragging = false;
        stop();
        suppressClick = true;
        document.addEventListener("mouseup", () => setTimeout(() => {
          suppressClick = false;
        }, 0), { once: true });
      };
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    };
    floatingContainer.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      if (edgeBlob.closing) return;
      if (e.target === floatingContainer || e.target.closest(".creatio-satelite")) {
        beginDrag(e.clientX, e.clientY);
        e.preventDefault();
      }
    });
    const showButtonsAt = (x, y) => {
      floatingContainer.removeAttribute("data-edge-docked");
      floatingContainer.style.left = x + "px";
      floatingContainer.style.top = y + "px";
      floatingContainer.style.right = "auto";
      floatingContainer.style.opacity = "1";
      floatingContainer.setAttribute("data-user-positioned", "true");
    };
    const popIn = (origin, from) => {
      if (typeof floatingContainer.animate !== "function") return null;
      floatingContainer.style.transformOrigin = origin;
      return floatingContainer.animate(
        [{ transform: from, opacity: 0.4, borderRadius: "40px" }, { transform: "scale(1)", opacity: 1, borderRadius: "8px" }],
        { duration: 380, easing: "cubic-bezier(.34,1.56,.64,1)" }
      );
    };
    let buttonHeight = 0;
    const tearDistance = () => {
      const h = buttonWrapper.querySelector("button")?.getBoundingClientRect().height;
      if (h) buttonHeight = h;
      return buttonHeight || TEAR_DISTANCE;
    };
    const edgeBlob = createEdgeBlob({
      root: extensionContainer,
      container: floatingContainer,
      buttons: () => buttonWrapper,
      pageType,
      signal: resizeAbortController.signal,
      tearDistance,
      onClick: onBlobClick,
      // the menu opened from the blob stays where the blob was: closed once the blob moves
      onPullStart: closeMenus,
      onBlob: () => {
        tearDistance();
        endDrag?.();
        closeMenus();
        floatingContainer.setAttribute("data-user-positioned", "true");
      },
      onPeek: (edge, along) => {
        floatingContainer.removeAttribute("data-edge-docked");
        floatingContainer.setAttribute("data-edge-peek", edge);
        showUnpin(true);
        let peekBox;
        const b = buttonsBox();
        if (b.width) {
          const at = buttonsPositionFor(edge, along, b.width, b.height, viewportWidth(), viewportHeight());
          moveButtonsTo(at.x, at.y);
          peekBox = buttonsBox();
        } else {
          const box = visualBox();
          const pos = buttonsPositionFor(edge, along, box.width, box.height, viewportWidth(), viewportHeight());
          showButtonsAt(pos.x - box.offX, pos.y - box.offY);
          peekBox = { left: pos.x, top: pos.y, width: box.width, height: box.height };
        }
        tearDistance();
        const shown = () => {
          if (floatingContainer.hasAttribute("data-edge-peek")) onPeekShown?.();
        };
        const reveal = edgeBlob.uncoverButtons();
        if (reveal) reveal.onfinish = shown;
        else shown();
        return peekBox;
      },
      onPeekEnd: () => {
        closeMenus();
        hideTip();
        floatingContainer.removeAttribute("data-edge-peek");
      },
      onUndock: () => {
        peekDrag = false;
        showUnpin(false);
        floatingContainer.removeAttribute("data-edge-peek");
        floatingContainer.style.cursor = "grabbing";
      },
      onSnapBack: (box) => {
        floatingContainer.getAnimations?.().forEach((a) => a.cancel());
        const from = buttonWrapper.getBoundingClientRect().width ? buttonsBox() : visualBox();
        const dx = from.left - box.left, dy = from.top - box.top;
        const c = floatingContainer.getBoundingClientRect();
        showButtonsAt(c.left - dx, c.top - dy);
        floatingContainer.animate?.([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)" });
      },
      onTearOff: (clientX, clientY) => {
        floatingContainer.removeAttribute("data-edge-docked");
        showUnpin(false);
        const box = visualBox();
        const x = Math.max(0, Math.min(window.innerWidth - box.width, clientX - box.width / 2)) - box.offX;
        const y = Math.max(0, Math.min(window.innerHeight - box.height, clientY - box.height / 2)) - box.offY;
        showButtonsAt(x, y);
        beginDrag(clientX, clientY, { moved: true });
        popIn("center", "scale(.3)");
      }
    });
    loadBlobState(pageType, (saved) => {
      if (!saved) return;
      floatingContainer.setAttribute("data-user-positioned", "true");
      floatingContainer.setAttribute("data-edge-docked", saved.edge);
      floatingContainer.style.opacity = "1";
      edgeBlob.dock(saved.edge, saved.along);
      debugLog(`Restored the blob on the ${saved.edge} edge`);
    });
    buttonWrapper.appendChild(unpinButton);
    floatingContainer.appendChild(buttonWrapper);
    extensionContainer.appendChild(floatingContainer);
    extensionContainer.appendChild(unpinTip);
    buttonWrapper.classList.add(isShell ? "creatio-satelite-shell" : "creatio-satelite-configuration");
    buttonWrapper.style.flexDirection = "row";
    loadMenuPosition(pageType, (savedX, savedY) => {
      if (savedX !== null && savedY !== null) {
        if (applySavedPosition(floatingContainer, savedX, savedY)) {
          setTimeout(() => {
            floatingContainer.style.opacity = "1";
          }, 50);
          debugLog(`${isShell ? "Shell" : "Configuration"} container positioned from saved coordinates`);
          return;
        }
      }
      let positionAttempted = false;
      const attemptPositioning = () => {
        if (positionAttempted) return;
        positionAttempted = true;
        positionFloatingContainerRelativeToSearch(floatingContainer);
        setTimeout(() => {
          floatingContainer.style.opacity = "1";
        }, 50);
      };
      loadAutoPosition(pageType, (pos) => {
        if (!pos || floatingContainer.hasAttribute("data-user-positioned")) return;
        applyAutoPosition(floatingContainer, pos);
        floatingContainer.style.opacity = "1";
      });
      setTimeout(attemptPositioning, isShell ? 100 : 200);
      if (isShell) {
        setTimeout(() => {
          if (!positionAttempted) floatingContainer.style.opacity = "1";
        }, 1e3);
        [300, 800, 1500, 2500].forEach(
          (ms) => setTimeout(() => positionFloatingContainerRelativeToSearch(floatingContainer), ms)
        );
      }
    });
    window.addEventListener("resize", () => {
      if (!isDragging && !floatingContainer.hasAttribute("data-user-positioned")) {
        positionFloatingContainerRelativeToSearch(floatingContainer);
      }
    }, { signal: resizeAbortController.signal });
    let positionCheckCount = 0;
    const maxPositionChecks = isShell ? 40 : 20;
    const positionCheckInterval = setInterval(() => {
      if (floatingContainer.hasAttribute("data-user-positioned")) {
        clearInterval(positionCheckInterval);
        return;
      }
      positionCheckCount++;
      const positioned = positionFloatingContainerRelativeToSearch(floatingContainer);
      if (positioned || positionCheckCount >= maxPositionChecks) {
        clearInterval(positionCheckInterval);
      }
    }, isShell ? 100 : 150);
    if (isShell) {
      const observer = new MutationObserver(() => {
        if (floatingContainer.hasAttribute("data-user-positioned")) {
          observer.disconnect();
          return;
        }
        const searchElement = document.querySelector("crt-global-search");
        if (searchElement && !floatingContainer.hasAttribute("data-positioned")) {
          if (positionFloatingContainerRelativeToSearch(floatingContainer)) {
            floatingContainer.setAttribute("data-positioned", "true");
            observer.disconnect();
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => observer.disconnect(), 1e4);
    }
    debugLog(`${isShell ? "Shell" : "Configuration"} floating container created`);
    return floatingContainer;
  }

  // src/news/newsCore.js
  var FEED_HOSTS = ["advance-technologies-foundation.github.io"];
  var MEDIA_HOSTS = [...FEED_HOSTS, "i.ytimg.com"];
  var CTA_HOSTS = [
    "github.com",
    "advance-technologies-foundation.github.io",
    "academy.creatio.com",
    "community.creatio.com",
    "www.youtube.com",
    "youtu.be"
  ];
  var ALL_AUDIENCES = ["admin", "developer", "other"];
  var TYPES = ["release", "tip", "event", "breaking"];
  var MAX_VISIBLE = 5;
  var TITLE_MAX = 60;
  var BODY_MAX = 140;
  var DOT_DECAY_DAYS = 7;
  var DOT_DECAY_LOADS = 10;
  var PEEK_GAP_MS = 24 * 60 * 60 * 1e3;
  var ONBOARDING_KEEP = 3;
  var ONBOARDING_WINDOW_DAYS = 30;
  var HOUR = 60 * 60 * 1e3;
  var VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  function httpsUrlOnHosts(value, hosts) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && hosts.includes(url.hostname) ? url.href : null;
    } catch {
      return null;
    }
  }
  var isText = (v) => typeof v === "string" && v.trim().length > 0;
  var isDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v));
  var clip = (s, max) => s.length > max ? `${s.slice(0, max - 1).trimEnd()}\u2026` : s;
  function cleanMedia(media) {
    if (!media || typeof media !== "object") return void 0;
    if (media.type === "image") {
      const url = httpsUrlOnHosts(media.url, MEDIA_HOSTS);
      return url && isText(media.alt) ? { type: "image", url, alt: media.alt } : void 0;
    }
    if (media.type === "youtube" && VIDEO_ID.test(media.videoId || "") && isText(media.title)) {
      const out = { type: "youtube", videoId: media.videoId, title: media.title, player: media.player === "link" ? "link" : "embed" };
      const poster = media.poster && httpsUrlOnHosts(media.poster, MEDIA_HOSTS);
      if (poster) out.poster = poster;
      if (Number.isInteger(media.start) && media.start > 0) out.start = media.start;
      return out;
    }
    return void 0;
  }
  function cleanTrending(trending) {
    if (!trending || typeof trending !== "object") return void 0;
    const out = {};
    if (Number.isInteger(trending.hours) && trending.hours >= 1 && trending.hours <= 720) out.hours = trending.hours;
    if (isDate(trending.until)) out.until = trending.until;
    return Object.keys(out).length ? out : void 0;
  }
  function validateFeed(feed) {
    const result = { items: [], refreshHours: void 0, movedTo: void 0 };
    if (!feed || feed.schemaVersion !== 1 || !Array.isArray(feed.items)) return result;
    if (Number.isInteger(feed.refreshHours) && feed.refreshHours >= 1 && feed.refreshHours <= 24) {
      result.refreshHours = feed.refreshHours;
    }
    result.movedTo = httpsUrlOnHosts(feed.movedTo, FEED_HOSTS) || void 0;
    for (const raw of feed.items) {
      if (!raw || !isText(raw.id) || !TYPES.includes(raw.type) || !isText(raw.title)) continue;
      if (!isDate(raw.publishedAt) || !isDate(raw.expiresAt)) continue;
      const item = {
        id: raw.id,
        type: raw.type,
        priority: raw.priority === "critical" ? "critical" : "normal",
        title: clip(raw.title.trim(), TITLE_MAX),
        publishedAt: raw.publishedAt,
        expiresAt: raw.expiresAt,
        audiences: Array.isArray(raw.audiences) && raw.audiences.length ? raw.audiences.filter((a) => ALL_AUDIENCES.includes(a)) : [...ALL_AUDIENCES],
        surfaces: Array.isArray(raw.surfaces) && raw.surfaces.length ? raw.surfaces : ["login", "shell"]
      };
      if (isText(raw.body)) item.body = clip(raw.body.trim(), BODY_MAX);
      if (raw.cta && isText(raw.cta.label)) {
        const url = httpsUrlOnHosts(raw.cta.url, CTA_HOSTS);
        if (url) item.cta = { label: raw.cta.label, url };
      }
      const trending = item.priority === "critical" ? void 0 : cleanTrending(raw.trending);
      if (trending) item.trending = trending;
      const media = cleanMedia(raw.media);
      if (media) item.media = media;
      if (typeof raw.minVersion === "string") item.minVersion = raw.minVersion;
      if (!item.audiences.length) continue;
      result.items.push(item);
    }
    return result;
  }
  function compareVersions(a, b) {
    const pa = String(a).split(".").map(Number);
    const pb = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d) return Math.sign(d);
    }
    return 0;
  }
  function isUnreadSignal(item, { now, read = {}, firstShown = {} }) {
    if (read[item.id]) return false;
    if (!item.trending) return true;
    const ends = [];
    if (item.trending.until) ends.push(Date.parse(item.trending.until));
    if (item.trending.hours) ends.push((firstShown[item.id] ?? now) + item.trending.hours * HOUR);
    return now < Math.min(...ends);
  }
  function onboardingSkip(items, { now }) {
    const windowStart = now - ONBOARDING_WINDOW_DAYS * 24 * HOUR;
    const live = items.filter((i) => Date.parse(i.publishedAt) <= now && now < Date.parse(i.expiresAt)).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
    const keep = new Set(live.filter((i) => i.priority !== "critical" && Date.parse(i.publishedAt) >= windowStart).slice(0, ONBOARDING_KEEP).map((i) => i.id));
    return live.filter((i) => i.priority !== "critical" && !keep.has(i.id)).map((i) => i.id);
  }
  function selectVisible(items, { now, surface, audiences = ALL_AUDIENCES, extensionVersion: extensionVersion2, read = {}, firstShown = {}, skipped = {} }) {
    const chosen = new Set(audiences.length ? audiences : ALL_AUDIENCES);
    const visible = items.filter((item) => !skipped[item.id] && Date.parse(item.publishedAt) <= now && now < Date.parse(item.expiresAt) && item.surfaces.includes(surface) && (!item.minVersion || !extensionVersion2 || compareVersions(extensionVersion2, item.minVersion) >= 0) && (item.priority === "critical" || item.audiences.some((a) => chosen.has(a))));
    const trendingNow = (item) => Boolean(item.trending) && isUnreadSignal(item, { now, read: {}, firstShown });
    return visible.sort((a, b) => (b.priority === "critical") - (a.priority === "critical") || trendingNow(b) - trendingNow(a) || Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, MAX_VISIBLE);
  }
  function unreadItems(visible, state2) {
    return visible.filter((item) => isUnreadSignal(item, state2));
  }
  function isTrendingNow(item, { now, firstShown = {} }) {
    return Boolean(item.trending) && isUnreadSignal(item, { now, read: {}, firstShown });
  }
  function shouldShowDot(unread, { now, noticed = {} }) {
    return unread.some((item) => {
      const n = noticed[item.id];
      if (n?.noticedAt) return false;
      if (item.trending || !n) return true;
      return now - n.firstDotAt < DOT_DECAY_DAYS * 24 * HOUR && (n.shellLoads || 0) < DOT_DECAY_LOADS;
    });
  }
  function pickPeek(unread, { now, autoOpened = {}, lastPeekAt = 0, pageType }) {
    if (pageType !== "shell") return null;
    if (now - lastPeekAt < PEEK_GAP_MS) return null;
    return unread.find((item) => item.priority === "critical" && !autoOpened[item.id]) || null;
  }
  function pickAutoExpand(unread, { autoOpened = {} }) {
    return unread.find((item) => item.priority === "critical" && !autoOpened[item.id]) || null;
  }
  function youtubeEmbedUrl(media, origin) {
    const params = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", enablejsapi: "1" });
    if (origin) params.set("origin", origin);
    if (media.start) params.set("start", String(media.start));
    return `https://www.youtube-nocookie.com/embed/${media.videoId}?${params}`;
  }
  function youtubeWatchUrl(media) {
    return `https://www.youtube.com/watch?v=${media.videoId}${media.start ? `&t=${media.start}s` : ""}`;
  }
  function youtubePosterUrl(media) {
    return media.poster || `https://i.ytimg.com/vi/${media.videoId}/hqdefault.jpg`;
  }

  // src/news/newsStore.js
  var SYNC_DEFAULTS = {
    newsEnabled: true,
    // on by default; only an explicit false (Options switch) turns news off
    newsAudiences: ["admin", "developer", "other"],
    newsRead: {},
    newsFirstShown: {},
    newsAutoOpened: {},
    newsSkipped: {},
    // items hidden at the first run (backlog of a new user)
    newsOnboardedAt: 0
    // when this browser profile first received the feed
  };
  var LOCAL_DEFAULTS = { newsNoticed: {} };
  var NEWS_KEYS = [...Object.keys(SYNC_DEFAULTS), ...Object.keys(LOCAL_DEFAULTS)];
  function alive() {
    try {
      return Boolean(chrome?.runtime?.id ?? chrome?.storage);
    } catch {
      return false;
    }
  }
  function syncGet(defaults) {
    return new Promise((resolve) => {
      try {
        chrome.storage.sync.get(defaults, (data) => resolve(data || { ...defaults }));
      } catch {
        resolve({ ...defaults });
      }
    });
  }
  function localGet(defaults) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get(defaults, (data) => resolve({ ...defaults, ...data || {} }));
      } catch {
        resolve({ ...defaults });
      }
    });
  }
  function set(area, data) {
    return new Promise((resolve) => {
      try {
        chrome.storage[area].set(data, () => resolve());
      } catch {
        resolve();
      }
    });
  }
  async function loadState() {
    const [sync, local] = await Promise.all([syncGet(SYNC_DEFAULTS), localGet(LOCAL_DEFAULTS)]);
    return {
      enabled: sync.newsEnabled !== false,
      audiences: Array.isArray(sync.newsAudiences) && sync.newsAudiences.length ? sync.newsAudiences : SYNC_DEFAULTS.newsAudiences,
      read: sync.newsRead || {},
      firstShown: sync.newsFirstShown || {},
      autoOpened: sync.newsAutoOpened || {},
      lastPeekAt: sync.newsAutoOpened?.lastPeekAt || 0,
      noticed: local.newsNoticed || {},
      skipped: sync.newsSkipped || {},
      onboardedAt: sync.newsOnboardedAt || 0
    };
  }
  async function completeOnboarding(skipIds, now = Date.now()) {
    const skipped = Object.fromEntries(skipIds.map((id) => [id, now]));
    await set("sync", { newsSkipped: skipped, newsOnboardedAt: now });
    return skipped;
  }
  async function updateSync(key, change) {
    const data = await syncGet({ [key]: SYNC_DEFAULTS[key] });
    const next = change({ ...data[key] });
    if (next) await set("sync", { [key]: next });
  }
  async function updateLocal(key, change) {
    const data = await localGet({ [key]: LOCAL_DEFAULTS[key] });
    const next = change({ ...data[key] });
    if (next) await set("local", { [key]: next });
  }
  function markRead(ids, now = Date.now()) {
    if (!ids.length) return Promise.resolve();
    return updateSync("newsRead", (map) => {
      let changed = false;
      for (const id of ids) if (!map[id]) {
        map[id] = now;
        changed = true;
      }
      return changed ? map : null;
    });
  }
  function recordFirstShown(ids, now = Date.now()) {
    if (!ids.length) return Promise.resolve();
    return updateSync("newsFirstShown", (map) => {
      let changed = false;
      for (const id of ids) if (!map[id]) {
        map[id] = now;
        changed = true;
      }
      return changed ? map : null;
    });
  }
  function markAutoOpened(id, { peek = false, now = Date.now() } = {}) {
    return updateSync("newsAutoOpened", (map) => {
      map[id] = true;
      if (peek) map.lastPeekAt = now;
      return map;
    });
  }
  function recordDotShown(ids, now = Date.now()) {
    if (!ids.length) return Promise.resolve();
    return updateLocal("newsNoticed", (map) => {
      for (const id of ids) {
        const entry = map[id] || { firstDotAt: now, shellLoads: 0 };
        entry.shellLoads = (entry.shellLoads || 0) + 1;
        map[id] = entry;
      }
      return map;
    });
  }
  function markNoticed(ids, now = Date.now()) {
    if (!ids.length) return Promise.resolve();
    return updateLocal("newsNoticed", (map) => {
      for (const id of ids) map[id] = { ...map[id] || { firstDotAt: now, shellLoads: 0 }, noticedAt: now };
      return map;
    });
  }
  async function pruneTo(ids) {
    const keep = new Set(ids);
    const prune = (map) => {
      let changed = false;
      for (const id of Object.keys(map)) {
        if (id !== "lastPeekAt" && !keep.has(id)) {
          delete map[id];
          changed = true;
        }
      }
      return changed ? map : null;
    };
    await updateSync("newsRead", prune);
    await updateSync("newsFirstShown", prune);
    await updateSync("newsAutoOpened", prune);
    await updateSync("newsSkipped", prune);
    await updateLocal("newsNoticed", prune);
  }
  function onNewsStorageChange(callback) {
    try {
      chrome.storage.onChanged?.addListener((changes) => {
        if (Object.keys(changes).some((k) => NEWS_KEYS.includes(k))) callback();
      });
    } catch {
    }
  }
  function send(message) {
    return new Promise((resolve) => {
      if (!alive()) {
        resolve(null);
        return;
      }
      try {
        chrome.runtime.sendMessage(message, (response) => {
          try {
            void chrome.runtime.lastError;
          } catch {
          }
          resolve(response ?? null);
        });
      } catch {
        resolve(null);
      }
    });
  }
  async function requestFeed() {
    const response = await send({ action: "getNews" });
    if (!response?.ok || typeof response.raw !== "string") return null;
    try {
      return JSON.parse(response.raw);
    } catch {
      return null;
    }
  }
  async function requestMedia(url) {
    const response = await send({ action: "getNewsMedia", url });
    return response?.ok ? response.dataUrl : null;
  }
  function openOptions() {
    return send({ action: "openOptionsPage" });
  }

  // src/news/newsModel.js
  function extensionVersion() {
    try {
      return chrome.runtime.getManifest?.().version;
    } catch {
      return void 0;
    }
  }
  var pruned = false;
  async function loadSurface(surface, { now = Date.now() } = {}) {
    const state2 = await loadState();
    if (!state2.enabled) return null;
    const raw = await requestFeed();
    if (!raw) return null;
    const { items } = validateFeed(raw);
    if (!state2.onboardedAt) {
      state2.skipped = await completeOnboarding(onboardingSkip(items, { now }), now);
    }
    if (!pruned && items.length) {
      pruned = true;
      pruneTo(items.map((i) => i.id));
    }
    const visible = selectVisible(items, {
      now,
      surface,
      audiences: state2.audiences,
      extensionVersion: extensionVersion(),
      read: state2.read,
      firstShown: state2.firstShown,
      skipped: state2.skipped
    });
    if (!visible.length) return null;
    const ctx = { now, read: state2.read, firstShown: state2.firstShown };
    return { visible, unread: unreadItems(visible, ctx), ctx, state: state2 };
  }

  // src/news/videoDialog.js
  var EMBED_ORIGIN = "https://www.youtube-nocookie.com";
  var open = null;
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function showFallback(screen, media) {
    screen.textContent = "";
    screen.classList.add("csl-news-video__screen--fallback");
    const msg = el("div", "csl-news-video__fallback");
    const link = el("a", "csl-news-video__watch", "Watch on YouTube \u2197");
    link.href = youtubeWatchUrl(media);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    msg.append(el("span", "", "This video can't play on this page."), link);
    screen.appendChild(msg);
  }
  function closeVideoDialog() {
    if (!open) return;
    const { backdrop, returnFocus, cleanup } = open;
    open = null;
    cleanup();
    backdrop.remove();
    returnFocus?.focus?.();
  }
  function openVideoDialog(media, { returnFocus } = {}) {
    closeVideoDialog();
    const backdrop = el("div", "csl-news-video");
    const dialog = el("div", "csl-news-video__dialog");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", media.title);
    const head = el("div", "csl-news-video__head");
    const close = el("button", "csl-news-video__close", "\xD7");
    close.type = "button";
    close.setAttribute("aria-label", "Close video");
    head.append(el("strong", "", media.title), close);
    const screen = el("div", "csl-news-video__screen");
    const iframe = document.createElement("iframe");
    const embedUrl = youtubeEmbedUrl(media, window.location.origin);
    iframe.src = embedUrl;
    iframe.title = media.title;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    screen.appendChild(iframe);
    const foot = el("div", "csl-news-video__foot");
    const watch = el("a", "csl-news-video__link", "Watch on YouTube \u2197");
    watch.href = youtubeWatchUrl(media);
    watch.target = "_blank";
    watch.rel = "noopener noreferrer";
    foot.appendChild(watch);
    dialog.append(head, screen, foot);
    backdrop.appendChild(dialog);
    const onViolation = (event) => {
      if (String(event.blockedURI || "").startsWith(EMBED_ORIGIN)) showFallback(screen, media);
    };
    const onMessage = (event) => {
      if (event.origin !== EMBED_ORIGIN || event.source !== iframe.contentWindow) return;
      let data;
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      if (data?.event === "onError") showFallback(screen, media);
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeVideoDialog();
        return;
      }
      if (event.key === "Tab") {
        const focusable = [...dialog.querySelectorAll("button, a[href], iframe")];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    iframe.addEventListener("load", () => {
      try {
        iframe.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), EMBED_ORIGIN);
      } catch {
      }
    });
    document.addEventListener("securitypolicyviolation", onViolation);
    window.addEventListener("message", onMessage);
    document.addEventListener("keydown", onKey, true);
    close.addEventListener("click", closeVideoDialog);
    backdrop.addEventListener("click", (event) => {
      event.stopPropagation();
      if (event.target === backdrop) closeVideoDialog();
    });
    open = {
      backdrop,
      returnFocus,
      cleanup: () => {
        document.removeEventListener("securitypolicyviolation", onViolation);
        window.removeEventListener("message", onMessage);
        document.removeEventListener("keydown", onKey, true);
      }
    };
    document.documentElement.appendChild(backdrop);
    close.focus();
    return backdrop;
  }

  // src/analytics.js
  function track(name, params = {}) {
    try {
      if (!(chrome?.runtime?.id ?? chrome?.storage)) return;
      chrome.runtime.sendMessage({ action: "trackEvent", name, params }, () => {
        try {
          void chrome.runtime.lastError;
        } catch {
        }
      });
    } catch {
    }
  }

  // src/news/newsCards.js
  var TAGS = { release: "Release", tip: "Tip", event: "Event", breaking: "Breaking" };
  var TRENDING_ICON = '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1.5 8.5l3-3 2 2 4-4M7.5 3.5h3v3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  }
  function el2(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function externalLink(className, href, text) {
    const a = el2("a", className, text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  function loadImage(img, url, container) {
    requestMedia(url).then((dataUrl) => {
      if (dataUrl) img.src = dataUrl;
      else container.remove();
    });
  }
  function renderMedia(item, { onVideoStart }) {
    const media = item.media;
    if (media.type === "image") {
      const box = el2("div", "csl-news-media csl-news-media--image");
      const img2 = el2("img");
      img2.alt = media.alt;
      img2.decoding = "async";
      box.appendChild(img2);
      loadImage(img2, media.url, box);
      return box;
    }
    const embed = media.player !== "link";
    const poster = embed ? el2("button", "csl-news-media csl-news-media--video") : externalLink("csl-news-media csl-news-media--video", youtubeWatchUrl(media));
    if (embed) poster.type = "button";
    poster.setAttribute("aria-label", `${embed ? "Play video" : "Watch on YouTube"}: ${media.title}`);
    const img = el2("img");
    img.alt = "";
    poster.append(img, el2("span", "csl-news-media__play"), el2("span", "csl-news-media__label", "YouTube"));
    loadImage(img, youtubePosterUrl(media), img);
    if (embed) {
      poster.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openVideoDialog(media, { returnFocus: poster });
        onVideoStart?.(item);
      });
    }
    return poster;
  }
  function renderCards(list, items, state2, { onVideoStart } = {}) {
    list.textContent = "";
    for (const item of items) {
      const unread = isUnreadSignal(item, state2);
      const card = el2("li", `csl-news-card${unread ? " csl-news-card--unread" : ""}${item.priority === "critical" ? " csl-news-card--critical" : ""}`);
      card.dataset.newsId = item.id;
      const dot = el2("span", "csl-news-card__dot");
      dot.setAttribute("aria-hidden", "true");
      const body = el2("div", "csl-news-card__body");
      const meta = el2("div", "csl-news-card__meta");
      meta.append(el2("span", `csl-news-tag csl-news-tag--${item.type}`, TAGS[item.type]), el2("span", "", formatDate(item.publishedAt)));
      if (isTrendingNow(item, state2)) {
        const trend = el2("span", "csl-news-trend");
        trend.innerHTML = TRENDING_ICON;
        trend.appendChild(document.createTextNode("Trending"));
        meta.appendChild(trend);
      }
      if (unread) meta.appendChild(el2("span", "csl-news-sr", "Unread"));
      body.append(meta, el2("h4", "csl-news-card__title", item.title));
      if (item.media) body.appendChild(renderMedia(item, { onVideoStart }));
      if (item.body) body.appendChild(el2("p", "csl-news-card__text", item.body));
      if (item.cta) body.appendChild(externalLink("csl-news-card__cta", item.cta.url, `${item.cta.label} \u2192`));
      card.append(dot, body);
      list.appendChild(card);
    }
  }
  function trackPanelClicks(panel, surface) {
    panel.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const newsId = target.closest(".csl-news-card")?.dataset.newsId;
      if (target.closest(".csl-news-card__cta")) track("news_cta_click", { surface, news_id: newsId });
      else if (target.closest(".csl-news-media--video")) track("news_video_play", { surface, news_id: newsId });
      else {
        const action = target.closest("[data-track]")?.dataset.track;
        if (action) track(action, { surface });
      }
    }, true);
  }
  function newsIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h13v14H6a2 2 0 0 1-2-2V5z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5"/><path d="M8 13h5"/><path d="M8 16h3"/></svg>';
  }
  var ARCHIVE_URL = "https://advance-technologies-foundation.github.io/clio-news-feed/";

  // src/news/shellIndicator.js
  var RERENDER_MS = 10 * 60 * 1e3;
  var PEEK_MS = 1e4;
  var PEEK_AFTER_HOVER_MS = 3e3;
  var NEWS_MAX_SHARE = 0.8;
  var NEWS_MIN_LIST = 120;
  var NEWS_EDGE = 16;
  var ui = {
    menuButton: null,
    menuContainer: null,
    buttonWrapper: null,
    pageType: "shell",
    onLayoutChange: null,
    dot: null,
    column: null,
    pill: null,
    list: null,
    peek: null,
    model: null,
    columnShown: false,
    loadCounted: false,
    peekChecked: false,
    subscribed: false,
    observer: null,
    peekTimer: null
  };
  function el3(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function buildColumn() {
    const column = el3("div", "csl-news csl-news--dark csl-news-column");
    column.setAttribute("role", "region");
    column.setAttribute("aria-label", "Developer news");
    column.hidden = true;
    const head = el3("div", "csl-news-panel__head");
    const title = el3("strong", "", "Dev tools news");
    const pill = el3("span", "csl-news-pill");
    title.appendChild(pill);
    const markAll = el3("button", "csl-news-linkbtn csl-news-markread", "Mark as read");
    markAll.type = "button";
    markAll.dataset.track = "news_mark_all_read";
    head.append(title, markAll);
    const list = el3("ul", "csl-news-list");
    const foot = el3("div", "csl-news-panel__foot");
    const topics = el3("button", "csl-news-linkbtn", "Choose topics");
    topics.type = "button";
    topics.dataset.track = "news_topics_open";
    foot.append(topics);
    column.append(head, list, foot);
    trackPanelClicks(column, "shell");
    column.addEventListener("click", (event) => event.stopPropagation());
    markAll.addEventListener("click", () => {
      if (ui.model) markRead(ui.model.visible.map((i) => i.id)).then(render);
    });
    topics.addEventListener("click", () => openOptions());
    return { column, pill, list };
  }
  function newsListMaxHeight({ viewportHeight: viewportHeight2, columnTop, chromeHeight }) {
    const columnMax = Math.min(viewportHeight2 * NEWS_MAX_SHARE, viewportHeight2 - Math.max(0, columnTop) - NEWS_EDGE);
    return Math.max(NEWS_MIN_LIST, Math.floor(columnMax - chromeHeight));
  }
  function fitColumnHeight() {
    if (!ui.column || ui.column.hidden || !ui.list) return;
    const chromeHeight = ui.column.offsetHeight - ui.list.offsetHeight;
    ui.list.style.maxHeight = `${newsListMaxHeight({
      viewportHeight: window.innerHeight,
      columnTop: ui.column.getBoundingClientRect().top,
      chromeHeight
    })}px`;
  }
  function onWindowResize() {
    if (ui.columnShown) fitColumnHeight();
  }
  function hidePeek() {
    clearTimeout(ui.peekTimer);
    ui.peek?.remove();
    ui.peek = null;
  }
  function showPeek(item) {
    hidePeek();
    const host = document.querySelector(".creatio-satelite-extension-container");
    if (!host || !ui.buttonWrapper) return;
    const peek = el3("div", "csl-news csl-news--dark csl-news-peek");
    peek.setAttribute("role", "status");
    peek.setAttribute("aria-live", "polite");
    const meta = el3("div", "csl-news-card__meta");
    meta.appendChild(el3("span", "csl-news-tag csl-news-tag--breaking", "Breaking"));
    const actions = el3("div", "csl-news-peek__actions");
    const read = el3("button", "csl-news-peek__read", "Read");
    read.type = "button";
    const dismiss = el3("button", "csl-news-linkbtn", "Dismiss");
    dismiss.type = "button";
    actions.append(read, dismiss);
    peek.append(meta, el3("h4", "csl-news-card__title", item.title));
    if (item.body) peek.appendChild(el3("p", "csl-news-card__text", item.body));
    peek.appendChild(actions);
    const rect = ui.buttonWrapper.getBoundingClientRect();
    peek.style.top = `${rect.bottom + 8}px`;
    peek.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 316))}px`;
    host.appendChild(peek);
    ui.peek = peek;
    const arm = (ms) => {
      clearTimeout(ui.peekTimer);
      ui.peekTimer = setTimeout(hidePeek, ms);
    };
    arm(PEEK_MS);
    peek.addEventListener("mouseenter", () => clearTimeout(ui.peekTimer));
    peek.addEventListener("mouseleave", () => arm(PEEK_AFTER_HOVER_MS));
    dismiss.addEventListener("click", (event) => {
      event.stopPropagation();
      hidePeek();
    });
    read.addEventListener("click", (event) => {
      event.stopPropagation();
      hidePeek();
      if (!ui.menuContainer.classList.contains("visible")) ui.menuButton.click();
    });
  }
  function onMenuVisibility() {
    if (!ui.menuContainer.classList.contains("visible")) return;
    hidePeek();
    if (ui.model?.unread.length) markNoticed(ui.model.unread.map((i) => i.id)).then(render);
    if (ui.columnShown) onColumnSeen();
  }
  function onColumnSeen() {
    track("news_open", { surface: "shell" });
    recordFirstShown(ui.model.visible.map((i) => i.id));
    fitColumnHeight();
  }
  var rendering = null;
  var pending = false;
  async function render() {
    if (!ui.menuButton) return;
    if (rendering) {
      pending = true;
      return rendering;
    }
    rendering = (async () => {
      const model = await loadSurface("shell");
      ui.model = model;
      const unread = model?.unread || [];
      const hasCritical = unread.some((i) => i.priority === "critical");
      const showDot = Boolean(model) && shouldShowDot(unread, { now: model.ctx.now, noticed: model.state.noticed });
      ui.dot.hidden = !showDot;
      ui.dot.classList.toggle("csl-news-dot--critical", hasCritical);
      if (showDot) {
        if (!ui.loadCounted) {
          ui.loadCounted = true;
          recordDotShown(unread.filter((i) => !model.state.noticed[i.id]?.noticedAt).map((i) => i.id));
        }
        const btn = ui.menuButton;
        ui.dot.style.left = `${btn.offsetLeft + btn.offsetWidth - 7}px`;
      }
      ui.menuButton.setAttribute("aria-label", showDot ? `Clio satellite, ${unread.length} unread news` : "Clio satellite");
      const showColumn = Boolean(model) && unread.length > 0;
      ui.pill.hidden = !showColumn;
      ui.pill.textContent = String(unread.length);
      ui.pill.classList.toggle("csl-news-pill--critical", hasCritical);
      if (showColumn) {
        renderCards(ui.list, model.visible, model.ctx, { onVideoStart: (item) => markRead([item.id]).then(render) });
      }
      if (showColumn !== ui.columnShown) {
        ui.columnShown = showColumn;
        ui.column.hidden = !showColumn;
        const menuOpen = ui.menuContainer.classList.contains("visible");
        if (showColumn && menuOpen) onColumnSeen();
        ui.onLayoutChange?.();
      }
      if (model && !ui.peekChecked) {
        ui.peekChecked = true;
        const critical = pickPeek(unread, { now: model.ctx.now, autoOpened: model.state.autoOpened, lastPeekAt: model.state.lastPeekAt, pageType: ui.pageType });
        if (critical) {
          markAutoOpened(critical.id, { peek: true });
          showPeek(critical);
        }
      }
    })();
    try {
      await rendering;
    } finally {
      rendering = null;
      if (pending) {
        pending = false;
        render();
      }
    }
  }
  function attachShellNews({ menuButton, menuContainer, menuBody, buttonWrapper, pageType, onLayoutChange }) {
    ui.observer?.disconnect();
    hidePeek();
    Object.assign(ui, { menuButton, menuContainer, buttonWrapper, pageType, onLayoutChange, columnShown: false });
    const dot = el3("span", "csl-news-dot");
    dot.setAttribute("aria-hidden", "true");
    dot.hidden = true;
    buttonWrapper.appendChild(dot);
    const { column, pill, list } = buildColumn();
    (menuBody || menuContainer).prepend(column);
    Object.assign(ui, { dot, column, pill, list });
    ui.observer = new MutationObserver(onMenuVisibility);
    ui.observer.observe(menuContainer, { attributes: true, attributeFilter: ["class"] });
    if (!ui.subscribed) {
      ui.subscribed = true;
      onNewsStorageChange(() => render());
      setInterval(render, RERENDER_MS);
      window.addEventListener("resize", onWindowResize);
    }
    return render();
  }

  // profiles/profileStore.js
  (function(root) {
    const FIRST_KEY = "userProfiles";
    const MAX_ITEMS = 10;
    const MAX_ITEM_BYTES = 8e3;
    const KEYS = Array.from({ length: MAX_ITEMS }, (_, i) => i === 0 ? FIRST_KEY : `${FIRST_KEY}_${i + 1}`);
    const lastError = () => root.chrome.runtime && root.chrome.runtime.lastError || null;
    function byteSize(value) {
      return new TextEncoder().encode(JSON.stringify(value).replace(/</g, "\\u003C")).length;
    }
    function split(profiles) {
      const items = [[]];
      let size = 2;
      profiles.forEach((profile) => {
        const bytes = byteSize(profile) + 1;
        if (size + bytes > MAX_ITEM_BYTES && items[items.length - 1].length > 0) {
          items.push([]);
          size = 2;
        }
        items[items.length - 1].push(profile);
        size += bytes;
      });
      return items;
    }
    function load(otherDefaults, callback) {
      const defaults = { ...otherDefaults };
      KEYS.forEach((key) => {
        defaults[key] = [];
      });
      root.chrome.storage.sync.get(defaults, (data) => {
        const error = lastError();
        if (error || !data) {
          callback({ ...otherDefaults, userProfiles: [] }, error || new Error("Profiles are not available"));
          return;
        }
        const result = {};
        Object.keys(otherDefaults).forEach((key) => {
          result[key] = data[key];
        });
        result.userProfiles = KEYS.flatMap((key) => Array.isArray(data[key]) ? data[key] : []);
        callback(result, null);
      });
    }
    function save(profiles, otherValues, callback = () => {
    }) {
      const items = split(profiles);
      if (items.length > MAX_ITEMS) {
        callback(new Error("Too many profiles for Chrome sync storage"));
        return;
      }
      root.chrome.storage.sync.get(Object.fromEntries(KEYS.map((key) => [key, []])), (current) => {
        const readError = lastError();
        if (readError) {
          callback(readError);
          return;
        }
        const values = { ...otherValues };
        KEYS.forEach((key, i) => {
          if (i < items.length) values[key] = items[i];
          else if (current[key] && current[key].length) values[key] = [];
        });
        root.chrome.storage.sync.set(values, () => callback(lastError()));
      });
    }
    function update2(change, callback = () => {
    }) {
      load({}, (data, error) => {
        if (error) {
          callback(error);
          return;
        }
        const next = change(data.userProfiles);
        if (!next) {
          callback(null, false);
          return;
        }
        save(next, {}, (saveError) => callback(saveError, !saveError));
      });
    }
    root.ClioProfiles = { load, save, update: update2, split, KEYS, MAX_ITEM_BYTES };
  })(globalThis);

  // src/menuBuilder.js
  var { ClioProfiles } = globalThis;
  function safeSendMessage(message) {
    try {
      if (!chrome.runtime?.id) return;
      chrome.runtime.sendMessage(message);
    } catch (_) {
    }
  }
  function createMatButton(color, extraClass, title) {
    const btn = document.createElement("button");
    btn.setAttribute("mat-flat-button", "");
    btn.setAttribute("color", color);
    btn.className = `mat-focus-indicator ${extraClass} mat-flat-button mat-button-base mat-${color}`;
    if (title) btn.title = title;
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.style.setProperty("padding-right", "8px", "important");
    const wrapper = document.createElement("span");
    wrapper.className = "mat-button-wrapper";
    btn.appendChild(wrapper);
    const ripple = document.createElement("span");
    ripple.setAttribute("matripple", "");
    ripple.className = "mat-ripple mat-button-ripple";
    btn.appendChild(ripple);
    const overlay = document.createElement("span");
    overlay.className = "mat-button-focus-overlay";
    btn.appendChild(overlay);
    return { btn, wrapper };
  }
  function createArrowWrapper() {
    const wrapper = document.createElement("div");
    wrapper.className = "mat-select-arrow-wrapper";
    wrapper.style.cssText = "margin-left: 4px; padding-right: 2px;";
    const arrow = document.createElement("div");
    arrow.className = "mat-select-arrow";
    wrapper.appendChild(arrow);
    return wrapper;
  }
  function createMenuItem(scriptName) {
    const iconData = MENU_ICONS[scriptName] || { svg: "", name: "" };
    const menuItem = document.createElement("div");
    menuItem.className = "crt-menu-item-container mat-menu-item";
    menuItem.setAttribute("mat-menu-item", "");
    menuItem.setAttribute("aria-disabled", "false");
    menuItem.setAttribute("role", "menuitem");
    menuItem.setAttribute("tabindex", "0");
    const button2 = document.createElement("button");
    button2.setAttribute("mat-flat-button", "");
    button2.className = "crt-menu-item mat-flat-button";
    button2.setAttribute("data-item-marker", scriptName);
    button2.setAttribute("aria-haspopup", "false");
    button2.setAttribute("aria-expanded", "false");
    const matIcon = document.createElement("mat-icon");
    matIcon.setAttribute("role", "img");
    matIcon.className = "mat-icon notranslate mat-icon-no-color ng-star-inserted";
    matIcon.setAttribute("aria-hidden", "true");
    matIcon.setAttribute("data-mat-icon-type", "svg");
    if (iconData.name) matIcon.setAttribute("data-mat-icon-name", iconData.name);
    matIcon.innerHTML = iconData.svg;
    const caption = document.createElement("span");
    caption.className = "caption";
    caption.setAttribute("crttextoverflowtitle", "");
    caption.textContent = " " + (SCRIPT_LABELS[scriptName] || scriptName.replace(/_/g, " "));
    button2.appendChild(matIcon);
    button2.appendChild(caption);
    menuItem.appendChild(button2);
    return menuItem;
  }
  var NEWS_ARCHIVE_ICON = '<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4.2C6.6 3 4.6 2.6 1.75 2.75v9.5C4.6 12.1 6.6 12.5 8 13.7c1.4-1.2 3.4-1.6 6.25-1.45v-9.5C11.4 2.6 9.4 3 8 4.2z"/><path d="M8 4.2v9.5" stroke="var(--csl-icon-accent, #ff5722)"/></svg>';
  function createHeaderIcon(tag, marker, label, svg) {
    const node = document.createElement(tag);
    node.className = "csl-menu-icon-btn";
    node.setAttribute("data-item-marker", marker);
    node.setAttribute("aria-label", label);
    node.title = label;
    if (tag === "button") node.type = "button";
    node.innerHTML = svg;
    return node;
  }
  var ICONS_TOP_CLASS = "csl-menu--icons-top";
  function buildMenuHeader(menuContainer) {
    const header = document.createElement("div");
    header.className = "csl-menu-header";
    const settings = createHeaderIcon("button", "Settings", "Settings", MENU_ICONS.Settings.svg);
    settings.addEventListener("click", () => {
      track("menu_click", { menu: "navigation", item: "Settings" });
      safeSendMessage({ action: "openOptionsPage" });
      hideMenuContainer(menuContainer);
    });
    const news = createHeaderIcon("a", "NewsArchive", "Developer news", NEWS_ARCHIVE_ICON);
    news.href = ARCHIVE_URL;
    news.target = "_blank";
    news.rel = "noopener noreferrer";
    news.addEventListener("click", () => {
      track("news_archive_open", { surface: "shell" });
      hideMenuContainer(menuContainer);
    });
    header.append(settings, news);
    return header;
  }
  function buildNavMenu() {
    const menuContainer = document.createElement("div");
    menuContainer.classList.add("scripts-menu-container");
    hideMenuContainer(menuContainer);
    const body = document.createElement("div");
    body.className = "csl-menu-body";
    const columns = document.createElement("div");
    columns.className = "csl-menu-columns";
    const navColumn = document.createElement("div");
    navColumn.className = "csl-menu-column csl-nav-column";
    navColumn.setAttribute("role", "group");
    navColumn.setAttribute("aria-label", "Navigation");
    const actionsSection = document.createElement("div");
    actionsSection.className = "csl-menu-column csl-actions-section";
    actionsSection.setAttribute("role", "group");
    actionsSection.setAttribute("aria-label", "Actions");
    columns.append(navColumn, actionsSection);
    body.appendChild(columns);
    menuContainer.append(buildMenuHeader(menuContainer), body);
    SCRIPT_FILES.forEach((scriptFile) => {
      const scriptName = scriptFile.replace(".js", "");
      const menuItem = createMenuItem(scriptName);
      menuItem.addEventListener("click", () => {
        track("menu_click", { menu: "navigation", item: scriptName });
        safeSendMessage({ action: "executeScript", scriptPath: `navigation/${scriptFile}` });
        hideMenuContainer(menuContainer);
      });
      navColumn.appendChild(menuItem);
    });
    return { menuContainer, menuBody: body, actionsSection };
  }
  function buildActionsSection(actionsSection, onChange) {
    actionsSection.innerHTML = "";
    ["RestartApp", "FlushRedisDB"].forEach((name) => actionsSection.appendChild(createActionItem(name, null)));
    ClioProfiles.load({ lastLoginProfiles: {} }, (data, err) => {
      if (err) {
        console.error("[Clio Satellite] Failed to load profiles:", err.message);
        return;
      }
      if (!actionsSection.isConnected) return;
      const origin = window.location.origin;
      const rawEntry = data.lastLoginProfiles[origin];
      const lastUser = typeof rawEntry === "string" ? rawEntry : rawEntry?.username;
      if (!lastUser) return;
      const profile = data.userProfiles.find((p) => p.username === lastUser);
      const autologinEnabled = profile ? profile.autologin : false;
      actionsSection.querySelector("[data-csl-autologin]")?.remove();
      const item = createActionItem(autologinEnabled ? "DisableAutologin" : "EnableAutologin", lastUser);
      item.setAttribute("data-csl-autologin", "");
      actionsSection.appendChild(item);
      onChange?.();
    });
  }
  function applyIconsPosition(menuContainer, onChange) {
    chrome.storage.sync.get({ menuIconsAtTop: false }, (data) => {
      if (getLastError()) return;
      const atTop = data.menuIconsAtTop === true;
      if (atTop === menuContainer.classList.contains(ICONS_TOP_CLASS)) return;
      menuContainer.classList.toggle(ICONS_TOP_CLASS, atTop);
      onChange?.();
    });
  }
  function createActionItem(name, lastUser) {
    const detail = ACTION_DETAILS[name];
    const menuItem = document.createElement("div");
    menuItem.className = "crt-menu-item-container mat-menu-item";
    menuItem.setAttribute("mat-menu-item", "");
    menuItem.setAttribute("aria-disabled", "false");
    menuItem.setAttribute("role", "menuitem");
    menuItem.setAttribute("tabindex", "0");
    const menuButtonEl = document.createElement("button");
    menuButtonEl.className = "crt-menu-item mat-flat-button";
    menuButtonEl.setAttribute("mat-flat-button", "");
    menuButtonEl.setAttribute("data-item-marker", name);
    const iconWrap = document.createElement("mat-icon");
    iconWrap.setAttribute("role", "img");
    iconWrap.className = "mat-icon notranslate mat-icon-no-color";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.setAttribute("data-mat-icon-type", "svg");
    iconWrap.setAttribute("data-mat-icon-name", detail.name || "help");
    iconWrap.innerHTML = detail.icon || "";
    const caption = document.createElement("span");
    caption.className = "caption";
    caption.setAttribute("crttextoverflowtitle", "");
    caption.textContent = name.replace("Autologin", " autologin").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2").trim();
    menuButtonEl.appendChild(iconWrap);
    menuButtonEl.appendChild(caption);
    menuItem.appendChild(menuButtonEl);
    menuItem.addEventListener("click", () => {
      track("menu_click", { menu: "actions", item: name });
      if (name === "EnableAutologin") {
        ClioProfiles.update(
          (profiles) => profiles.map((p) => p.username === lastUser ? { ...p, autologin: true } : p),
          (err) => {
            if (err) console.error("[Clio Satellite] Failed to save autologin setting:", err.message);
          }
        );
      } else if (name === "DisableAutologin") {
        safeSendMessage({ action: "disableAutologin" });
      } else {
        safeSendMessage({ action: "executeScript", scriptPath: "actions/" + detail.file });
      }
    });
    return menuItem;
  }
  function createScriptsMenu() {
    debugLog("Creating scripts menu");
    if (state.menuCreated || document.querySelector(".creatio-satelite-extension-container .scripts-menu-button")) {
      debugLog("Menu already exists, skipping");
      return false;
    }
    const pageType = getCreatioPageType();
    if (!pageType || pageType === "login" || pageType !== "shell" && pageType !== "configuration") {
      debugLog(`Page type "${pageType}" not supported for menu creation`);
      return false;
    }
    state.menuCreated = true;
    state.menuCreating = true;
    const extensionContainer = document.createElement("div");
    extensionContainer.className = "creatio-satelite-extension-container";
    extensionContainer.style.cssText = `
    position: fixed !important;
    z-index: 999999 !important;
    pointer-events: none !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: visible !important;
  `;
    const buttonWrapper = document.createElement("div");
    buttonWrapper.className = "creatio-satelite";
    buttonWrapper.style.cssText = "pointer-events: auto !important; position: absolute !important;";
    const { btn: menuButton, wrapper: menuButtonWrapper } = createMatButton("primary", "scripts-menu-button", "Clio satellite");
    const navCaption = document.createElement("div");
    navCaption.className = "compile-button-caption";
    const navIcon = document.createElement("span");
    navIcon.className = "creatio-satelite-button-icon";
    navIcon.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle class="csl-icon-dot" cx="8" cy="8" r="2.6" fill="var(--csl-icon-accent, #ff5722)" stroke="none"/><path d="M13.6 6.2A6 6 0 1 1 9.8 2.3"/><circle cx="12.6" cy="3.4" r="1.6" fill="currentColor" stroke="none"/></svg>`;
    navCaption.appendChild(navIcon);
    navCaption.appendChild(document.createTextNode("Clio satellite"));
    menuButtonWrapper.appendChild(navCaption);
    menuButtonWrapper.appendChild(createArrowWrapper());
    buttonWrapper.appendChild(menuButton);
    const { menuContainer, menuBody, actionsSection } = buildNavMenu();
    let blobAnchor = null;
    const placeMenu = () => blobAnchor ? adjustMenuPositionAtEdge(blobAnchor.edge, blobAnchor.box, menuContainer) : adjustMenuPosition(menuButton, menuContainer);
    const placeIfOpen = () => {
      if (menuContainer.classList.contains("visible")) placeMenu();
    };
    const openMenu = (anchor = null) => {
      blobAnchor = anchor;
      buildActionsSection(actionsSection, placeIfOpen);
      applyIconsPosition(menuContainer, placeIfOpen);
      showMenuContainer(menuContainer);
      track("menu_open", { menu: "navigation" });
      placeMenu();
    };
    const hideMenu = () => hideMenuContainer(menuContainer);
    menuContainer.addEventListener("click", (event) => {
      if (event.target.closest('[role="menuitem"]')) hideMenu();
    });
    menuButton.addEventListener("click", (event) => {
      event.stopPropagation();
      if (menuContainer.classList.contains("visible")) {
        hideMenu();
        return;
      }
      openMenu();
    });
    state.clickAbortController?.abort();
    state.clickAbortController = new AbortController();
    document.addEventListener("click", (event) => {
      const ec = document.querySelector(".creatio-satelite-extension-container");
      if (!ec) return;
      if (event.target.closest?.(".csl-edge-blob, .csl-edge-pool")) return;
      const mb = ec.querySelector(".scripts-menu-button");
      const menu = ec.querySelector(".scripts-menu-container");
      if (!mb || mb.contains(event.target)) return;
      if (!menu || menu.contains(event.target)) return;
      hideMenuContainer(menu);
    }, { capture: true, signal: state.clickAbortController.signal });
    try {
      setupFloatingContainer(pageType, buttonWrapper, extensionContainer, {
        onPeekShown: () => openMenu(),
        onBlobClick: (edge, box) => {
          if (blobAnchor && menuContainer.classList.contains("visible")) hideMenu();
          else openMenu({ edge, box });
        }
      });
      const rootMenuContainer = document.createElement("div");
      rootMenuContainer.classList.add("creatio-satelite-menu-container");
      rootMenuContainer.appendChild(menuContainer);
      extensionContainer.appendChild(rootMenuContainer);
      document.documentElement.appendChild(extensionContainer);
      state.menuCreating = false;
      try {
        Promise.resolve(attachShellNews({
          menuButton,
          menuContainer,
          menuBody,
          buttonWrapper,
          pageType,
          // the news column appears and disappears with unread news: place the open menu again
          onLayoutChange: () => {
            if (menuContainer.classList.contains("visible")) placeMenu();
          }
        })).catch((error) => console.error("[Clio Satellite] Developer news failed:", error));
      } catch (error) {
        console.error("[Clio Satellite] Developer news failed:", error);
      }
      debugLog("Scripts menu created successfully");
      return true;
    } catch (error) {
      console.error("[Clio Satellite] Error creating menu:", error);
      state.menuCreated = false;
      state.menuCreating = false;
      return false;
    }
  }

  // src/observer.js
  function checkCreatioPageAndCreateMenu() {
    debugLog("Checking for Creatio page");
    const pageType = getCreatioPageType();
    if (pageType === "login") {
      debugLog("Login page detected - menu creation blocked");
      return false;
    }
    if (pageType && !state.menuCreated && (pageType === "shell" || pageType === "configuration")) {
      debugLog(`${pageType} page detected, creating menu`);
      return createScriptsMenu();
    }
    return false;
  }
  function monitorButtons() {
    const pageType = getCreatioPageType();
    if (pageType !== "shell" && pageType !== "configuration") return;
    if (state.menuCreating) return;
    const ec = document.querySelector(".creatio-satelite-extension-container");
    const navBtn = ec ? ec.querySelector(".scripts-menu-button") : null;
    const floatingContainer = ec ? ec.querySelector(".creatio-satelite-floating") : null;
    if (!ec || !navBtn || !floatingContainer) {
      debugLog("Extension elements missing, attempting restore...");
      document.querySelectorAll(".creatio-satelite-extension-container").forEach((el5) => el5.remove());
      resetState();
      createScriptsMenu();
      return;
    }
    if (pageType === "shell" && floatingContainer) {
      const searchElement = document.querySelector("crt-global-search");
      if (!searchElement) {
        positionFloatingContainerRelativeToSearch(floatingContainer);
        return;
      }
      const searchRect = searchElement.getBoundingClientRect();
      if (searchRect.width < 50 || searchRect.height < 20) {
        positionFloatingContainerRelativeToSearch(floatingContainer);
        return;
      }
      const containerRect = floatingContainer.getBoundingClientRect();
      const expectedLeft = anchorRightEdge(searchElement, floatingContainer) + 20;
      if (Math.abs(containerRect.left - expectedLeft) > 50) {
        positionFloatingContainerRelativeToSearch(floatingContainer);
      }
    }
  }
  function setupObserver() {
    const observer = new MutationObserver((mutations) => {
      let shouldCheck = false;
      let hasLeftContainer = false;
      let hasSearchElement = false;
      for (const mutation of mutations) {
        if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
          if (mutation.addedNodes.length > 2) shouldCheck = true;
          for (const node of mutation.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.classList?.contains("left-container") || node.querySelector?.(".left-container")) {
              hasLeftContainer = true;
              shouldCheck = true;
            }
            if (node.tagName === "CRT-GLOBAL-SEARCH" || node.querySelector?.("crt-global-search")) {
              hasSearchElement = true;
              shouldCheck = true;
            }
          }
        }
      }
      const pageType = getCreatioPageType();
      if (pageType === "login" || !pageType) return;
      if (shouldCheck && !state.menuCreated) {
        checkCreatioPageAndCreateMenu();
      } else if (hasSearchElement && pageType === "shell") {
        const fc = document.querySelector(".creatio-satelite-floating");
        setTimeout(() => positionFloatingContainerRelativeToSearch(fc), 50);
        setTimeout(() => positionFloatingContainerRelativeToSearch(fc), 200);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return observer;
  }
  function initDebugHelper() {
    window.creatioSatelliteDebug = function() {
      const pageType = getCreatioPageType();
      console.log("=== Creatio Satellite Debug Info ===");
      console.log("Page Type:", pageType);
      console.log("Menu Created:", state.menuCreated);
      console.log("Current URL:", window.location.href);
      return { pageType, menuCreated: state.menuCreated, url: window.location.href };
    };
  }

  // src/news/loginStrip.js
  var ROW_SELECTOR = ".creatio-satelite-login-profiles-container";
  var RERENDER_MS2 = 10 * 60 * 1e3;
  var ui2 = { root: null, open: false, model: null, autoChecked: false, pulsed: false, seen: false, rendering: null, pending: false };
  function el4(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function waitFor(selector, timeoutMs) {
    return new Promise((resolve) => {
      const found = document.querySelector(selector);
      if (found) {
        resolve(found);
        return;
      }
      const observer = new MutationObserver(() => {
        const node = document.querySelector(selector);
        if (node) {
          observer.disconnect();
          resolve(node);
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(() => {
        observer.disconnect();
        resolve(null);
      }, timeoutMs);
    });
  }
  function build(row) {
    const root = el4("div", "csl-news csl-news--light");
    root.hidden = true;
    if (row.style.width) root.style.width = row.style.width;
    const strip = el4("button", "csl-news-strip");
    strip.type = "button";
    strip.setAttribute("aria-expanded", "false");
    strip.setAttribute("aria-controls", "csl-news-panel");
    const icon = el4("span", "csl-news-strip__icon");
    icon.innerHTML = newsIcon();
    const count = el4("span", "csl-news-strip__count");
    const headline = el4("span", "csl-news-strip__headline");
    const chevron = el4("span", "csl-news-strip__chevron");
    chevron.innerHTML = '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 4.5l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    strip.append(icon, count, headline, chevron);
    const panel = el4("div", "csl-news-panel");
    panel.id = "csl-news-panel";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Developer news");
    panel.hidden = true;
    const head = el4("div", "csl-news-panel__head");
    const markAll = el4("button", "csl-news-linkbtn", "Mark all as read");
    markAll.type = "button";
    markAll.dataset.track = "news_mark_all_read";
    head.append(el4("strong", "", "Dev tools news"), markAll);
    const list = el4("ul", "csl-news-list");
    const foot = el4("div", "csl-news-panel__foot");
    const all = el4("a", "", "All news \u2192");
    all.href = ARCHIVE_URL;
    all.target = "_blank";
    all.rel = "noopener noreferrer";
    all.dataset.track = "news_archive_open";
    const topics = el4("button", "csl-news-linkbtn", "Choose topics");
    topics.type = "button";
    topics.dataset.track = "news_topics_open";
    foot.append(all, topics);
    panel.append(head, list, foot);
    root.append(strip, panel);
    trackPanelClicks(panel, "login");
    strip.addEventListener("click", () => setOpen(!ui2.open));
    markAll.addEventListener("click", () => {
      if (ui2.model) markRead(ui2.model.visible.map((i) => i.id)).then(render2);
    });
    topics.addEventListener("click", () => openOptions());
    Object.assign(ui2, { root, strip, count, headline, panel, list });
    return root;
  }
  async function setOpen(open2) {
    const wasOpen = ui2.open;
    ui2.open = open2;
    if (open2 && !wasOpen) track("news_open", { surface: "login" });
    if (wasOpen && !open2 && ui2.model) await markRead(ui2.model.visible.map((i) => i.id));
    return render2();
  }
  async function render2() {
    if (ui2.rendering) {
      ui2.pending = true;
      return ui2.rendering;
    }
    ui2.rendering = (async () => {
      const model = await loadSurface("login");
      ui2.model = model;
      const { root } = ui2;
      if (!model) {
        root.hidden = true;
        return;
      }
      const { visible, unread, ctx, state: state2 } = model;
      if (!ui2.autoChecked) {
        ui2.autoChecked = true;
        const critical = pickAutoExpand(unread, state2);
        if (critical) {
          ui2.open = true;
          markAutoOpened(critical.id);
        }
      }
      if (unread.length) ui2.seen = true;
      if (!unread.length && !ui2.seen) {
        root.hidden = true;
        ui2.panel.hidden = true;
        return;
      }
      const lead = unread[0] || visible[0];
      root.hidden = false;
      root.classList.toggle("csl-news--unread", unread.length > 0);
      root.classList.toggle("csl-news--critical", unread.some((i) => i.priority === "critical"));
      root.classList.toggle("csl-news--open", ui2.open);
      if (unread.length && !ui2.pulsed) {
        ui2.pulsed = true;
        root.classList.add("csl-news--pulse");
      }
      ui2.count.textContent = unread.length ? `${unread.length} new` : "";
      ui2.headline.textContent = unread.length ? lead.title : `What's new \xB7 ${lead.title}`;
      ui2.strip.setAttribute("aria-expanded", String(ui2.open));
      ui2.strip.setAttribute("aria-label", `Developer news${unread.length ? `, ${unread.length} new` : ""}: ${lead.title}`);
      ui2.panel.hidden = !ui2.open;
      const shown = ui2.open ? visible.map((i) => i.id) : [lead.id];
      recordFirstShown(shown);
      if (ui2.open) {
        renderCards(ui2.list, visible, ctx, { onVideoStart: (item) => markRead([item.id]).then(render2) });
      }
    })();
    try {
      await ui2.rendering;
    } finally {
      ui2.rendering = null;
      if (ui2.pending) {
        ui2.pending = false;
        render2();
      }
    }
  }
  async function initLoginNews() {
    const row = await waitFor(ROW_SELECTOR, 3e4);
    if (!row || document.querySelector(".csl-news")) return;
    row.insertAdjacentElement("afterend", build(row));
    await render2();
    onNewsStorageChange(() => render2());
    setInterval(render2, RERENDER_MS2);
  }

  // profiles/passwordRules.js
  (function(root) {
    const SETTINGS_KEY = "passwordSafety";
    const DEFAULTS = Object.freeze({ enabled: true, maxAgeDays: 90, length: 20, skipLocal: true, skipSites: [] });
    const AGE_OPTIONS = [30, 60, 90, 180, 0];
    const LENGTH_OPTIONS = [16, 20, 24, 32];
    const DAY_MS = 24 * 60 * 60 * 1e3;
    const MIN_LENGTH = 12;
    const COMMON = new Set("supervisor admin administrator root user guest test tester demo creatio bpmonline terrasoft sysadmin system password passw0rd p@ssw0rd p@ssword pass passwd secret changeme default welcome login master manager letmein qwerty qwertyuiop qwerty123 asdfgh asdfghjkl zxcvbn zxcvbnm 1q2w3e4r 1q2w3e4r5t 1qaz2wsx qazwsx abc123 abcdef abcd1234 a1b2c3d4 iloveyou dragon monkey football baseball sunshine princess shadow superman batman trustno1 michael jordan hunter killer freedom whatever starwars computer internet summer winter spring autumn monday january company office server database postgres oracle".split(" "));
    function normalizeSettings(raw) {
      const s = raw && typeof raw === "object" ? raw : {};
      return {
        enabled: s.enabled !== false,
        maxAgeDays: AGE_OPTIONS.includes(s.maxAgeDays) ? s.maxAgeDays : DEFAULTS.maxAgeDays,
        length: LENGTH_OPTIONS.includes(s.length) ? s.length : DEFAULTS.length,
        skipLocal: s.skipLocal !== false,
        skipSites: Array.isArray(s.skipSites) ? s.skipSites.filter((x) => typeof x === "string") : []
      };
    }
    function normalizeSite(text) {
      const value = String(text || "").trim();
      if (!value) return "";
      try {
        const url = new URL(/^https?:\/\//i.test(value) ? value : `http://${value}`);
        return url.host.toLowerCase();
      } catch {
        return "";
      }
    }
    function isLocalHost(hostname) {
      const host = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
      if (!host) return false;
      if (host.includes(":")) return host === "::1" || /^f[cd][0-9a-f]{2}:/.test(host) || /^fe[89ab][0-9a-f]:/.test(host);
      if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
        const [a, b] = host.split(".").map(Number);
        return a === 127 || a === 10 || a === 192 && b === 168 || a === 172 && b >= 16 && b <= 31 || a === 169 && b === 254;
      }
      return !host.includes(".") || host.endsWith(".localhost") || host.endsWith(".local");
    }
    function isSkippedSite(url, settings) {
      const site = normalizeSite(url);
      if (!site) return false;
      const { hostname } = new URL(`http://${site}`);
      if (settings.skipLocal && isLocalHost(hostname)) return true;
      return settings.skipSites.map(normalizeSite).some((skipped) => skipped && (skipped === site || skipped === hostname));
    }
    function needsSiteApproval(profile, origin, { skipLocal, approved }) {
      if ((profile.url || "").trim()) return false;
      if (skipLocal && isLocalHost(new URL(origin).hostname)) return false;
      return !approved.some((a) => a && a.origin === origin && a.username === profile.username && a.alias === (profile.alias || ""));
    }
    function weakness(password, username) {
      const value = String(password || "");
      const lower = value.toLowerCase();
      const name = String(username || "").trim().toLowerCase();
      if (COMMON.has(lower) || COMMON.has(lower.replace(/[^a-z]+$/, ""))) return "common";
      if (name && (lower === name || name.length >= 4 && lower.includes(name))) return "username";
      if (value.length < MIN_LENGTH) return "short";
      const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(value)).length;
      if (new Set(lower).size < 6 || kinds < 3 && value.length < 16) return "simple";
      return null;
    }
    function ageDays(profile, now) {
      const since = profile.passwordChangedAt;
      return Number.isFinite(since) && since <= now ? Math.floor((now - since) / DAY_MS) : null;
    }
    function assess(profile, settings, url, now = Date.now()) {
      const ok = { weak: null, expired: false, days: null };
      if (!settings.enabled || isSkippedSite(url, settings)) return ok;
      const days = ageDays(profile, now);
      return {
        weak: weakness(profile.password, profile.username),
        expired: settings.maxAgeDays > 0 && days !== null && days >= settings.maxAgeDays,
        days
      };
    }
    const SETS = ["abcdefghijkmnopqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "!#%*+-=?@_"];
    const MIN_PER_SET = 2;
    function randomInt(max) {
      const limit = Math.floor(256 / max) * max;
      const buffer = new Uint8Array(1);
      do {
        root.crypto.getRandomValues(buffer);
      } while (buffer[0] >= limit);
      return buffer[0] % max;
    }
    const pick = (chars) => chars[randomInt(chars.length)];
    function generatePassword(length, username = "") {
      const all = SETS.join("");
      for (; ; ) {
        const chars = SETS.flatMap((set2) => Array.from({ length: MIN_PER_SET }, () => pick(set2)));
        while (chars.length < length) chars.push(pick(all));
        for (let i = chars.length - 1; i > 0; i--) {
          const j = randomInt(i + 1);
          [chars[i], chars[j]] = [chars[j], chars[i]];
        }
        const password = chars.join("");
        if (!weakness(password, username)) return password;
      }
    }
    root.ClioPasswords = {
      SETTINGS_KEY,
      DEFAULTS,
      AGE_OPTIONS,
      LENGTH_OPTIONS,
      normalizeSettings,
      normalizeSite,
      isLocalHost,
      isSkippedSite,
      needsSiteApproval,
      weakness,
      ageDays,
      assess,
      generatePassword
    };
  })(globalThis);

  // src/passwordChange.js
  var { ClioProfiles: ClioProfiles2 } = globalThis;
  var SHELL_PATH = /\/(?:0\/)?(?:shell|clientapp)(?:\/.*)?$/i;
  var REQUEST_TIMEOUT_MS = 3e4;
  function appBasePath(pathname) {
    return pathname.replace(SHELL_PATH, "").replace(/\/$/, "");
  }
  var isCreatioShell = (pathname = window.location.pathname) => SHELL_PATH.test(pathname);
  function siteUrl(location = window.location) {
    return location.origin + appBasePath(location.pathname);
  }
  function csrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)BPMCSRF=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
  }
  async function callAuthService(method, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const headers = { "Content-Type": "application/json", "ForceUseSession": "true" };
      const token = csrfToken();
      if (token) headers.BPMCSRF = token;
      const response = await fetch(`${siteUrl()}/ServiceModel/AuthService.svc/${method}`, {
        method: "POST",
        credentials: "same-origin",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal
      });
      if (!response.ok) return { http: response.status };
      const answer = await response.json();
      return answer && typeof answer.Code === "number" ? { code: answer.Code, message: messageOf(answer) } : {};
    } catch {
      return {};
    } finally {
      clearTimeout(timer);
    }
  }
  function messageOf(answer) {
    const text = answer.Message || answer.Exception && answer.Exception.Message || "";
    return String(text).trim().slice(0, 300);
  }
  async function requestPasswordChange(username, current, next) {
    const answer = await callAuthService("DoChangePasswordLogin", {
      UserName: username,
      UserPassword: current,
      NewUserPassword: next,
      ConfirmUserPassword: next
    });
    if (answer.code === 0) return { status: "changed" };
    if (answer.code !== void 0) {
      return { status: await passwordWorks(username, current) ? "refused" : "unknown", message: answer.message };
    }
    if (answer.http === 404 || answer.http === 405) {
      return { status: "refused", message: "This Creatio version does not support changing the password this way." };
    }
    if (answer.http >= 400 && answer.http < 500) return { status: "refused", message: `Creatio answered with error ${answer.http}.` };
    return { status: "unknown" };
  }
  async function passwordWorks(username, password) {
    const answer = await callAuthService("Login", { UserName: username, UserPassword: password });
    return answer.code === 0;
  }
  var hasUrl = (profile) => Boolean(profile.url && profile.url.trim());
  var sameText = (a, b) => (a || "").trim() === (b || "").trim();
  var plainUrl = (url) => (url || "").trim().replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase();
  function isSameProfile(profile, ref) {
    return profile.username === ref.username && sameText(profile.url, ref.url) && sameText(profile.alias, ref.alias);
  }
  var refOf = ({ username, url = "", alias = "" }) => ({ username, url, alias });
  function update(change) {
    return new Promise((resolve, reject) => {
      ClioProfiles2.update(change, (error, written) => error ? reject(error) : resolve(written));
    });
  }
  async function storePending(profile, next, site) {
    let ref = refOf(profile);
    const written = await update((profiles) => {
      const source = profiles.find((p) => isSameProfile(p, profile) && p.password === profile.password);
      if (!source) return null;
      let target = source;
      if (!hasUrl(source)) {
        target = profiles.find((p) => p.username === source.username && plainUrl(p.url) === plainUrl(site));
        if (target) {
          target.password = source.password;
        } else {
          target = { ...source, url: site, createdForChange: true };
          profiles.push(target);
        }
      }
      target.pendingPassword = next;
      ref = refOf(target);
      return profiles;
    });
    if (!written) throw new Error("The profile was changed meanwhile");
    return ref;
  }
  function settle(ref, apply) {
    return update((profiles) => {
      const target = profiles.find((p) => isSameProfile(p, ref) && p.pendingPassword);
      if (!target) return null;
      return apply(profiles, target);
    });
  }
  function confirmPending(ref, now = Date.now()) {
    return settle(ref, (profiles, target) => {
      target.password = target.pendingPassword;
      target.passwordChangedAt = now;
      delete target.pendingPassword;
      delete target.createdForChange;
      return profiles;
    });
  }
  function discardPending(ref) {
    return settle(ref, (profiles, target) => {
      if (target.createdForChange) return profiles.filter((p) => p !== target);
      delete target.pendingPassword;
      return profiles;
    });
  }
  function startPasswordAge(ref, now = Date.now()) {
    return update((profiles) => {
      const target = profiles.find((p) => isSameProfile(p, ref));
      if (!target || target.passwordChangedAt) return null;
      target.passwordChangedAt = now;
      return profiles;
    });
  }

  // src/passwordPanel.js
  var { ClioProfiles: ClioProfiles3, ClioPasswords } = globalThis;
  var loginMarkKey = (origin) => `passwordLogin:${origin}`;
  var LOGIN_MAX_AGE_MS = 15 * 60 * 1e3;
  var PANEL_CLASS = "csl-password-panel";
  var OPEN_CLASS = "csl-password-panel-open";
  var MAX_LENGTH = 32;
  var shield = (inner) => `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2.5l7 2.6v5.2c0 4.4-2.9 7.6-7 9.2-4.1-1.6-7-4.8-7-9.2V5.1z"/>${inner}</svg>`;
  var ICONS = {
    warning: shield('<path d="M11 7v4.5M11 14.6v.1"/>'),
    clock: shield('<path d="M11 7.5V11l2.3 1.5"/>'),
    done: shield('<path d="M8 11l2.2 2.2L14.2 9"/>')
  };
  var CLOSE_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';
  var WEAK_TEXT = {
    common: "It is on the list of common passwords, so it is easy to guess.",
    username: "It contains the user name, so it is easy to guess.",
    short: "It is shorter than 12 characters.",
    simple: "It has too few different characters."
  };
  function warningText(username, { weak, expired, days }, maxAgeDays) {
    if (weak && expired) return { title: `The ${username} password is weak and has expired.`, text: `${WEAK_TEXT[weak]} It is ${days} days old.` };
    if (weak) return { title: `Weak password for ${username}.`, text: WEAK_TEXT[weak] };
    return { title: `The ${username} password has expired.`, text: `It is ${days} days old, and your limit is ${maxAgeDays} days.` };
  }
  var resizeObserver = null;
  function setOffset(px) {
    document.documentElement.style.setProperty("--csl-password-panel-height", `${px}px`);
    window.dispatchEvent(new Event("resize"));
  }
  function removePanel() {
    resizeObserver?.disconnect();
    resizeObserver = null;
    document.querySelector(`.${PANEL_CLASS}`)?.remove();
    document.documentElement.classList.remove(OPEN_CLASS);
    setOffset(0);
  }
  function button(label, kind, onClick) {
    const el5 = document.createElement("button");
    el5.type = "button";
    el5.className = `csl-password-panel__btn csl-password-panel__btn--${kind}`;
    el5.textContent = label;
    el5.addEventListener("click", (event) => {
      if (event.isTrusted) onClick();
    });
    return el5;
  }
  function showPanel({ tone, icon, title, text, actions = [], onClose }) {
    let panel = document.querySelector(`.${PANEL_CLASS}`);
    if (!panel) {
      panel = document.createElement("div");
      panel.setAttribute("role", "status");
      document.body.prepend(panel);
    }
    panel.className = `${PANEL_CLASS} ${PANEL_CLASS}--${tone}`;
    const iconEl = document.createElement("span");
    iconEl.className = "csl-password-panel__icon";
    iconEl.innerHTML = ICONS[icon];
    const message = document.createElement("div");
    message.className = "csl-password-panel__text";
    const strong = document.createElement("strong");
    strong.textContent = title;
    message.append(strong, ` ${text}`);
    const row = document.createElement("div");
    row.className = "csl-password-panel__actions";
    row.append(...actions);
    if (onClose) {
      const close = document.createElement("button");
      close.type = "button";
      close.className = "csl-password-panel__close";
      close.setAttribute("aria-label", "Close until the next login");
      close.title = "Close until the next login";
      close.innerHTML = CLOSE_ICON;
      close.addEventListener("click", onClose);
      row.append(close);
    }
    panel.replaceChildren(iconEl, message, row);
    document.documentElement.classList.add(OPEN_CLASS);
    setOffset(panel.offsetHeight);
    if (!resizeObserver && typeof ResizeObserver === "function") {
      let height = panel.offsetHeight;
      resizeObserver = new ResizeObserver(() => {
        if (panel.offsetHeight === height) return;
        height = panel.offsetHeight;
        setOffset(height);
      });
      resizeObserver.observe(panel);
    }
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      let copied = false;
      const onCopy = (event) => {
        if (!event.isTrusted) return;
        event.stopImmediatePropagation();
        event.preventDefault();
        event.clipboardData.setData("text/plain", text);
        copied = true;
      };
      window.addEventListener("copy", onCopy, true);
      try {
        document.execCommand("copy");
      } catch {
      }
      window.removeEventListener("copy", onCopy, true);
      return copied;
    }
  }
  var loadData = () => new Promise((resolve, reject) => {
    ClioProfiles3.load({ [ClioPasswords.SETTINGS_KEY]: {} }, (data, error) => error ? reject(error) : resolve(data));
  });
  var readMark = (key) => new Promise((resolve) => chrome.storage.local.get({ [key]: null }, (d) => resolve(d && d[key])));
  var writeMark = (key, mark) => new Promise((resolve) => chrome.storage.local.set({ [key]: mark }, resolve));
  var dropMark = (key) => chrome.storage.local.remove([key]);
  function belongsHere(profile) {
    const url = (profile.url || "").trim();
    return !url || ClioPasswords.normalizeSite(url) === window.location.host.toLowerCase();
  }
  async function initPasswordPanel(now = Date.now()) {
    if (!isCreatioShell()) return;
    const key = loginMarkKey(window.location.origin);
    let mark = await readMark(key);
    if (!mark) return;
    if (!mark.seen && now - mark.time > LOGIN_MAX_AGE_MS) {
      dropMark(key);
      return;
    }
    const data = await loadData();
    const settings = ClioPasswords.normalizeSettings(data[ClioPasswords.SETTINGS_KEY]);
    const profile = data.userProfiles.find((p) => isSameProfile(p, mark));
    const site = siteUrl();
    if (!profile || !belongsHere(profile)) {
      dropMark(key);
      return;
    }
    if (!mark.seen) {
      mark = { ...mark, seen: true };
      await writeMark(key, mark);
    }
    const close = () => {
      dropMark(key);
      removePanel();
    };
    if (profile.pendingPassword) {
      showUnknown(profile, profile.password, profile.pendingPassword);
      return;
    }
    if (settings.enabled && !profile.passwordChangedAt) await startPasswordAge(profile, now);
    const verdict = ClioPasswords.assess(profile, settings, site, now);
    if (!verdict.weak && !verdict.expired) {
      dropMark(key);
      return;
    }
    const { title, text } = warningText(profile.username, verdict, settings.maxAgeDays);
    const shared = !(profile.url && profile.url.trim());
    showPanel({
      tone: "warning",
      icon: verdict.weak ? "warning" : "clock",
      title,
      text: shared ? `${text} Only this site changes: it gets its own profile, the shared one stays the same.` : text,
      actions: [button("Change to a strong password", "primary", () => change(settings.length))],
      onClose: close
    });
    async function change(length) {
      showPanel({ tone: "progress", icon: "clock", title: "Changing the password\u2026", text: "Keep this tab open. It takes a few seconds." });
      const next = ClioPasswords.generatePassword(length, profile.username);
      let ref;
      try {
        ref = await storePending(profile, next, site);
      } catch (error) {
        showPanel({
          tone: "error",
          icon: "warning",
          title: "The password was not changed.",
          text: `The new password could not be saved in your profile (${error.message}), so nothing was sent to Creatio.`,
          onClose: close
        });
        return;
      }
      await writeMark(key, { ...mark, ...ref });
      const result = await requestPasswordChange(profile.username, profile.password, next);
      if (result.status === "unknown") {
        showUnknown(ref, profile.password, next);
        return;
      }
      try {
        if (result.status === "changed") {
          await confirmPending(ref);
          showDone(next);
          return;
        }
        await discardPending(ref);
        await writeMark(key, mark);
      } catch {
        showUnknown(ref, profile.password, next);
        return;
      }
      showRefused(result.message, length);
    }
    function showRefused(reason, length) {
      const longer = Math.min(length + 8, MAX_LENGTH);
      showPanel({
        tone: "error",
        icon: "warning",
        title: "The password was not changed.",
        text: `${reason ? `Creatio refused it: ${reason}` : "Creatio refused it."} Your current password still works.`,
        actions: longer > length ? [button(`Try with ${longer} characters`, "primary", () => change(longer))] : [],
        onClose: close
      });
    }
    function showDone(next) {
      dropMark(key);
      const copy = button("Copy password", "secondary", async () => {
        copy.textContent = await copyText(next) ? "Copied" : "Copy it in plugin settings";
      });
      showPanel({
        tone: "success",
        icon: "done",
        title: `Password changed for ${profile.username}.`,
        text: `Your Clio satellite profile is updated. Other people and integrations that use ${profile.username} need the new password.`,
        actions: [copy],
        onClose: removePanel
      });
    }
    function showUnknown(ref, current, next, text2 = "Both passwords are kept in your profile until we know which one works.") {
      showPanel({
        tone: "error",
        icon: "warning",
        title: "Creatio did not confirm the change.",
        text: text2,
        actions: [button("Check which one works", "primary", async () => {
          showPanel({ tone: "progress", icon: "clock", title: "Checking the passwords\u2026", text: "It takes a few seconds." });
          try {
            if (await passwordWorks(ref.username, next)) {
              await confirmPending(ref);
              showDone(next);
              return;
            }
            if (await passwordWorks(ref.username, current)) {
              await discardPending(ref);
              dropMark(key);
              showPanel({
                tone: "error",
                icon: "warning",
                title: "The password was not changed.",
                text: "Your current password still works.",
                onClose: removePanel
              });
              return;
            }
          } catch {
          }
          showUnknown(ref, current, next, "Neither password could be checked now. Both are kept in your profile, try again later.");
        })],
        onClose: close
      });
    }
  }

  // src/index.js
  var initialType = getCreatioPageType();
  if (initialType === "login") {
    initLoginNews().catch((error) => console.error("[Clio Satellite] Developer news failed:", error));
  } else {
    initPasswordPanel().catch((error) => console.error("[Clio Satellite] Password panel failed:", error.message));
    setTimeout(() => checkCreatioPageAndCreateMenu(), 1e3);
    document.addEventListener("DOMContentLoaded", () => {
      debugLog("DOMContentLoaded");
      checkCreatioPageAndCreateMenu();
    });
    window.addEventListener("load", () => {
      debugLog("Window load");
      checkCreatioPageAndCreateMenu();
    });
    let checkCount = 0;
    const checkInterval = setInterval(() => {
      checkCount++;
      const done = checkCreatioPageAndCreateMenu();
      if (done || checkCount >= 20) clearInterval(checkInterval);
    }, 1e3);
    setupObserver();
    setInterval(monitorButtons, 2e3);
    initDebugHelper();
  }
})();
