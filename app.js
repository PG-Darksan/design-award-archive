/* ==========================================================================
   DESIGN AWARD CHRONICLE — Application Logic
   年別展示アーカイブ・絞り込み・詳細モーダル・5大アワードガイド・目利きクイズ
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.DESIGN_ARCHIVE_DATA;
  if (!DATA) return;

  const { AWARDS, CATEGORIES, ERAS, YEAR_THEMES, WORKS, QUIZ_POOL } = DATA;

  const STORAGE_THEME = "design_award_theme_v1";
  const STORAGE_BOOKMARKS = "design_award_bookmarks_v1";
  const STORAGE_ADMIRE = "design_award_admire_v1";

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  const state = {
    query: "",
    award: "all",
    era: "all",
    year: "all",
    category: "all",
    sort: "year-desc",
    view: "yearly",
    bookmarkOnly: false,
    bookmarks: loadJsonSet(STORAGE_BOOKMARKS),
    admires: loadJsonMap(STORAGE_ADMIRE),
    activeWorkId: null,
    lastFocusedEl: null
  };

  /* ------------------------------------------------------------------------
     Storage Helpers
     ------------------------------------------------------------------------ */
  function loadJsonSet(key) {
    try {
      const raw = JSON.parse(window.localStorage.getItem(key) || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveJsonSet(key, set) {
    try {
      window.localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  function loadJsonMap(key) {
    try {
      const raw = JSON.parse(window.localStorage.getItem(key) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch (_) {
      return {};
    }
  }

  function saveJsonMap(key, obj) {
    try {
      window.localStorage.setItem(key, JSON.stringify(obj));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     Swiss-Modernist Category Specimen SVGs
     ------------------------------------------------------------------------ */
  function getSpecimenSvg(category, awardId) {
    const accent = (AWARDS[awardId] && AWARDS[awardId].color) || "var(--accent)";
    switch (category) {
      case "product":
        return `
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="16" y="24" width="88" height="72" rx="10" stroke="currentColor" stroke-width="1.6" opacity="0.28"/>
            <circle cx="52" cy="60" r="22" stroke="currentColor" stroke-width="1.8" opacity="0.45"/>
            <circle cx="52" cy="60" r="11" stroke="${accent}" stroke-width="2.2"/>
            <circle cx="88" cy="40" r="5" fill="${accent}"/>
            <line x1="82" y1="58" x2="94" y2="58" stroke="currentColor" stroke-width="1.6" opacity="0.35"/>
            <line x1="82" y1="66" x2="94" y2="66" stroke="currentColor" stroke-width="1.6" opacity="0.35"/>
            <line x1="82" y1="74" x2="94" y2="74" stroke="currentColor" stroke-width="1.6" opacity="0.35"/>
          </svg>`;
      case "mobility":
        return `
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M14 74 C22 46, 46 34, 78 36 C95 37, 104 49, 108 74" stroke="currentColor" stroke-width="1.8" opacity="0.4"/>
            <line x1="10" y1="74" x2="110" y2="74" stroke="currentColor" stroke-width="1.6" opacity="0.28"/>
            <circle cx="34" cy="76" r="14" stroke="currentColor" stroke-width="1.8" opacity="0.45"/>
            <circle cx="34" cy="76" r="5" fill="${accent}"/>
            <circle cx="88" cy="76" r="14" stroke="currentColor" stroke-width="1.8" opacity="0.45"/>
            <circle cx="88" cy="76" r="5" stroke="${accent}" stroke-width="2.2"/>
            <path d="M36 52 H84" stroke="${accent}" stroke-width="2" stroke-dasharray="4 4"/>
          </svg>`;
      case "architecture":
        return `
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="18" y="34" width="84" height="62" stroke="currentColor" stroke-width="1.6" opacity="0.32"/>
            <line x1="12" y1="96" x2="108" y2="96" stroke="currentColor" stroke-width="1.8" opacity="0.45"/>
            <line x1="42" y1="34" x2="42" y2="96" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
            <line x1="68" y1="34" x2="68" y2="96" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
            <path d="M18 34 L60 14 L102 34" stroke="${accent}" stroke-width="2.2"/>
            <rect x="48" y="64" width="14" height="32" fill="${accent}" opacity="0.22"/>
            <circle cx="85" cy="54" r="7" stroke="${accent}" stroke-width="2"/>
          </svg>`;
      case "medical":
        return `
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="60" cy="60" r="38" stroke="currentColor" stroke-width="1.6" opacity="0.28"/>
            <circle cx="60" cy="60" r="24" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.35"/>
            <path d="M60 36 V84 M36 60 H84" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="60" cy="60" r="5" fill="var(--surface)" stroke="${accent}" stroke-width="2"/>
          </svg>`;
      case "social":
        return `
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="44" cy="54" r="24" stroke="currentColor" stroke-width="1.7" opacity="0.38"/>
            <circle cx="76" cy="54" r="24" stroke="${accent}" stroke-width="2"/>
            <circle cx="60" cy="78" r="22" stroke="currentColor" stroke-width="1.6" opacity="0.3"/>
            <circle cx="60" cy="60" r="4.5" fill="${accent}"/>
          </svg>`;
      case "craft":
      default:
        return `
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M24 88 C24 44, 44 28, 60 28 C76 28, 96 44, 96 88" stroke="currentColor" stroke-width="1.8" opacity="0.4"/>
            <path d="M36 88 C36 58, 48 46, 60 46 C72 46, 84 58, 84 88" stroke="${accent}" stroke-width="2.2"/>
            <line x1="18" y1="88" x2="102" y2="88" stroke="currentColor" stroke-width="1.6" opacity="0.32"/>
            <circle cx="60" cy="28" r="5" fill="${accent}"/>
          </svg>`;
    }
  }

  /* ------------------------------------------------------------------------
     Toast Feedback
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = window.localStorage.getItem(STORAGE_THEME);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");
    applyTheme(initial);

    const btn = document.getElementById("theme-toggle-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          window.localStorage.setItem(STORAGE_THEME, next);
        } catch (_) {}
      });
    }
  }

  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    const sun = document.getElementById("theme-icon-sun");
    const moon = document.getElementById("theme-icon-moon");
    if (sun && moon) {
      sun.toggleAttribute("hidden", mode === "dark");
      moon.toggleAttribute("hidden", mode !== "dark");
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", mode === "dark" ? "#121210" : "#f6f4ef");
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Nav
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const btn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-nav-drawer");
    if (!btn || !drawer) return;

    btn.addEventListener("click", () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Hero Metrics & Distinct Years
     ------------------------------------------------------------------------ */
  const distinctYearsDesc = Array.from(new Set(WORKS.map((w) => w.year))).sort((a, b) => b - a);

  function initHeroMetrics() {
    const worksEl = document.getElementById("metric-total-works");
    const yearsEl = document.getElementById("metric-total-years");
    if (worksEl) worksEl.textContent = String(WORKS.length);
    if (yearsEl) yearsEl.textContent = String(distinctYearsDesc.length);
  }

  function getEraForYear(year) {
    return ERAS.find((e) => year >= e.min && year <= e.max) || ERAS[ERAS.length - 1];
  }

  /* ------------------------------------------------------------------------
     Year Rail Rendering
     ------------------------------------------------------------------------ */
  function renderYearRail() {
    const rail = document.getElementById("year-rail");
    if (!rail) return;

    const chips = [
      `<button type="button" class="year-chip ${state.year === "all" ? "is-active" : ""}" data-year="all">全年 (${distinctYearsDesc.length})</button>`
    ];

    distinctYearsDesc.forEach((yr) => {
      const active = String(state.year) === String(yr);
      chips.push(
        `<button type="button" class="year-chip ${active ? "is-active" : ""}" data-year="${yr}">${yr}</button>`
      );
    });

    rail.innerHTML = chips.join("");
  }

  /* ------------------------------------------------------------------------
     Filtering & Sorting
     ------------------------------------------------------------------------ */
  function getFilteredWorks() {
    const q = state.query.trim().toLowerCase();
    const activeEra = state.era !== "all" ? ERAS.find((e) => e.id === state.era) : null;

    const filtered = WORKS.filter((w) => {
      if (state.award !== "all" && w.award !== state.award) return false;
      if (state.category !== "all" && w.category !== state.category) return false;
      if (state.year !== "all" && String(w.year) !== String(state.year)) return false;
      if (activeEra && (w.year < activeEra.min || w.year > activeEra.max)) return false;
      if (state.bookmarkOnly && !state.bookmarks.has(w.id)) return false;

      if (q) {
        const awardMeta = AWARDS[w.award];
        const catMeta = CATEGORIES[w.category];
        const haystack = [
          w.title,
          w.creator,
          w.designer,
          w.rank,
          w.summary,
          w.innovation,
          w.country,
          String(w.year),
          awardMeta ? awardMeta.name : "",
          awardMeta ? awardMeta.en : "",
          catMeta ? catMeta.label : "",
          ...(w.tags || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (a.year !== b.year) {
        return state.sort === "year-asc" ? a.year - b.year : b.year - a.year;
      }
      if (a.isGrand !== b.isGrand) return a.isGrand ? -1 : 1;
      return a.code.localeCompare(b.code);
    });

    return filtered;
  }

  function hasActiveFilters() {
    return (
      state.query.trim() !== "" ||
      state.award !== "all" ||
      state.era !== "all" ||
      state.year !== "all" ||
      state.category !== "all" ||
      state.bookmarkOnly
    );
  }

  /* ------------------------------------------------------------------------
     Render Work Card HTML
     ------------------------------------------------------------------------ */
  function renderWorkCard(w, showInlineYear) {
    const award = AWARDS[w.award];
    const cat = CATEGORIES[w.category];
    const isSaved = state.bookmarks.has(w.id);

    return `
      <article class="work-card" data-work-id="${escapeHtml(w.id)}">
        <div class="work-plate">
          <div class="work-plate-bg-svg">${getSpecimenSvg(w.category, w.award)}</div>
          <div class="work-plate-top">
            <span class="award-badge" data-award="${escapeHtml(w.award)}">${escapeHtml(award ? award.short : w.award)}</span>
            <span class="work-catalog-code tabular">${escapeHtml(w.code)}</span>
          </div>
          <div class="work-plate-bottom">
            <span class="work-rank-pill ${w.isGrand ? "is-grand" : ""}">${escapeHtml(w.rank)}</span>
          </div>
        </div>

        <div class="work-body">
          <div class="work-meta-line">
            <span>${showInlineYear ? `<span class="work-year-inline tabular">${w.year}</span> · ` : ""}${escapeHtml(cat ? cat.short : "")}</span>
            <span>${escapeHtml(w.country)}</span>
          </div>
          <h3 class="work-title">${escapeHtml(w.title)}</h3>
          <p class="work-creator">${escapeHtml(w.creator)}</p>
          <p class="work-summary">${escapeHtml(w.summary)}</p>
          <div class="work-tags">
            ${(w.tags || []).slice(0, 3).map((t) => `<span class="work-tag">#${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="work-footer">
            <button type="button" class="work-read-more" data-open-card="${escapeHtml(w.id)}" style="border:none; background:transparent; padding:0;">詳細・審査の視点を見る →</button>
            <button
              type="button"
              class="bookmark-mini-btn ${isSaved ? "is-saved" : ""}"
              data-bookmark-id="${escapeHtml(w.id)}"
              aria-label="${isSaved ? "お気に入りから外す" : "お気に入りに保存"}"
              aria-pressed="${isSaved ? "true" : "false"}"
            >
              ${isSaved ? "★ 保存済" : "☆ 保存"}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     Render Archive Stage (Year-by-Year Chapters or Flat Grid)
     ------------------------------------------------------------------------ */
  function renderArchive() {
    const stage = document.getElementById("archive-stage");
    const empty = document.getElementById("empty-state");
    const countEl = document.getElementById("results-count");
    const resetBtn = document.getElementById("reset-all-btn");
    const bookmarkCountEl = document.getElementById("bookmark-count-badge");

    if (bookmarkCountEl) bookmarkCountEl.textContent = String(state.bookmarks.size);
    if (resetBtn) resetBtn.hidden = !hasActiveFilters();

    const list = getFilteredWorks();

    if (countEl) {
      const yearsMatched = new Set(list.map((w) => w.year)).size;
      countEl.innerHTML = `表示中：<strong>${list.length}</strong>件 ／ <strong>${yearsMatched}</strong>年分（全${WORKS.length}作品）`;
    }

    if (!stage || !empty) return;

    if (list.length === 0) {
      stage.innerHTML = "";
      empty.hidden = false;
      return;
    }

    empty.hidden = true;

    if (state.view === "grid") {
      stage.innerHTML = `<div class="flat-cards-grid">${list.map((w) => renderWorkCard(w, true)).join("")}</div>`;
      return;
    }

    // Group by year while preserving sorted order
    const yearOrder = [];
    const groups = new Map();
    list.forEach((w) => {
      if (!groups.has(w.year)) {
        groups.set(w.year, []);
        yearOrder.push(w.year);
      }
      groups.get(w.year).push(w);
    });

    const chaptersHtml = yearOrder
      .map((yr) => {
        const items = groups.get(yr);
        const era = getEraForYear(yr);
        const themeText = YEAR_THEMES[yr] || `${yr}年の代表的なデザイン賞受賞作品`;
        return `
          <section class="year-chapter" id="year-${yr}" aria-label="${yr}年の受賞作品">
            <div class="year-chapter-rail">
              <h3 class="year-numeral tabular">${yr}</h3>
              <span class="year-era-tag">${escapeHtml(era.span)}</span>
              <p class="year-theme">${escapeHtml(themeText)}</p>
              <span class="year-count-badge tabular">${items.length} WORKS</span>
            </div>
            <div class="year-cards-grid">
              ${items.map((w) => renderWorkCard(w, false)).join("")}
            </div>
          </section>
        `;
      })
      .join("");

    stage.innerHTML = `<div class="years-container">${chaptersHtml}</div>`;
  }

  /* ------------------------------------------------------------------------
     Sync Control UI State
     ------------------------------------------------------------------------ */
  function syncControlsUI() {
    document.querySelectorAll("#award-filter-group .pill-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.award === state.award);
    });

    document.querySelectorAll("#era-filter-group .pill-btn[data-era]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.era === state.era);
    });

    const bmBtn = document.getElementById("bookmark-only-btn");
    if (bmBtn) bmBtn.classList.toggle("is-active", state.bookmarkOnly);

    const catSel = document.getElementById("category-select");
    if (catSel) catSel.value = state.category;

    const sortSel = document.getElementById("sort-select");
    if (sortSel) sortSel.value = state.sort;

    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("search-clear-btn");
    if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
    if (clearBtn) clearBtn.hidden = state.query.length === 0;

    document.querySelectorAll(".view-switch-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === state.view);
    });

    renderYearRail();
  }

  function resetAllFilters() {
    state.query = "";
    state.award = "all";
    state.era = "all";
    state.year = "all";
    state.category = "all";
    state.bookmarkOnly = false;
    syncControlsUI();
    renderArchive();
  }

  /* ------------------------------------------------------------------------
     Bind Archive Controls & Interactions
     ------------------------------------------------------------------------ */
  function initControls() {
    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("search-clear-btn");

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.query = e.target.value;
        if (clearBtn) clearBtn.hidden = state.query.length === 0;
        renderArchive();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        clearBtn.hidden = true;
        renderArchive();
      });
    }

    const catSel = document.getElementById("category-select");
    if (catSel) {
      catSel.addEventListener("change", (e) => {
        state.category = e.target.value;
        renderArchive();
      });
    }

    const sortSel = document.getElementById("sort-select");
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        state.sort = e.target.value;
        renderArchive();
      });
    }

    document.querySelectorAll(".view-switch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        syncControlsUI();
        renderArchive();
      });
    });

    const awardGroup = document.getElementById("award-filter-group");
    if (awardGroup) {
      awardGroup.addEventListener("click", (e) => {
        const btn = e.target.closest(".pill-btn[data-award]");
        if (!btn) return;
        state.award = btn.dataset.award;
        syncControlsUI();
        renderArchive();
      });
    }

    const eraGroup = document.getElementById("era-filter-group");
    if (eraGroup) {
      eraGroup.addEventListener("click", (e) => {
        const eraBtn = e.target.closest(".pill-btn[data-era]");
        if (eraBtn) {
          state.era = eraBtn.dataset.era;
          state.year = "all";
          syncControlsUI();
          renderArchive();
          return;
        }
        const bmBtn = e.target.closest("#bookmark-only-btn");
        if (bmBtn) {
          state.bookmarkOnly = !state.bookmarkOnly;
          syncControlsUI();
          renderArchive();
        }
      });
    }

    const yearRail = document.getElementById("year-rail");
    if (yearRail) {
      yearRail.addEventListener("click", (e) => {
        const chip = e.target.closest(".year-chip[data-year]");
        if (!chip) return;
        const val = chip.dataset.year;
        state.year = state.year === val && val !== "all" ? "all" : val;
        if (state.year !== "all") state.era = "all";
        syncControlsUI();
        renderArchive();
      });
    }

    // Hero Quick Year Jump buttons
    document.querySelectorAll(".quick-year-btn[data-jump-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const yr = btn.dataset.jumpYear;
        // Reset conflicting filters and jump straight into that year's section in yearly view
        state.query = "";
        state.award = "all";
        state.era = "all";
        state.category = "all";
        state.bookmarkOnly = false;
        state.year = "all";
        state.view = "yearly";
        syncControlsUI();
        renderArchive();

        const targetEl = document.getElementById(`year-${yr}`);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          showToast(`${yr}年の展示セクションへ移動しました`);
        }
      });
    });

    // Random masterpiece button
    const randomBtn = document.getElementById("hero-random-btn");
    if (randomBtn) {
      randomBtn.addEventListener("click", () => {
        const pick = WORKS[Math.floor(Math.random() * WORKS.length)];
        if (pick) openWorkModal(pick.id, randomBtn);
      });
    }

    // Reset buttons
    const resetAllBtn = document.getElementById("reset-all-btn");
    const emptyResetBtn = document.getElementById("empty-reset-btn");
    if (resetAllBtn) resetAllBtn.addEventListener("click", resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    // Card clicks & bookmark clicks via event delegation
    const stage = document.getElementById("archive-stage");
    if (stage) {
      stage.addEventListener("click", (e) => {
        const bmBtn = e.target.closest("[data-bookmark-id]");
        if (bmBtn) {
          e.stopPropagation();
          toggleBookmark(bmBtn.dataset.bookmarkId);
          return;
        }
        const card = e.target.closest(".work-card[data-work-id]");
        if (card) {
          openWorkModal(card.dataset.workId, card);
        }
      });

      stage.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest(".work-card[data-work-id]");
        if (card && !e.target.closest("button")) {
          e.preventDefault();
          openWorkModal(card.dataset.workId, card);
        }
      });
    }
  }

  function toggleBookmark(workId) {
    if (state.bookmarks.has(workId)) {
      state.bookmarks.delete(workId);
      showToast("お気に入りから削除しました");
    } else {
      state.bookmarks.add(workId);
      showToast("★ お気に入りに保存しました");
    }
    saveJsonSet(STORAGE_BOOKMARKS, state.bookmarks);
    renderArchive();
    if (state.activeWorkId === workId) {
      updateModalBookmarkBtn(workId);
    }
  }

  /* ------------------------------------------------------------------------
     5 Major Awards Comparison Grid (#awards-guide-grid)
     ------------------------------------------------------------------------ */
  function renderAwardsGuide() {
    const grid = document.getElementById("awards-guide-grid");
    if (!grid) return;

    const order = ["gda", "reddot", "if", "idea", "mainichi"];
    grid.innerHTML = order
      .map((id) => {
        const a = AWARDS[id];
        const count = WORKS.filter((w) => w.award === id).length;
        return `
          <article class="award-guide-card">
            <div class="award-guide-top">
              <div class="award-monogram" style="background:${a.bg}; color:${a.color};">${escapeHtml(a.monogram)}</div>
              <span class="award-est tabular">EST. ${escapeHtml(a.established)} · ${escapeHtml(a.country)}</span>
            </div>
            <h3 class="award-guide-name">${escapeHtml(a.name)}</h3>
            <p class="award-guide-en">${escapeHtml(a.en)}</p>
            <p class="award-guide-desc">${escapeHtml(a.desc)}</p>
            <ul class="award-guide-facts">
              <li><strong>最高栄誉：</strong>${escapeHtml(a.topHonor)}</li>
              <li><strong>規模：</strong>${escapeHtml(a.scale)}</li>
              <li><strong>主な視点：</strong>${escapeHtml(a.criteria)}</li>
            </ul>
            <div class="award-guide-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-filter-award="${a.id}" style="width:100%;">
                収録 ${count}作品を見る →
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-award]");
      if (!btn) return;
      state.award = btn.dataset.filterAward;
      state.era = "all";
      state.year = "all";
      state.bookmarkOnly = false;
      syncControlsUI();
      renderArchive();
      document.getElementById("archive").scrollIntoView({ behavior: "smooth" });
      showToast(`${AWARDS[state.award].short}の受賞作に絞り込みました`);
    });
  }

  /* ------------------------------------------------------------------------
     Design History Eras Grid (#eras-grid)
     ------------------------------------------------------------------------ */
  function renderEras() {
    const grid = document.getElementById("eras-grid");
    if (!grid) return;

    grid.innerHTML = ERAS.map((era) => {
      const count = WORKS.filter((w) => w.year >= era.min && w.year <= era.max).length;
      return `
        <article class="era-card">
          <span class="era-span tabular">${escapeHtml(era.span)} · ${count}作品</span>
          <h3 class="era-title">${escapeHtml(era.title)}</h3>
          <p class="era-desc">${escapeHtml(era.desc)}</p>
          <div class="era-keywords">
            ${era.keywords.map((k) => `<span class="work-tag">${escapeHtml(k)}</span>`).join("")}
          </div>
          <button type="button" class="era-jump-btn" data-filter-era="${escapeHtml(era.id)}">
            この年代の作品を見る →
          </button>
        </article>
      `;
    }).join("");

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-era]");
      if (!btn) return;
      state.era = btn.dataset.filterEra;
      state.year = "all";
      state.award = "all";
      state.bookmarkOnly = false;
      syncControlsUI();
      renderArchive();
      document.getElementById("archive").scrollIntoView({ behavior: "smooth" });
      showToast(`${state.era}年の受賞作へ絞り込みました`);
    });
  }

  /* ------------------------------------------------------------------------
     Exhibition Detail Modal
     ------------------------------------------------------------------------ */
  function openWorkModal(workId, triggerEl) {
    const w = WORKS.find((item) => item.id === workId);
    if (!w) return;

    state.activeWorkId = workId;
    state.lastFocusedEl = triggerEl || document.activeElement;

    const award = AWARDS[w.award];
    const cat = CATEGORIES[w.category];

    document.getElementById("modal-specimen-icon").innerHTML = getSpecimenSvg(w.category, w.award);

    const badge = document.getElementById("modal-award-badge");
    badge.textContent = award ? award.name : w.award;
    badge.setAttribute("data-award", w.award);

    document.getElementById("modal-year").textContent = `${w.year}年`;
    document.getElementById("modal-code").textContent = w.code;
    document.getElementById("modal-work-title").textContent = w.title;
    document.getElementById("modal-work-rank").textContent = w.rank;
    document.getElementById("modal-creator").textContent = w.creator;
    document.getElementById("modal-designer").textContent = w.designer;
    document.getElementById("modal-cat-country").textContent = `${cat ? cat.label : ""} ／ ${w.country}`;

    document.getElementById("modal-innovation").textContent = w.innovation;
    document.getElementById("modal-evaluation").textContent = w.evaluation;
    document.getElementById("modal-context").textContent = w.context;
    document.getElementById("modal-note").textContent = w.note;

    // Admire counter (seeded subtly + user clicks)
    updateModalAdmireBtn(workId);
    updateModalBookmarkBtn(workId);

    // Related works (same year first, then same category/award)
    const sameYear = WORKS.filter((x) => x.id !== w.id && x.year === w.year);
    const sameCat = WORKS.filter((x) => x.id !== w.id && x.year !== w.year && x.category === w.category).slice(0, 4);
    const related = [...sameYear, ...sameCat].slice(0, 5);

    const relBlock = document.getElementById("modal-related-block");
    const relList = document.getElementById("modal-related-list");
    if (related.length > 0) {
      relBlock.hidden = false;
      relList.innerHTML = related
        .map(
          (r) =>
            `<button type="button" class="related-chip-btn" data-open-work="${escapeHtml(r.id)}"><span class="tabular" style="color:var(--accent); font-weight:700;">${r.year}</span> ${escapeHtml(r.title)}</button>`
        )
        .join("");
    } else {
      relBlock.hidden = true;
    }

    const modal = document.getElementById("work-modal");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("modal-body-scroll").scrollTop = 0;

    // Sync URL hash cleanly
    if (window.history && typeof window.history.replaceState === "function") {
      window.history.replaceState(null, "", `#work=${encodeURIComponent(workId)}`);
    }

    document.getElementById("modal-close-btn").focus();
  }

  function closeWorkModal() {
    const modal = document.getElementById("work-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    state.activeWorkId = null;

    if (window.history && typeof window.history.replaceState === "function" && window.location.hash.startsWith("#work=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus();
    }
  }

  function updateModalBookmarkBtn(workId) {
    const btn = document.getElementById("modal-bookmark-btn");
    if (!btn) return;
    const saved = state.bookmarks.has(workId);
    btn.textContent = saved ? "★ お気に入り保存済み" : "☆ お気に入り保存";
    btn.classList.toggle("btn-accent", saved);
    btn.classList.toggle("btn-secondary", !saved);
  }

  function updateModalAdmireBtn(workId) {
    const countEl = document.getElementById("modal-admire-count");
    const btn = document.getElementById("modal-admire-btn");
    const count = Number(state.admires[workId] || 0);
    if (countEl) countEl.textContent = count.toLocaleString("ja-JP");
    if (btn) btn.setAttribute("aria-pressed", String(count > 0));
  }

  function initModal() {
    const modal = document.getElementById("work-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    const admireBtn = document.getElementById("modal-admire-btn");
    const bookmarkBtn = document.getElementById("modal-bookmark-btn");
    const copyBtn = document.getElementById("modal-copy-link-btn");
    const relList = document.getElementById("modal-related-list");

    if (closeBtn) closeBtn.addEventListener("click", closeWorkModal);

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeWorkModal();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeWorkModal();
    });

    if (admireBtn) {
      admireBtn.addEventListener("click", () => {
        if (!state.activeWorkId) return;
        state.admires[state.activeWorkId] = (Number(state.admires[state.activeWorkId]) || 0) + 1;
        saveJsonMap(STORAGE_ADMIRE, state.admires);
        updateModalAdmireBtn(state.activeWorkId);
        showToast("✦ 「良いデザイン！」を記録しました");
      });
    }

    if (bookmarkBtn) {
      bookmarkBtn.addEventListener("click", () => {
        if (!state.activeWorkId) return;
        toggleBookmark(state.activeWorkId);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (!state.activeWorkId) return;
        const shareUrl = `${window.location.origin}${window.location.pathname}#work=${encodeURIComponent(state.activeWorkId)}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(shareUrl)
            .then(() => showToast("作品URLをコピーしました"))
            .catch(() => showToast("URLコピーに失敗しました"));
        } else {
          showToast(shareUrl);
        }
      });
    }

    if (relList) {
      relList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-open-work]");
        if (!btn) return;
        openWorkModal(btn.dataset.openWork, state.lastFocusedEl);
      });
    }

    // Check URL hash on load
    if (window.location.hash.startsWith("#work=")) {
      const targetId = decodeURIComponent(window.location.hash.slice(6));
      if (WORKS.some((w) => w.id === targetId)) {
        openWorkModal(targetId, null);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Curator Quiz (#quiz)
     ------------------------------------------------------------------------ */
  const quizState = {
    questions: [],
    index: 0,
    score: 0,
    answered: false
  };

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuiz() {
    quizState.questions = shuffle(QUIZ_POOL).slice(0, 8);
    quizState.index = 0;
    quizState.score = 0;
    quizState.answered = false;

    document.getElementById("quiz-play-area").hidden = false;
    document.getElementById("quiz-result").hidden = true;
    renderQuizStep();
  }

  function renderQuizStep() {
    const item = quizState.questions[quizState.index];
    const total = quizState.questions.length;

    document.getElementById("quiz-step-label").textContent = `QUESTION ${quizState.index + 1} / ${total}`;
    document.getElementById("quiz-score-label").textContent = `SCORE: ${quizState.score}`;
    document.getElementById("quiz-progress-fill").style.width = `${(quizState.index / total) * 100}%`;
    document.getElementById("quiz-question").textContent = item.q;

    const optsEl = document.getElementById("quiz-options");
    optsEl.innerHTML = item.options
      .map(
        (opt, i) =>
          `<button type="button" class="quiz-opt-btn" data-opt-idx="${i}">${escapeHtml(opt)}</button>`
      )
      .join("");

    const fb = document.getElementById("quiz-feedback");
    fb.hidden = true;
    fb.innerHTML = "";
    const nextBtn = document.getElementById("quiz-next-btn");
    nextBtn.hidden = true;
    nextBtn.textContent = quizState.index + 1 === total ? "結果を見る →" : "次の問題へ →";
    quizState.answered = false;
  }

  function handleQuizOption(idx) {
    if (quizState.answered) return;
    quizState.answered = true;

    const item = quizState.questions[quizState.index];
    const isCorrect = idx === item.answer;
    if (isCorrect) quizState.score += 1;

    document.querySelectorAll("#quiz-options .quiz-opt-btn").forEach((btn, i) => {
      btn.disabled = true;
      if (i === item.answer) btn.classList.add("is-correct");
      else if (i === idx && !isCorrect) btn.classList.add("is-wrong");
    });

    document.getElementById("quiz-score-label").textContent = `SCORE: ${quizState.score}`;

    const fb = document.getElementById("quiz-feedback");
    fb.innerHTML = `<strong>${isCorrect ? "○ 正解！" : "× 惜しい！"}</strong>${escapeHtml(item.explain)}`;
    fb.hidden = false;

    document.getElementById("quiz-next-btn").hidden = false;
  }

  function showQuizResult() {
    const total = quizState.questions.length;
    const score = quizState.score;

    document.getElementById("quiz-play-area").hidden = true;
    document.getElementById("quiz-result").hidden = false;
    document.getElementById("quiz-final-score").textContent = `${score} / ${total}`;

    let rank = "ギャラリー探訪者";
    let comment = "年別アーカイブで各時代の名作と審査の視点を確認";
    if (score === total) {
      rank = "デザイン美術館 館長級";
      comment = "全問正解。グッドデザイン賞から世界三大デザイン賞まで把握している";
    } else if (score >= 6) {
      rank = "主任キュレーター";
      comment = "高得点。時代を動かしたプロダクトや建築の背景まで理解している";
    } else if (score >= 4) {
      rank = "デザイン愛好家";
      comment = "基礎知識は十分。1980年代の名機や2026年受賞作も確認";
    }

    document.getElementById("quiz-rank-label").textContent = rank;
    document.getElementById("quiz-final-comment").textContent = comment;
  }

  function initQuiz() {
    const optsEl = document.getElementById("quiz-options");
    const nextBtn = document.getElementById("quiz-next-btn");
    const retryBtn = document.getElementById("quiz-retry-btn");

    if (optsEl) {
      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".quiz-opt-btn[data-opt-idx]");
        if (!btn) return;
        handleQuizOption(Number(btn.dataset.optIdx));
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (quizState.index + 1 < quizState.questions.length) {
          quizState.index += 1;
          renderQuizStep();
        } else {
          showQuizResult();
        }
      });
    }

    if (retryBtn) retryBtn.addEventListener("click", startQuiz);

    startQuiz();
  }

  /* ------------------------------------------------------------------------
     Explainer Video Chapter Controls
     ------------------------------------------------------------------------ */
  function initExplainerVideo() {
    const video = document.getElementById("explainer-video-player");
    const chapterBtns = Array.from(document.querySelectorAll(".video-chapter-btn[data-seek]"));
    if (!video || !chapterBtns.length) return;

    const starts = chapterBtns.map((btn) => Number(btn.dataset.seek) || 0);

    function syncActiveChapter() {
      const t = video.currentTime || 0;
      let activeIdx = 0;
      for (let i = 0; i < starts.length; i++) {
        if (t + 0.15 >= starts[i]) activeIdx = i;
      }
      chapterBtns.forEach((btn, idx) => {
        btn.classList.toggle("is-active", idx === activeIdx);
      });
    }

    chapterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = Number(btn.dataset.seek) || 0;
        video.currentTime = target;
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        syncActiveChapter();
      });
    });

    video.addEventListener("timeupdate", syncActiveChapter);
    video.addEventListener("seeked", syncActiveChapter);
    syncActiveChapter();
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    initTheme();
    initMobileNav();
    initHeroMetrics();
    initExplainerVideo();
    renderYearRail();
    initControls();
    renderArchive();
    renderAwardsGuide();
    renderEras();
    initModal();
    initQuiz();

    if (typeof window.initDesignVisitorCounter === "function") {
      window.initDesignVisitorCounter();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
