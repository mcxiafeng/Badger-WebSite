(function () {
  "use strict";

  var MOBILE_BREAKPOINT_PX = 768;

  /* ---------- 移动菜单 ---------- */

  var navToggle = document.querySelector(".nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  function closeMobileMenu() {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var willOpen = mobileMenu.hidden;
      mobileMenu.hidden = !willOpen;
      navToggle.setAttribute("aria-expanded", String(willOpen));
    });
    mobileMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMobileMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        closeMobileMenu();
        navToggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > MOBILE_BREAKPOINT_PX) closeMobileMenu();
    });
  }

  const tourTabs = document.querySelector(".tour-tabs");
  const tabs = Array.from(tourTabs.querySelectorAll("button"));
  const panels = tabs.map(tab => document.getElementById(tab.dataset.panel));

  function selectTab(selected) {
    tabs.forEach((tab, index) => {
      const active = index === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
    if (history.state?.tourPanel !== panels[selected].id) {
      history.replaceState({ ...history.state, tourPanel: panels[selected].id }, "");
    }
  }

  tourTabs.setAttribute("role", "tablist");
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => selectTab(index));
    tab.addEventListener("keydown", event => {
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
    });
  });
  const savedPanel = panels.findIndex(panel => panel.id === history.state?.tourPanel);
  selectTab(savedPanel < 0 ? 0 : savedPanel);
  tourTabs.hidden = false;

  /* 页内直达链接需要先展开答案，再按展开后的布局定位问题。 */
  function showLinkedQuestion(hash) {
    var question = document.getElementById(hash.slice(1));
    if (!question || !question.matches("details.faq-item")) return;
    question.open = true;
    question.scrollIntoView({ block: "start", behavior: "instant" });
  }

  window.addEventListener("hashchange", function () {
    showLinkedQuestion(window.location.hash);
  });
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#faq-"]');
    if (link && link.hash === window.location.hash) showLinkedQuestion(link.hash);
  });
  showLinkedQuestion(window.location.hash);

  /* ---------- 下载版本弹窗 ---------- */

  const dlDialog = document.getElementById("dl-dialog");

  (function downloadDialog() {
    if (!dlDialog || typeof dlDialog.showModal !== "function") return;

    var GITHUB_RELEASES = "https://github.com/mcxiafeng/Badger-Android/releases";
    var RELEASES_API = "https://api.github.com/repos/mcxiafeng/Badger-Android/releases?per_page=30";
    var MIRROR_PREFIX = "https://gh-proxy.com/";
    var CACHE_KEY = "badger-site-releases";
    var CACHE_TTL_MS = 10 * 60 * 1000;
    var CHANNELS = ["foxfire", "trail", "hearth"];
    var ABIS = ["arm64-v8a", "armeabi-v7a", "x86_64"];

    var cards = {};
    CHANNELS.forEach(function (key) {
      cards[key] = dlDialog.querySelector('.dl-card[data-channel="' + key + '"]');
    });
    var source = "mirror";
    var inflight = null;

    function sourcePrefix() {
      return source === "mirror" ? MIRROR_PREFIX : "";
    }

    function pickReleases(list) {
      var picked = {};
      list.forEach(function (release) {
        if (release.draft) return;
        var tag = release.tag_name || "";
        if (tag === "foxfire") {
          if (!picked.foxfire) picked.foxfire = release;
          return;
        }
        if (!picked.trail && tag.indexOf("-trail.") > -1) picked.trail = release;
        if (!picked.hearth && !release.prerelease && !/foxfire|trail/.test(tag)) picked.hearth = release;
      });
      return picked;
    }

    function releaseVersion(release) {
      var assets = release.assets || [];
      for (var i = 0; i < assets.length; i++) {
        var match = /^Badger-(.+)-\d{9,12}-[a-z]+-arm64-v8a\.apk$/.exec(assets[i].name || "");
        if (match) return match[1];
      }
      return String(release.name || release.tag_name || "").replace(/^Badger\s*/, "");
    }

    function apkAsset(release, abi) {
      var assets = release.assets || [];
      for (var i = 0; i < assets.length; i++) {
        if (String(assets[i].name || "").endsWith("-" + abi + ".apk")) return assets[i];
      }
      return null;
    }

    function formatDate(iso) {
      var date = new Date(iso);
      if (isNaN(date.getTime())) return "";
      var now = new Date();
      var core = date.getMonth() + 1 + "月" + date.getDate() + "日";
      return date.getFullYear() === now.getFullYear() ? core : date.getFullYear() + "年" + core;
    }

    function slimRelease(release) {
      return {
        version: releaseVersion(release),
        updated: formatDate(release.published_at),
        page: release.html_url || GITHUB_RELEASES,
        assets: ABIS.map(function (abi) {
          var asset = apkAsset(release, abi);
          return asset ? { abi: abi, url: asset.browser_download_url } : null;
        }).filter(Boolean)
      };
    }

    function applyChannel(key, slim, failed) {
      var card = cards[key];
      if (!card) return;
      var meta = card.querySelector("[data-dl-meta]");
      var main = card.querySelector("[data-dl-main]");
      var pageLink = card.querySelector("[data-dl-page]");
      var altRow = card.querySelector(".dl-alt");
      var abiLinks = {};
      card.querySelectorAll("[data-dl-abi]").forEach(function (link) {
        abiLinks[link.dataset.dlAbi] = link;
      });

      if (failed || !slim) {
        meta.textContent = !failed && key === "hearth"
          ? "首个正式版尚未发布，可先用 Trail 或 Foxfire。"
          : "未能获取最新版本，请从发布页下载。";
        main.textContent = "前往 GitHub 发布页";
        main.classList.add("is-page");
        delete main.dataset.url;
        main.href = GITHUB_RELEASES;
        Object.keys(abiLinks).forEach(function (abi) { abiLinks[abi].hidden = true; });
        if (altRow) altRow.hidden = true;
        if (pageLink) pageLink.href = GITHUB_RELEASES;
        return;
      }

      meta.textContent = slim.version + " · 更新于 " + slim.updated;
      if (pageLink) pageLink.href = slim.page;
      Object.keys(abiLinks).forEach(function (abi) { abiLinks[abi].hidden = true; });
      var hasAltAbi = false;
      slim.assets.forEach(function (asset) {
        if (asset.abi === "arm64-v8a") return;
        var link = abiLinks[asset.abi];
        if (!link) return;
        link.hidden = false;
        link.dataset.url = asset.url;
        link.href = sourcePrefix() + asset.url;
        hasAltAbi = true;
      });
      if (altRow) altRow.hidden = !hasAltAbi;
      var mainAsset = slim.assets.filter(function (asset) { return asset.abi === "arm64-v8a"; })[0];
      if (mainAsset) {
        main.textContent = "下载 APK（arm64-v8a）";
        main.classList.remove("is-page");
        main.dataset.url = mainAsset.url;
        main.href = sourcePrefix() + mainAsset.url;
      } else {
        main.textContent = "前往发布页";
        main.classList.add("is-page");
        delete main.dataset.url;
        main.href = slim.page;
      }
    }

    function applyAll(data, failed) {
      CHANNELS.forEach(function (key) {
        applyChannel(key, data ? data[key] : null, failed);
      });
    }

    function readCache() {
      try {
        var raw = sessionStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        var entry = JSON.parse(raw);
        if (Date.now() - entry.time > CACHE_TTL_MS) return null;
        return entry.data;
      } catch (error) {
        return null;
      }
    }

    function writeCache(data) {
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data: data }));
      } catch (error) {
        /* 隐私模式等场景写入失败时退回每次弹窗实时拉取 */
      }
    }

    function fetchJson(url) {
      return fetch(url).then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      });
    }

    function ensureReleases() {
      var cached = readCache();
      if (cached) {
        applyAll(cached, false);
        return;
      }
      if (inflight) return;
      var endpoints = "any" in Promise
        ? [RELEASES_API, MIRROR_PREFIX + RELEASES_API].map(function (url) { return fetchJson(url); })
        : [fetchJson(RELEASES_API)];
      inflight = ("any" in Promise ? Promise.any(endpoints) : endpoints[0])
        .then(function (list) {
          var picked = pickReleases(Array.isArray(list) ? list : []);
          var data = {};
          CHANNELS.forEach(function (key) {
            data[key] = picked[key] ? slimRelease(picked[key]) : null;
          });
          writeCache(data);
          applyAll(data, false);
        })
        .catch(function () {
          applyAll(null, true);
        })
        .then(function () {
          inflight = null;
        });
    }

    dlDialog.querySelectorAll(".dl-source-tabs button").forEach(function (button) {
      button.addEventListener("click", function () {
        if (button.dataset.source === source) return;
        source = button.dataset.source;
        dlDialog.querySelectorAll(".dl-source-tabs button").forEach(function (other) {
          other.setAttribute("aria-pressed", String(other.dataset.source === source));
        });
        dlDialog.querySelectorAll("[data-url]").forEach(function (link) {
          link.href = sourcePrefix() + link.dataset.url;
        });
      });
    });

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-dl-open]");
      if (!trigger) return;
      event.preventDefault();
      ensureReleases();
      if (!dlDialog.open) {
        dlDialog.showModal();
        /* 打开后再归零：关闭状态下设置隐藏元素滚动位置不生效 */
        dlDialog.querySelector(".dl-panel").scrollTop = 0;
      }
    });

    dlDialog.querySelector(".dialog-close").addEventListener("click", function () {
      dlDialog.close();
    });

    /* 点击弹窗四周边缘（backdrop）关闭 */
    dlDialog.addEventListener("click", function (event) {
      if (event.target === dlDialog) dlDialog.close();
    });
  })();

  /* ---------- 截图预览弹窗 ---------- */

  const shotDialog = document.getElementById("shot-dialog");

  (function shotLightbox() {
    if (!shotDialog || typeof shotDialog.showModal !== "function") return;

    var shotImg = shotDialog.querySelector("img");
    var lastTrigger = null;

    document.addEventListener("click", function (event) {
      var link = event.target.closest("a.stack-shot");
      if (!link) return;
      event.preventDefault();
      shotImg.src = link.getAttribute("href");
      var inner = link.querySelector("img");
      shotImg.alt = inner ? inner.alt : "";
      lastTrigger = link;
      if (!shotDialog.open) shotDialog.showModal();
    });

    shotDialog.querySelector(".dialog-close").addEventListener("click", function () {
      shotDialog.close();
    });

    /* 点击图片四周（backdrop）关闭 */
    shotDialog.addEventListener("click", function (event) {
      if (event.target === shotDialog) shotDialog.close();
    });

    /* 关闭后把焦点还给触发的链接，键盘用户可以继续 Tab 到下一张 */
    shotDialog.addEventListener("close", function () {
      var active = document.activeElement;
      if (lastTrigger && (active === document.body || shotDialog.contains(active))) lastTrigger.focus();
    });
  })();

  /* ---------- 页脚年份 ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
