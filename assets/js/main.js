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

  /* ---------- 页脚年份 ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
