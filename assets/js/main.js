const tareaclaraBasePath = new URL("../../", document.currentScript.src).pathname;

document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // CONFIGURACIÓN
  // ==========================================

  const GA_ID = "G-77CSLB9Q16";
  const CONSENT_KEY = "tareaclara_cookie_consent_v1";

  let analyticsLoaded = false;

  window.dataLayer = window.dataLayer || [];

  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  window["ga-disable-" + GA_ID] = true;

  // ==========================================
  // AÑO AUTOMÁTICO
  // ==========================================

  const currentYear = new Date().getFullYear();

  document.querySelectorAll("#currentYear, #current-year, .current-year").forEach(element => {
    element.textContent = currentYear;
  });

  // ==========================================
  // BUSCADOR DE HERRAMIENTAS
  // ==========================================

  const searchInput = document.getElementById("globalSearch");
  const toolCards = document.querySelectorAll(".tool-card[data-search]");
  const emptyMessage = document.getElementById("emptyMessage");

  if (searchInput && toolCards.length > 0) {

    const normalize = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("es");
    searchInput.addEventListener("input", () => {

      const searchTerm = normalize(searchInput.value.trim());

      let visibleCards = 0;

      toolCards.forEach(card => {

        const searchableText = normalize(card.dataset.search + " " + card.textContent);

        const matches = searchableText.includes(searchTerm);

        card.hidden = !matches;

        if (matches) {
          visibleCards++;
        }

      });

      document.querySelectorAll(".tool-group-heading").forEach(heading => {
        let next = heading.nextElementSibling;
        let any = false;
        while (next && !next.classList.contains("tool-group-heading")) {
          any ||= !next.hidden;
          next = next.nextElementSibling;
        }
        heading.hidden = !any;
      });
      if (emptyMessage) {
        emptyMessage.hidden = visibleCards !== 0;
      }

    });
    document.querySelectorAll('.category-card[href^="#"]').forEach(link => {
      link.addEventListener("click", () => {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input"));
      });
    });

  }

  // ==========================================
  // GOOGLE ANALYTICS
  // ==========================================

  function enableAnalytics() {

    window["ga-disable-" + GA_ID] = false;

    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });

    if (analyticsLoaded) return;

    analyticsLoaded = true;

    const script = document.createElement("script");

    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;

    gtag("js", new Date());

    gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_path: tareaclaraBasePath,
      cookie_expires: 15552000,
      cookie_update: false
    });

    document.head.appendChild(script);

  }

  function disableAnalytics() {

    window["ga-disable-" + GA_ID] = true;

    gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });

    // Eliminar cookies analíticas de esta web

   const paths = ["/", "/tareaclara/", "/tareaclara"]

    document.cookie.split(";").forEach(cookie => {

      const name = cookie.split("=")[0].trim();

      if (
        name === "_ga" ||
        name.startsWith("_ga_") ||
        name === "_gid" ||
        name.startsWith("_gat")
      ) {

        paths.forEach(path => {
          document.cookie =
            name + "=; Max-Age=0; Path=" + path;

          document.cookie =
            name + "=; Max-Age=0; Path=" + path +
            "; Domain=" + location.hostname;
        });

      }

    });

  }

  // ==========================================
  // GUARDAR PREFERENCIAS
  // ==========================================

  function getConsent() {

    try {

      const consent = JSON.parse(
        localStorage.getItem(CONSENT_KEY)
      );

      if (!consent) return null;

      const maxAge = 180 * 24 * 60 * 60 * 1000;

      if (
        typeof consent.analytics !== "boolean" ||
        !Number.isFinite(consent.timestamp) ||
        Date.now() - consent.timestamp > maxAge
      ) {

        localStorage.removeItem(CONSENT_KEY);
        return null;

      }

      return consent;

    } catch {
      return null;
    }

  }

  function saveConsent(analytics) {

    const wasLoaded = analyticsLoaded;

    const consent = {
      analytics: analytics,
      timestamp: Date.now()
    };

    let saved = false;

    try {
      localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify(consent)
      );
      saved = true;
    } catch {
      // El almacenamiento puede estar bloqueado.
    }

    if (analytics) {
      enableAnalytics();
    } else {
      disableAnalytics();
    }

    closeCookieBanner();

    if (!analytics && wasLoaded && saved) {
      location.reload();
    }

  }

  // ==========================================
  // BANNER DE COOKIES
  // ==========================================

  let cookieBannerTrigger;

  function closeCookieBanner() {

    const banner = document.getElementById("cookieBanner");

    if (!banner) return;

    const hadFocus = banner.contains(document.activeElement);
    banner.remove();

    if (hadFocus) {
      const focusTarget = cookieBannerTrigger || document.querySelector("main h1");

      if (focusTarget) {
        if (!cookieBannerTrigger) focusTarget.tabIndex = -1;
        focusTarget.focus();
      }
    }

    cookieBannerTrigger = null;

  }

  function showCookieBanner(trigger = null) {

    const existingTitle = document.getElementById("cookieBannerTitle");
    if (trigger) cookieBannerTrigger = trigger;
    if (existingTitle) {
      existingTitle.focus();
      return;
    }

    const banner = document.createElement("section");

    banner.id = "cookieBanner";
    banner.className = "cookie-banner";

    banner.setAttribute("role", "region");
    banner.setAttribute("aria-labelledby", "cookieBannerTitle");

    banner.innerHTML = `
      <div class="cookie-banner-content">

        <h2 id="cookieBannerTitle" tabindex="-1">Tu privacidad es importante</h2>

        <p>
          Utilizamos tecnologías necesarias para el funcionamiento
          de la web. Con tu permiso, también utilizamos Google
          Analytics para conocer cómo se utilizan nuestras
          herramientas y mejorar Tarea Clara.
        </p>

        <p>
          Puedes aceptar, rechazar o configurar las cookies
          analíticas.
          Consulta nuestra
          <a href="${tareaclaraBasePath}cookies.html">
            política de cookies
          </a>.
        </p>

        <div class="cookie-buttons">

          <button type="button" id="acceptCookies"
            class="cookie-button">
            Aceptar
          </button>

          <button type="button" id="rejectCookies"
            class="cookie-button">
            Rechazar
          </button>

          <button type="button" id="configureCookies"
            class="cookie-button" aria-expanded="false"
            aria-controls="cookiePreferences">
            Configurar
          </button>

        </div>

        <div id="cookiePreferences" hidden>

          <h3>Preferencias de privacidad</h3>

          <label class="cookie-option">
            <input type="checkbox" checked disabled>
            Tecnologías necesarias
          </label>

          <label class="cookie-option">
            <input type="checkbox" id="analyticsCookies">
            Cookies analíticas
          </label>

          <button type="button" id="saveCookiePreferences"
            class="cookie-button">
            Guardar preferencias
          </button>

        </div>

      </div>
    `;

    document.body.prepend(banner);

    const previousConsent = getConsent();
    const analyticsCookies = banner.querySelector("#analyticsCookies");
    const configureCookies = banner.querySelector("#configureCookies");
    const preferences = banner.querySelector("#cookiePreferences");

    analyticsCookies.checked = previousConsent?.analytics === true;

    document.getElementById("acceptCookies")
      .addEventListener("click", () => {
        saveConsent(true);
      });

    document.getElementById("rejectCookies")
      .addEventListener("click", () => {
        saveConsent(false);
      });

    configureCookies.addEventListener("click", () => {
      const expanded = preferences.hidden;
      preferences.hidden = !expanded;
      configureCookies.setAttribute("aria-expanded", String(expanded));
      (expanded ? analyticsCookies : configureCookies).focus();
    });

    document.getElementById("saveCookiePreferences")
      .addEventListener("click", () => {

        saveConsent(analyticsCookies.checked);

      });

    if (trigger) {
      banner.querySelector("#cookieBannerTitle").focus();
    }

  }

  // ==========================================
  // ENLACE PARA CAMBIAR PREFERENCIAS
  // ==========================================

  const footerLinks = document.querySelector(".footer-links")
    || document.querySelector(".footer-bottom, .footer, .site-footer");

  const cookieSettings = document.createElement("button");

  cookieSettings.type = "button";
  cookieSettings.id = "cookieSettings";
  cookieSettings.className = "cookie-settings-link";
  cookieSettings.textContent = "Configurar cookies";

  cookieSettings.addEventListener("click", () => showCookieBanner(cookieSettings));

  if (footerLinks) {
    footerLinks.appendChild(cookieSettings);
  } else {
    document.body.appendChild(cookieSettings);
  }

  // ==========================================
  // INICIALIZACIÓN DEL CONSENTIMIENTO
  // ==========================================

  const consent = getConsent();

  if (!consent) {

    showCookieBanner();

  } else if (consent.analytics === true) {

    enableAnalytics();

  } else {

    disableAnalytics();

  }

});
