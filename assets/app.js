/* ===========================================================
   Guided Reflections — Shared JS
   Header, Footer, Tweaks, Dark mode, Hijri date,
   Search, Bookmarks, WhatsApp FAB.
   Loaded on every page.
   =========================================================== */

(function () {
  /* ---------- Settings (persisted via localStorage) ---------- */
  const STORE_KEY = "gr.prefs";
  const defaults = {
    theme: "light",          // light | dark
    palette: "cream",        // cream | sand | ivory | sage
    type: "humanist",        // humanist | editorial | classical
    density: "comfy",        // cozy | comfy | compact
    hijriOffset: 0,          // -2..+2 days, for moon sighting adjustment
  };
  const prefs = Object.assign({}, defaults, (() => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); }
    catch { return {}; }
  })());
  function savePrefs() { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); }

  function applyPrefs() {
    document.documentElement.setAttribute("data-theme", prefs.theme);
    document.documentElement.setAttribute("data-palette", prefs.palette);
    document.documentElement.setAttribute("data-type", prefs.type);
    document.documentElement.setAttribute("data-density", prefs.density);
    // Apply palette variables
    const palettes = {
      cream:  { bg: "#FAF7F0", muted: "#F2EDE0", green: "#2F4A3A", deep: "#1A2B22", gold: "#B8965A", goldS: "#D4B896", rule: "#E5DDC9" },
      sand:   { bg: "#F5EFE4", muted: "#EAE2D0", green: "#3E5C4A", deep: "#26382E", gold: "#C9A961", goldS: "#E0C586", rule: "#DDD2BA" },
      ivory:  { bg: "#FFFFFF", muted: "#F4F1EA", green: "#1F3A34", deep: "#0F1B18", gold: "#A88044", goldS: "#E8D5A8", rule: "#E9E3D2" },
      sage:   { bg: "#EDE6D6", muted: "#DFD7C3", green: "#5A6B47", deep: "#3A3528", gold: "#B8956A", goldS: "#D9BB8E", rule: "#CFC4A8" },
    };
    const fonts = {
      humanist: { sans: '"Inter Tight","Inter",system-ui,sans-serif', display: '"Fraunces","Cormorant Garamond",Georgia,serif' },
      editorial: { sans: '"Inter Tight","Inter",system-ui,sans-serif', display: '"Cormorant Garamond","Playfair Display",Georgia,serif' },
      classical: { sans: '"Inter Tight",system-ui,sans-serif', display: '"Amiri","EB Garamond",Georgia,serif' },
    };
    if (prefs.theme === "light") {
      const p = palettes[prefs.palette] || palettes.cream;
      document.documentElement.style.setProperty("--bg", p.bg);
      document.documentElement.style.setProperty("--bg-muted", p.muted);
      document.documentElement.style.setProperty("--green", p.green);
      document.documentElement.style.setProperty("--green-deep", p.deep);
      document.documentElement.style.setProperty("--gold", p.gold);
      document.documentElement.style.setProperty("--gold-soft", p.goldS);
      document.documentElement.style.setProperty("--rule", p.rule);
    } else {
      // Reset overrides for dark
      ["--bg","--bg-muted","--green","--green-deep","--gold","--gold-soft","--rule"].forEach(k => document.documentElement.style.removeProperty(k));
    }
    const f = fonts[prefs.type] || fonts.humanist;
    document.documentElement.style.setProperty("--font-sans", f.sans);
    document.documentElement.style.setProperty("--font-display", f.display);
  }
  applyPrefs();

  /* ---------- Hijri date (Umm al-Qura, with offset for moon sighting) ---------- */
  function hijriToday() {
    try {
      const offset = parseInt(prefs.hijriOffset || 0, 10);
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const f = new Intl.DateTimeFormat("en-TN-u-ca-islamic", {
        day: "numeric", month: "long", year: "numeric"
      });
      return f.format(d).replace(/AH$/, "").trim();
    } catch (e) {
      return "";
    }
  }

  /* ---------- Build header & footer ---------- */
  const NAV = [
    { href: "index.html", label: "Home", id: "home" },
    { href: "about.html", label: "About", id: "about" },
    { href: "daily.html", label: "Daily", id: "daily" },
    { href: "iftar.html", label: "Iftar", id: "iftar" },
    { href: "weekend.html", label: "Weekend", id: "weekend" },
    { href: "duas.html", label: "Duas", id: "duas" },
    { href: "products.html", label: "Products", id: "products" },
    { href: "community.html", label: "Community", id: "community" },
  ];

  function relRoot() {
    // Detect if current page is in /pages/ subfolder vs root
    return document.documentElement.dataset.root || (location.pathname.includes("/pages/") ? "../" : "");
  }

  function renderHeader(activeId) {
    const root = relRoot();
    const hijri = hijriToday();
    return `
      <header class="site-header">
        <div class="site-header__row">
          <a href="${root}index.html" class="brand">
            <span class="brand__mark"><img src="${root}assets/gr-logo.jpg" alt="Guided Reflections logo" /></span>
            <span class="brand__name">Guided Reflections<small>For a Good End</small></span>
          </a>
          <nav class="site-nav" id="siteNav">
            ${NAV.map(n => `<a href="${root}${n.href}" class="${n.id === activeId ? 'is-active' : ''}">${n.label}</a>`).join('')}
          </nav>
          <div class="header-actions">
            ${hijri ? `<span class="hijri-pill" title="Hijri date"><span class="moon">☾</span> ${hijri}</span>` : ''}
            <button class="icon-btn" id="searchBtn" aria-label="Search reflections">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            </button>
            <button class="icon-btn" id="themeBtn" aria-label="Toggle dark mode">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" id="themeIcon"></svg>
            </button>
            <button class="icon-btn" id="tweaksBtn" aria-label="Open tweaks">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="3"/><path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24"/></svg>
            </button>
            <button class="icon-btn menu-btn" id="menuBtn" aria-label="Menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  function renderFooter() {
    const root = relRoot();
    return `
      <footer class="site-footer">
        <div class="container">
          <div class="site-footer__grid">
            <div class="site-footer__brand">
              <div class="brand">
                <span class="brand__mark"><img src="${root}assets/gr-logo.jpg" alt="" /></span>
                <span class="brand__name" style="color:#FAF7F0">Guided Reflections<small style="color:#D4B896">For a Good End</small></span>
              </div>
              <p>Reflective content to help us strive for the ultimate goal — a good end.</p>
              <form class="site-footer__signup" onsubmit="event.preventDefault(); window.location.href='mailto:guidedreflections@gmail.com?subject=Subscribe&body=Please add me to your mailing list. My email: ' + encodeURIComponent(this.elements[0].value);">
                <input type="email" placeholder="Email for occasional updates" required />
                <button type="submit">Subscribe</button>
              </form>
            </div>
            <div>
              <h4>Read</h4>
              <ul>
                <li><a href="${root}iftar.html">Iftar Digest</a></li>
                <li><a href="${root}weekend.html">Weekend Series</a></li>
                <li><a href="${root}duas.html">30 in 30 Dua</a></li>
                <li><a href="${root}daily.html">Daily Reflections</a></li>
              </ul>
            </div>
            <div>
              <h4>Connect</h4>
              <ul>
                <li><a href="${root}community.html">Community</a></li>
                <li><a href="${root}products.html">Reflection Box</a></li>
                <li><a href="${root}about.html">About</a></li>
                <li><a href="https://wa.link/n0pscz" target="_blank" rel="noopener">WhatsApp Channel</a></li>
              </ul>
            </div>
            <div>
              <h4>Follow</h4>
              <div class="socials">
                <a href="https://wa.link/n0pscz" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.6 14.2c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.5-1.7-1.6-2-.2-.3 0-.5.1-.7.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 2 3.1 4.9 4.4.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4M12 22a10 10 0 0 1-5.1-1.4L2 22l1.5-4.7A10 10 0 1 1 12 22m0-18a8 8 0 0 0-7 12l.2.4-.9 2.7 2.8-.9.4.2A8 8 0 1 0 12 4"/></svg></a>
                <a href="https://instagram.com/guided_reflection_s" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
                <a href="https://twitter.com/GReflections" target="_blank" rel="noopener" aria-label="X / Twitter"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21l-6.5 7.43L22 22h-6.828l-4.91-6.42L4.6 22H2l6.95-7.94L2 2h6.914l4.45 5.88L18.244 2zm-2.392 18h1.638L7.27 4H5.55l10.302 16z"/></svg></a>
                <a href="https://facebook.com/guidedreflections" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9V15h-2.4v-3h2.4V9.8c0-2.4 1.4-3.8 3.6-3.8 1 0 2.1.2 2.1.2v2.3h-1.2c-1.2 0-1.5.7-1.5 1.5V12h2.6l-.4 3h-2.2v6.9A10 10 0 0 0 22 12"/></svg></a>
                <a href="https://youtube.com/@Guided_Reflections" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 12s0-3.6-.4-5.3a2.7 2.7 0 0 0-1.9-1.9C18.9 4.4 12 4.4 12 4.4s-6.9 0-8.7.4a2.7 2.7 0 0 0-1.9 1.9C1 8.4 1 12 1 12s0 3.6.4 5.3c.2 1 1 1.7 1.9 1.9 1.8.4 8.7.4 8.7.4s6.9 0 8.7-.4a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-5.3.4-5.3M9.7 15.4V8.6l5.8 3.4-5.8 3.4z"/></svg></a>
                <a href="https://open.spotify.com/show/36ZScoSRDXmGna6NrjWmOk" target="_blank" rel="noopener" aria-label="Spotify"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m4.6 14.4c-.2.3-.6.4-.9.2-2.5-1.5-5.7-1.9-9.4-1-.4.1-.7-.1-.8-.5-.1-.4.1-.7.5-.8 4.1-.9 7.6-.5 10.4 1.2.3.2.4.6.2.9m1.2-2.7c-.2.4-.7.5-1.1.3-2.9-1.8-7.3-2.3-10.7-1.3-.4.1-.9-.1-1-.6-.1-.4.1-.9.6-1 4-1.2 8.8-.6 12.1 1.4.4.3.5.8.1 1.2m.1-2.8C14.4 8.8 8.7 8.6 5.4 9.7c-.5.2-1.1-.1-1.3-.7-.2-.5.1-1.1.7-1.3 3.8-1.2 10.1-.9 14 1.4.5.3.7 1 .4 1.5-.3.5-1 .7-1.5.4"/></svg></a>
              </div>
              <p style="margin-top:1rem;font-size:.85rem;color:rgba(250,247,240,.6)">@GReflections / guided_reflection_s</p>
            </div>
          </div>
          <div class="site-footer__bottom">
            <span>© ${new Date().getFullYear()} Guided Reflections. With Eemaan.</span>
            <span><a href="https://linktr.ee/guided_reflections" target="_blank" rel="noopener">linktr.ee/guided_reflections</a></span>
          </div>
        </div>
      </footer>
      <a class="whatsapp-fab" href="https://wa.link/n0pscz" target="_blank" rel="noopener" aria-label="Join WhatsApp Channel">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.6 14.2c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.5-1.7-1.6-2-.2-.3 0-.5.1-.7.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 2 3.1 4.9 4.4.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4M12 22a10 10 0 0 1-5.1-1.4L2 22l1.5-4.7A10 10 0 1 1 12 22m0-18a8 8 0 0 0-7 12l.2.4-.9 2.7 2.8-.9.4.2A8 8 0 1 0 12 4"/></svg>
        <span class="whatsapp-fab__label">Join WhatsApp</span>
      </a>
    `;
  }

  function renderTweaks() {
    return `
      <div class="tweaks-panel" id="tweaksPanel" role="dialog" aria-label="Design tweaks">
        <button class="tweaks-panel__close" id="tweaksClose" aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div class="tweaks-panel__group">
          <h5>Theme</h5>
          <div class="tweaks-row" data-key="theme">
            <button data-val="light">Light</button>
            <button data-val="dark">Dark</button>
          </div>
        </div>
        <div class="tweaks-panel__group">
          <h5>Palette</h5>
          <div class="tweaks-row" data-key="palette">
            <button class="tweaks-swatch" data-val="cream" style="--swatch-color:#2F4A3A" title="Cream + Forest"></button>
            <button class="tweaks-swatch" data-val="sand" style="--swatch-color:#3E5C4A" title="Warm Sand"></button>
            <button class="tweaks-swatch" data-val="ivory" style="--swatch-color:#1F3A34" title="Ivory + Deep Green"></button>
            <button class="tweaks-swatch" data-val="sage" style="--swatch-color:#5A6B47" title="Sage + Earth"></button>
          </div>
        </div>
        <div class="tweaks-panel__group">
          <h5>Typography</h5>
          <div class="tweaks-row" data-key="type">
            <button data-val="humanist">Humanist</button>
            <button data-val="editorial">Editorial</button>
            <button data-val="classical">Classical</button>
          </div>
        </div>
        <div class="tweaks-panel__group">
          <h5>Density</h5>
          <div class="tweaks-row" data-key="density">
            <button data-val="cozy">Cozy</button>
            <button data-val="comfy">Comfy</button>
            <button data-val="compact">Compact</button>
          </div>
        </div>
        <div class="tweaks-panel__group">
          <h5>Hijri date adjustment</h5>
          <p class="tweaks-hint">If your local moon-sighting differs from the calendar, shift the Hijri date by ±days.</p>
          <div class="tweaks-row" data-key="hijriOffset">
            <button data-val="-2">−2</button>
            <button data-val="-1">−1</button>
            <button data-val="0">0</button>
            <button data-val="1">+1</button>
            <button data-val="2">+2</button>
          </div>
          <div class="tweaks-hint" id="hijriPreview" style="margin-top:.5rem;font-style:italic"></div>
        </div>
      </div>
    `;
  }

  /* ---------- Bookmarks ---------- */
  const BOOK_KEY = "gr.bookmarks";
  function bookmarks() {
    try { return JSON.parse(localStorage.getItem(BOOK_KEY) || "[]"); }
    catch { return []; }
  }
  function isBookmarked(id) { return bookmarks().includes(id); }
  function toggleBookmark(id) {
    const b = bookmarks();
    const i = b.indexOf(id);
    if (i >= 0) b.splice(i, 1); else b.push(id);
    localStorage.setItem(BOOK_KEY, JSON.stringify(b));
    return b.includes(id);
  }
  window.GR = window.GR || {};
  window.GR.isBookmarked = isBookmarked;
  window.GR.toggleBookmark = toggleBookmark;
  window.GR.bookmarks = bookmarks;

  /* ---------- Search ---------- */
  let searchIndex = null;
  async function loadIndex() {
    if (searchIndex) return searchIndex;
    const root = relRoot();
    try {
      const [iftar46, iftar47, duas, weekend] = await Promise.all([
        fetch(root + "content/iftar-1446.json").then(r => r.json()),
        fetch(root + "content/iftar-1447.json").then(r => r.json()),
        fetch(root + "content/duas.json").then(r => r.json()),
        fetch(root + "content/weekend.json").then(r => r.json()),
      ]);
      const idx = [];
      iftar46.forEach(d => idx.push({ type: "Iftar Digest 1446 AH", title: `Day ${d.day}: ${d.name}`, sub: d.meaning, body: d.body, href: `${root}iftar.html?year=1446&day=${d.day}` }));
      iftar47.forEach(d => idx.push({ type: "Iftar Digest 1447 AH", title: `Day ${d.day}: ${d.name}`, sub: d.meaning, body: d.body, href: `${root}iftar.html?year=1447&day=${d.day}` }));
      duas.forEach(d => idx.push({ type: "30 in 30 Dua", title: `Day ${d.day}`, sub: d.transliteration, body: d.body, href: `${root}duas.html?day=${d.day}` }));
      weekend.forEach(e => idx.push({ type: "Weekend Series", title: e.title, sub: "", body: e.body, href: `${root}weekend.html?ep=${e.idx}` }));
      searchIndex = idx;
    } catch (e) {
      searchIndex = [];
    }
    return searchIndex;
  }

  function renderSearch() {
    return `
      <div class="search-overlay" id="searchOverlay" role="dialog" aria-label="Search">
        <div class="search-panel">
          <div class="search-panel__input">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            <input id="searchInput" placeholder="Search reflections, duas, episodes…" autofocus />
            <button class="icon-btn" id="searchClose" aria-label="Close" style="border:none;background:transparent;width:auto;height:auto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" style="width:18px;height:18px"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
          </div>
          <div class="search-panel__results" id="searchResults">
            <div class="search-empty">Start typing to search across all content.</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- Wire up ---------- */
  function init(activeId) {
    const headerSlot = document.getElementById("siteHeader");
    const footerSlot = document.getElementById("siteFooter");
    if (headerSlot) headerSlot.outerHTML = renderHeader(activeId);
    if (footerSlot) footerSlot.outerHTML = renderFooter() + renderTweaks() + renderSearch();

    // Theme icon
    function setThemeIcon() {
      const ic = document.getElementById("themeIcon");
      if (!ic) return;
      ic.innerHTML = prefs.theme === "dark"
        ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
    setThemeIcon();

    document.getElementById("themeBtn")?.addEventListener("click", () => {
      prefs.theme = prefs.theme === "dark" ? "light" : "dark";
      savePrefs(); applyPrefs(); setThemeIcon(); syncTweakUI();
    });

    document.getElementById("menuBtn")?.addEventListener("click", () => {
      document.getElementById("siteNav")?.classList.toggle("is-open");
    });

    // Tweaks panel
    const panel = document.getElementById("tweaksPanel");
    document.getElementById("tweaksBtn")?.addEventListener("click", () => panel?.classList.toggle("is-open"));
    document.getElementById("tweaksClose")?.addEventListener("click", () => panel?.classList.remove("is-open"));

    function syncTweakUI() {
      panel?.querySelectorAll(".tweaks-row").forEach(row => {
        const k = row.dataset.key;
        row.querySelectorAll("button").forEach(b => {
          b.classList.toggle("is-active", String(b.dataset.val) === String(prefs[k]));
        });
      });
      // Refresh the hijri pill
      const pill = document.querySelector(".hijri-pill");
      if (pill) {
        const h = hijriToday();
        pill.innerHTML = h ? `<span class="moon">☾</span> ${h}` : "";
      }
      const preview = document.getElementById("hijriPreview");
      if (preview) {
        const off = parseInt(prefs.hijriOffset || 0, 10);
        preview.textContent = "Showing: " + (hijriToday() || "—") + (off ? "  (offset " + (off>0?"+":"") + off + " day" + (Math.abs(off)===1?"":"s") + ")" : "");
      }
    }
    panel?.querySelectorAll(".tweaks-row").forEach(row => {
      const k = row.dataset.key;
      row.querySelectorAll("button").forEach(b => {
        b.addEventListener("click", () => {
          prefs[k] = (k === "hijriOffset") ? parseInt(b.dataset.val, 10) : b.dataset.val;
          savePrefs(); applyPrefs(); setThemeIcon(); syncTweakUI();
        });
      });
    });
    syncTweakUI();

    // Search
    const overlay = document.getElementById("searchOverlay");
    const input = document.getElementById("searchInput");
    const results = document.getElementById("searchResults");

    function openSearch() {
      overlay?.classList.add("is-open");
      setTimeout(() => input?.focus(), 50);
      loadIndex();
    }
    function closeSearch() { overlay?.classList.remove("is-open"); }
    document.getElementById("searchBtn")?.addEventListener("click", openSearch);
    document.getElementById("searchClose")?.addEventListener("click", closeSearch);
    overlay?.addEventListener("click", e => { if (e.target === overlay) closeSearch(); });
    document.addEventListener("keydown", e => {
      if (e.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
      if (e.key === "Escape") closeSearch();
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); openSearch(); }
    });
    input?.addEventListener("input", async () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { results.innerHTML = '<div class="search-empty">Start typing to search across all content.</div>'; return; }
      const idx = await loadIndex();
      const hits = idx.filter(it =>
        (it.title || "").toLowerCase().includes(q) ||
        (it.sub || "").toLowerCase().includes(q) ||
        (it.body || "").toLowerCase().includes(q)
      ).slice(0, 30);
      if (!hits.length) { results.innerHTML = '<div class="search-empty">No matches found.</div>'; return; }
      results.innerHTML = hits.map(h => `
        <a class="search-result" href="${h.href}">
          <div class="search-result__type">${h.type}</div>
          <div class="search-result__title">${h.title}</div>
          ${h.sub ? `<div class="search-result__sub">${h.sub}</div>` : ''}
        </a>
      `).join('');
    });
  }

  window.GR.init = init;
})();
