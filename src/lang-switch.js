// src/lang-switch.js
// Selector de idioma del header (mundito + ES/EN). Al hacer clic se abre el menú
// y cada opción lleva a la MISMA página en ese idioma.
// No hace falta mantener ninguna lista: lee las etiquetas
//   <link rel="alternate" hreflang="es|en" href="...">
// que ya tiene cada página en el <head> (las mismas que usa Google).
// Si una página no tiene versión en el otro idioma, lleva al inicio de ese idioma.

function rutaDe(hreflang) {
  const link = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
  if (!link) return null;
  try {
    const u = new URL(link.getAttribute("href"), location.origin);
    return u.pathname;
  } catch (e) {
    return null;
  }
}

export function initLangSwitch() {
  const links = document.querySelectorAll("[data-lang-link]");
  if (!links.length) return;

  const esIngles = document.documentElement.lang.startsWith("en");
  const hash = location.hash || "";
  const rutas = {
    es: rutaDe("es"),
    en: rutaDe("en"),
  };
  const destino = (lang) => (rutas[lang] ? rutas[lang] + hash : lang === "en" ? "/en/" : "/");
  const recordar = (lang) => () => {
    try { localStorage.setItem("lang", lang); } catch (e) {}
  };

  // Opciones del menú (Español / English)
  links.forEach((a) => {
    const lang = a.getAttribute("data-lang-link");
    const actual = (lang === "en") === esIngles;
    a.classList.toggle("is-current", actual);
    if (actual) {
      a.setAttribute("aria-current", "true");
      a.setAttribute("href", location.pathname + hash);
    } else {
      a.setAttribute("href", destino(lang));
    }
    a.addEventListener("click", recordar(lang));
  });

  // Código del idioma actual al lado del planeta (ES / EN)
  document.querySelectorAll("[data-lang-current]").forEach((el) => {
    el.textContent = esIngles ? "EN" : "ES";
  });

  // Menú desplegable: clic en el planeta -> se abre la lista de idiomas
  const menus = document.querySelectorAll("[data-lang-menu]");
  const cerrarTodos = (salvo) => {
    menus.forEach((m) => {
      if (m === salvo) return;
      const b = m.querySelector(".lang-menu__btn");
      const p = m.querySelector(".lang-menu__panel");
      if (p) p.hidden = true;
      if (b) b.setAttribute("aria-expanded", "false");
    });
  };
  menus.forEach((m) => {
    const btn = m.querySelector(".lang-menu__btn");
    const panel = m.querySelector(".lang-menu__panel");
    if (!btn || !panel || btn.dataset.bound === "1") return;
    btn.dataset.bound = "1";
    btn.setAttribute("aria-label", esIngles ? "Change language" : "Cambiar idioma");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const abrir = panel.hidden;
      cerrarTodos(m);
      panel.hidden = !abrir;
      btn.setAttribute("aria-expanded", String(abrir));
      if (abrir) panel.querySelector(".lang-menu__item:not(.is-current)")?.focus({ preventScroll: true });
    });
  });
  document.addEventListener("click", (e) => {
    if (![...menus].some((m) => m.contains(e.target))) cerrarTodos();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarTodos();
  });
}
