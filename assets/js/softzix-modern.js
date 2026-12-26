/* Softzix minimal redesign — lightweight interactions (no jQuery / Bootstrap) */
(function () {
  "use strict";
  var doc = document;

  function backdrop(cls) {
    var b = doc.createElement("div");
    b.className = cls;
    doc.body.appendChild(b);
    return b;
  }

  /* Mobile slide-over drawer built from the existing nav#main-nav markup */

  /* Keep desktop dropdowns inside the viewport */
  function initDropdownClamp() {
    doc.querySelectorAll('li.sbmenu').forEach(function (li) {
      var dd = li.querySelector(':scope > .nx-dropdown');
      if (!dd) return;
      function clamp() {
        if (window.innerWidth <= 1100) return;
        dd.style.marginLeft = '0px';
        var r = dd.getBoundingClientRect();
        var shift = 0;
        if (r.right > window.innerWidth - 16) shift = window.innerWidth - 16 - r.right;
        if (r.left + shift < 16) shift = 16 - r.left;
        if (shift) dd.style.marginLeft = shift + 'px';
      }
      li.addEventListener('mouseenter', clamp);
      li.addEventListener('focusin', clamp);
    });
  }

  function initDrawer() {
    var nav = doc.getElementById("main-nav");
    var toggles = doc.querySelectorAll("a.toggle");
    if (!nav || !toggles.length) return;
    if (nav.parentElement !== doc.body) doc.body.appendChild(nav); /* escape header backdrop-filter containing block */
    var bd = backdrop("m-backdrop");
    var close = doc.createElement("button");
    close.type = "button";
    close.className = "m-close";
    close.setAttribute("aria-label", "Close menu");
    close.innerHTML = "&times;";
    nav.appendChild(close);
    nav.querySelectorAll("li").forEach(function (li) {
      if (li.querySelector(":scope > ul")) li.classList.add("has-sub");
    });
    nav.addEventListener("click", function (e) {
      var a = e.target.closest("li.has-sub > a");
      if (a && (a.getAttribute("href") === "#" || !a.getAttribute("href"))) {
        e.preventDefault();
        a.parentElement.classList.toggle("expanded");
      }
    });
    function open() { nav.classList.add("open"); bd.classList.add("open"); doc.body.style.overflow = "hidden"; }
    function shut() { nav.classList.remove("open"); bd.classList.remove("open"); doc.body.style.overflow = ""; }
    toggles.forEach(function (t) { t.addEventListener("click", function (e) { e.preventDefault(); open(); }); });
    close.addEventListener("click", shut);
    bd.addEventListener("click", shut);
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
  }

  /* Quote / contact side panel (existing #offcanvasExample markup) */
  function initQuotePanel() {
    var panel = doc.getElementById("offcanvasExample");
    if (!panel) return;
    var bd = backdrop("sz-backdrop");
    function open() { panel.classList.add("open"); bd.classList.add("open"); doc.body.style.overflow = "hidden"; }
    function shut() { panel.classList.remove("open"); bd.classList.remove("open"); doc.body.style.overflow = ""; if (location.hash === "#offcanvasExample") history.replaceState(null, "", location.pathname + location.search); }
    doc.addEventListener("click", function (e) {
      var a = e.target.closest('a[href="#offcanvasExample"]');
      if (a) { e.preventDefault(); open(); return; }
      if (e.target.closest("#offcanvasExample .btn-close")) { e.preventDefault(); shut(); }
    });
    bd.addEventListener("click", shut);
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
  }

  /* Hero rotating headline (same phrases as the live site) */
  function initHero() {
    var textEl = doc.getElementById("changingText");
    if (!textEl) return;
    var texts = [
      "Fintech Solutions Provider",
      "Travel Portal Development Company",
      "On-Demand Solutions Provider",
      "EdTech Solutions Provider",
      "E-commerce Solutions Provider",
      "Startup Solutions Provider",
      "Digital Marketing Provider"
    ];
    var images = doc.querySelectorAll(".hero-img");
    var textIndex = 0, charIndex = 0, isPaused = false;
    var box = doc.querySelector(".hero-images");
    if (box) {
      box.addEventListener("mouseenter", function () { isPaused = true; });
      box.addEventListener("mouseleave", function () { isPaused = false; });
    }
    function typeText() {
      images.forEach(function (img) { img.classList.remove("active"); });
      if (images[textIndex]) images[textIndex].classList.add("active");
      (function typeLetter() {
        if (charIndex < texts[textIndex].length) {
          textEl.textContent += texts[textIndex].charAt(charIndex);
          charIndex++;
          setTimeout(typeLetter, 80);
        } else {
          setTimeout(wait, 2200);
        }
      })();
    }
    function wait() {
      if (isPaused) { setTimeout(wait, 500); return; }
      (function erase() {
        if (charIndex > 0) {
          charIndex--;
          textEl.textContent = texts[textIndex].substring(0, charIndex);
          setTimeout(erase, 30);
        } else {
          textIndex = (textIndex + 1) % texts.length;
          typeText();
        }
      })();
    }
    typeText();
  }

  /* Demo side panel: wire "Next" button if the inline script exposes goToStep */
  function initDemo() {
    var panel = doc.getElementById("demoSidePanel");
    if (!panel) return;
    var next = panel.querySelector("#step-1 button");
    if (next && !next.getAttribute("onclick")) {
      next.addEventListener("click", function () { if (window.goToStep) window.goToStep(2); });
    }
    panel.querySelectorAll(".time-slot").forEach(function (b) {
      if (!b.getAttribute("onclick")) b.addEventListener("click", function () { if (window.selectTime) window.selectTime(b); });
    });
    var done = panel.querySelector("#step-3 button");
    var closeBtn = doc.getElementById("closePanel");
    if (done && closeBtn) done.addEventListener("click", function () { closeBtn.click(); });
  }

  /* Contact page: show software/API selects based on requirement (progressive enhancement only if hidden) */
  function initActive() {
    var current = window.location.pathname.split("/").pop() || "index.html";
    doc.querySelectorAll(".nav-list a.menu-links").forEach(function (link) {
      if (link.getAttribute("href") === current) link.classList.add("active-menu");
    });
  }

  function initAlt() {
    doc.querySelectorAll("img:not([alt])").forEach(function (img) { img.setAttribute("alt", ""); });
  }

  /* Social icon glyphs: anchors that are empty get an accessible label (icons come from Font Awesome classes already present) */
  doc.addEventListener("DOMContentLoaded", function () {
    initDrawer();
    initDropdownClamp();
    initQuotePanel();
    initHero();
    initDemo();
    initActive();
    initAlt();
  });
})();
