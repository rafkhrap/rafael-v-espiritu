(function () {
  "use strict";

  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeColorMeta = document.getElementById("theme-color-meta");
  const mobileNavQuery = window.matchMedia("(max-width: 1023px)");
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toast = document.getElementById("toast");
  const themeKey = "rve-theme";
  const themeColors = {
    dark: "#080E1B",
    light: "#DCE5F1"
  };
  let toastTimer;
  let themeTransitionTimer;

  function getStoredTheme() {
    try {
      const storedTheme = window.localStorage.getItem(themeKey);
      return storedTheme === "light" || storedTheme === "dark" ? storedTheme : null;
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(themeKey, theme);
    } catch (error) {
      return;
    }
  }

  function getCurrentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function updateThemeUI() {
    const theme = getCurrentTheme();
    const nextTheme = theme === "dark" ? "light" : "dark";
    const label = "Switch to " + nextTheme + " theme";

    if (themeToggle) {
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", themeColors[theme]);
    }
  }

  function applyTheme(theme, animate) {
    if (animate) {
      root.classList.add("theme-transition");
      window.clearTimeout(themeTransitionTimer);
    }

    root.setAttribute("data-theme", theme);
    saveTheme(theme);
    updateThemeUI();

    if (animate) {
      themeTransitionTimer = window.setTimeout(function () {
        root.classList.remove("theme-transition");
      }, 350);
    }
  }

  const storedTheme = getStoredTheme();
  root.setAttribute("data-theme", storedTheme || "dark");
  updateThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(getCurrentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  function setActiveLink(sectionId) {
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + sectionId) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function closeMobileNav(returnFocus) {
    if (!nav || !navToggle) {
      return;
    }

    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");

    if (returnFocus) {
      navToggle.focus();
    }
  }

  function openMobileNav() {
    if (!nav || !navToggle) {
      return;
    }

    nav.classList.add("is-open");
    document.body.classList.add("nav-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Close navigation menu");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      if (navToggle.getAttribute("aria-expanded") === "true") {
        closeMobileNav(false);
        return;
      }

      openMobileNav();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) {
        return;
      }

      if (!nav.contains(event.target) && !navToggle.contains(event.target)) {
        closeMobileNav(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMobileNav(true);
      }
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileNavQuery.matches) {
          closeMobileNav(false);
        }
      });
    });

    const handleNavBreakpointChange = function (event) {
      if (!event.matches) {
        closeMobileNav(false);
      }
    };

    if (typeof mobileNavQuery.addEventListener === "function") {
      mobileNavQuery.addEventListener("change", handleNavBreakpointChange);
    } else if (typeof mobileNavQuery.addListener === "function") {
      mobileNavQuery.addListener(handleNavBreakpointChange);
    }
  }

  function updateHeaderState() {
    if (!header) {
      return;
    }

    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  updateHeaderState();

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  let scrollTicking = false;

  function updateScrollState() {
    updateHeaderState();

    if (sections.length === 0) {
      scrollTicking = false;
      return;
    }

    const activationPoint = window.scrollY + (header ? header.offsetHeight : 0) + 90;
    const pageBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let currentId = sections[0].id;

    sections.forEach(function (section) {
      if (activationPoint >= section.offsetTop) {
        currentId = section.id;
      }
    });

    if (pageBottom) {
      currentId = sections[sections.length - 1].id;
    }

    setActiveLink(currentId);
    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (scrollTicking) {
      return;
    }

    scrollTicking = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScrollState();

  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (reduceMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -50px 0px"
      }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  function showToast(message) {
    if (!toast) {
      return;
    }

    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  function legacyCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    let copied = false;

    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  }

  document.querySelectorAll("[data-copy-email]").forEach(function (button) {
    button.addEventListener("click", async function () {
      const email = button.getAttribute("data-copy-email");

      if (!email) {
        return;
      }

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          showToast("Email copied to clipboard.");
          return;
        } catch (error) {
          if (legacyCopy(email)) {
            showToast("Email copied to clipboard.");
          } else {
            showToast("Could not copy automatically. Email: " + email);
          }
          return;
        }
      }

      if (legacyCopy(email)) {
        showToast("Email copied to clipboard.");
      } else {
        showToast("Could not copy automatically. Email: " + email);
      }
    });
  });

  const yearElement = document.getElementById("current-year");

  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
})();
