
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

  document.querySelectorAll("#currentYear, .current-year").forEach(element => {
    element.textContent = currentYear;
  });

  // ==========================================
  // BUSCADOR DE HERRAMIENTAS
  // ==========================================

  const searchInput = document.getElementById("globalSearch");
  const toolCards = document.querySelectorAll(".tool-card[data-search]");
  const emptyMessage = document.getElementById("emptyMessage");

  if (searchInput && toolCards.length > 0) {

    searchInput.addEventListener("input", () => {

      const searchTerm = searchInput.value
        .trim()
        .toLocaleLowerCase("es");

      let visibleCards = 0;

      toolCards.forEach(card => {

        const searchableText = (
          card.dataset.search + " " + card.textContent
        ).toLocaleLowerCase("es");

        const matches = searchableText.includes(searchTerm);

        card.hidden = !matches;

        if (matches) {
          visibleCards++;
        }

      });

      if (emptyMessage) {
        emptyMessage.hidden = visibleCards !== 0;
      }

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
      cookie_path: "/tareaclara/",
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

  function closeCookieBanner() {

    const banner = document.getElementById("cookieBanner");

    if (banner) {
      banner.remove();
    }

  }

  function showCookieBanner() {

    closeCookieBanner();

    const banner = document.createElement("section");

    banner.id = "cookieBanner";
    banner.className = "cookie-banner";

    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Preferencias de cookies");

    banner.innerHTML = `
      <div class="cookie-banner-content">

        <h2>Tu privacidad es importante</h2>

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
          <a href="/tareaclara/cookies.html">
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
            class="cookie-button">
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

    document.body.appendChild(banner);

    const previousConsent = getConsent();

    document.getElementById("analyticsCookies").checked =
      previousConsent?.analytics === true;

    document.getElementById("acceptCookies")
      .addEventListener("click", () => {
        saveConsent(true);
      });

    document.getElementById("rejectCookies")
      .addEventListener("click", () => {
        saveConsent(false);
      });

    document.getElementById("configureCookies")
      .addEventListener("click", () => {

        const preferences =
          document.getElementById("cookiePreferences");

        preferences.hidden = !preferences.hidden;

      });

    document.getElementById("saveCookiePreferences")
      .addEventListener("click", () => {

        const analytics =
          document.getElementById("analyticsCookies").checked;

        saveConsent(analytics);

      });

  }

  // ==========================================
  // ENLACE PARA CAMBIAR PREFERENCIAS
  // ==========================================

  const footerLinks = document.querySelector(
    ".footer-links, .footer"
  );

  const cookieSettings = document.createElement("button");

  cookieSettings.type = "button";
  cookieSettings.id = "cookieSettings";
  cookieSettings.className = "cookie-settings-link";
  cookieSettings.textContent = "Configurar cookies";

  cookieSettings.addEventListener("click", showCookieBanner);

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
