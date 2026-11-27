(function () {
  "use strict";

  var storageKey = "jiaqi-homepage-language";
  var toggle = document.getElementById("language-toggle");
  var nav = document.getElementById("site-nav");
  var navToggle = document.getElementById("nav-toggle");
  var siteMenu = document.getElementById("site-menu");
  var themeStorageKey = "jiaqi-homepage-theme";
  var themeToggle = document.getElementById("theme-toggle");
  var themeToggleLabel = themeToggle ? themeToggle.querySelector(".theme-toggle-label") : null;
  var themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
  var currentLanguage = "en";
  var manualTheme = null;
  var themeLabels = {
    light: { en: "Light", zh: "浅色" },
    dark: { en: "Dark", zh: "深色" }
  };

  if (!toggle) {
    return;
  }

  function getStoredLanguage() {
    try {
      return localStorage.getItem(storageKey);
    } catch (error) {
      return null;
    }
  }

  function storeLanguage(language) {
    try {
      localStorage.setItem(storageKey, language);
    } catch (error) {
      // The toggle still works when local storage is unavailable.
    }
  }

  function getStoredTheme() {
    try {
      var storedTheme = localStorage.getItem(themeStorageKey);
      return storedTheme === "light" || storedTheme === "dark" ? storedTheme : null;
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      // The theme picker still works when local storage is unavailable.
    }
  }

  function updateThemeButtonLabel() {
    if (!themeToggle || !themeToggleLabel) {
      return;
    }

    var currentTheme = manualTheme || (themeMedia.matches ? "dark" : "light");
    var nextTheme = currentTheme === "dark" ? "light" : "dark";
    var labels = themeLabels[currentTheme];
    var nextLabels = themeLabels[nextTheme];
    var isChinese = currentLanguage === "zh";

    themeToggle.dataset.mode = currentTheme;
    themeToggleLabel.dataset.i18nEn = labels.en;
    themeToggleLabel.dataset.i18nZh = labels.zh;
    themeToggleLabel.textContent = isChinese ? labels.zh : labels.en;
    themeToggle.setAttribute(
      "aria-label",
      isChinese ? "切换为" + nextLabels.zh + "模式" : "Switch to " + nextLabels.en + " mode"
    );
    themeToggle.setAttribute(
      "title",
      isChinese ? "切换为" + nextLabels.zh + "模式" : "Switch to " + nextLabels.en + " mode"
    );
  }

  function setTheme(theme, persist) {
    manualTheme = theme === "light" || theme === "dark" ? theme : null;

    if (manualTheme) {
      document.documentElement.setAttribute("data-theme", manualTheme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    updateThemeButtonLabel();

    if (persist && manualTheme) {
      storeTheme(manualTheme);
    }
  }

  function updateNavToggleLabel() {
    if (!nav || !navToggle) {
      return;
    }

    var isOpen = nav.classList.contains("is-open");
    var isChinese = currentLanguage === "zh";
    var label = isOpen
      ? (isChinese ? "关闭导航" : "Close navigation")
      : (isChinese ? "打开导航" : "Open navigation");

    navToggle.setAttribute("aria-label", label);
    navToggle.setAttribute("title", label);
  }

  function setNavOpen(isOpen) {
    if (!nav || !navToggle) {
      return;
    }

    nav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    updateNavToggleLabel();
  }

  function setLanguage(language) {
    var isChinese = language === "zh";
    var nextLanguageLabel = isChinese ? "English" : "中文";
    currentLanguage = language;

    document.documentElement.lang = isChinese ? "zh-CN" : "en";
    document.title = isChinese ? "罗嘉骐 | Jiaqi Luo" : "Jiaqi Luo";

    document.querySelectorAll("[data-i18n-en][data-i18n-zh]").forEach(function (element) {
      element.textContent = isChinese ? element.dataset.i18nZh : element.dataset.i18nEn;
    });

    document.querySelectorAll(".language-content").forEach(function (element) {
      element.hidden = element.dataset.language !== language;
    });

    toggle.textContent = nextLanguageLabel;
    toggle.setAttribute("aria-label", isChinese ? "Switch to English" : "切换为中文");
    toggle.setAttribute("title", isChinese ? "Switch to English" : "切换为中文");
    toggle.setAttribute("aria-pressed", String(isChinese));
    updateNavToggleLabel();
    updateThemeButtonLabel();
  }

  toggle.addEventListener("click", function () {
    var nextLanguage = document.documentElement.lang === "zh-CN" ? "en" : "zh";
    setLanguage(nextLanguage);
    storeLanguage(nextLanguage);
  });

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!nav.classList.contains("is-open"));
    });

    document.addEventListener("click", function (event) {
      if (nav.classList.contains("is-open") && !nav.contains(event.target)) {
        setNavOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setNavOpen(false);
      }
    });

    if (siteMenu) {
      siteMenu.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          setNavOpen(false);
        }
      });
    }

    var desktopQuery = window.matchMedia("(min-width: 48em)");
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", function (event) {
        if (event.matches) {
          setNavOpen(false);
        }
      });
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var currentTheme = manualTheme || (themeMedia.matches ? "dark" : "light");
      setTheme(currentTheme === "dark" ? "light" : "dark", true);
    });

    if (themeMedia.addEventListener) {
      themeMedia.addEventListener("change", function () {
        if (!manualTheme) {
          updateThemeButtonLabel();
        }
      });
    } else if (themeMedia.addListener) {
      themeMedia.addListener(function () {
        if (!manualTheme) {
          updateThemeButtonLabel();
        }
      });
    }
  }

  setTheme(getStoredTheme(), false);
  setLanguage(getStoredLanguage() === "zh" ? "zh" : "en");
})();
