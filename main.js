/* ==================================================================
   EvanForge - main.js
   Vanilla JS, no dependencies. Everything renders from data/*.js
   ================================================================== */
(function () {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const TOOLS = window.EF_TOOLS || [];
  const CATS  = window.EF_CATEGORIES || [];
  const TEAM  = window.EF_TEAM || [];

  const CAT_LABEL = Object.fromEntries(CATS.map(c => [c.id, c.label]));
  const STATUS = {
    live: { label: 'Live', cls: 'chip--live' },
    wip:  { label: 'WIP',  cls: 'chip--wip'  },
    idea: { label: 'Idea', cls: 'chip--idea' }
  };

  const state = {
    query: '',
    cat: 'all',
    benchTab: null,
    paletteIndex: 0
  };

  const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ================================================================
     TOOL INDEX
     ================================================================ */
  const toolList  = $('#toolList');
  const catList   = $('#catList');
  const visCount  = $('#visCount');
  const totCount  = $('#totCount');
  const emptyNote = $('#indexEmpty');

  function matches(tool) {
    if (state.cat !== 'all' && tool.cat !== state.cat) return false;
    if (!state.query) return true;
    const q = state.query.toLowerCase();
    return [tool.name, tool.desc, CAT_LABEL[tool.cat], ...(tool.tags || [])]
      .filter(Boolean)
      .some(v => String(v).toLowerCase().includes(q));
  }

  function renderCats() {
    const counts = { all: TOOLS.length };
    CATS.forEach(c => { counts[c.id] = TOOLS.filter(t => t.cat === c.id).length; });

    catList.innerHTML = [{ id: 'all', label: 'All tools' }, ...CATS]
      .map(c => `
        <li>
          <button type="button" data-cat="${c.id}" class="${state.cat === c.id ? 'is-on' : ''}">
            <i class="rc__dot"></i>${esc(c.label)}
            <span class="rc__n">${counts[c.id] || 0}</span>
          </button>
        </li>`).join('');
  }

  function renderTools() {
    const list = TOOLS.filter(matches);

    if (!list.length) {
      toolList.innerHTML = '';
      visCount.textContent = '0';
      totCount.textContent = TOOLS.length;

      if (!TOOLS.length) {
        // Nothing published yet - not a failed filter.
        emptyNote.innerHTML = `
          <b>No tools published yet.</b><br>
          Everything the team builds will be listed here.
          Add an entry to <code>data/tools.js</code> to get started.
          <br><button type="button" class="linkish" data-reset hidden></button>`;
      } else {
        emptyNote.innerHTML = `
          No tools matched. Try a different term, or
          <button type="button" class="linkish" data-reset>clear the filter</button>.`;
      }
      emptyNote.hidden = false;
      return;
    }

    toolList.innerHTML = list.map((t, i) => {
      const st = STATUS[t.status] || STATUS.idea;
      const live = t.status === 'live';
      const action = live
        ? `<button class="tool__open" type="button" data-open-tool="${esc(t.id)}">Open
             <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
           </button>`
        : `<span class="tool__open">Soon</span>`;

      return `
        <article class="tool ${live ? '' : 'tool--soon'}">
          <span class="tool__no">${String(i + 1).padStart(2, '0')}</span>
          <div class="tool__main">
            <h3 class="tool__name">${esc(t.name)}
              <b class="chip ${st.cls}">${st.label}</b>
            </h3>
            <p class="tool__desc">${esc(t.desc)}</p>
            <div class="tool__tags">
              ${(t.tags || []).map(tag => `<span class="tag">${esc(tag)}</span>`).join('')}
            </div>
          </div>
          <div class="tool__act">
            <b class="chip ${st.cls}">${CAT_LABEL[t.cat] || t.cat}</b>
            ${action}
          </div>
        </article>`;
    }).join('');

    visCount.textContent = list.length;
    totCount.textContent = TOOLS.length;
    emptyNote.hidden = true;
  }

  /* ================================================================
     AI GRID
     ================================================================ */
  function renderAiGrid() {
    const grid = $('#aiGrid');
    const aiTools = TOOLS.filter(t => t.cat === 'ai');

    if (!aiTools.length) {
      grid.innerHTML = `
        <div class="aicard aicard--empty">
          <h3>Nothing here yet</h3>
          <p>AI tools built by the team will appear here once they ship.</p>
        </div>`;
      return;
    }

    grid.innerHTML = aiTools.map(t => `
      <article class="aicard reveal">
        <header class="aicard__top">
          <span class="aicard__icon">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          </span>
          <b class="chip ${(STATUS[t.status] || STATUS.idea).cls}">${(STATUS[t.status] || STATUS.idea).label}</b>
        </header>
        <h3>${esc(t.name)}</h3>
        <p>${esc(t.desc)}</p>
        <button class="aicard__go" type="button" data-open-tool="${esc(t.id)}">Open tool
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </article>`).join('');
  }

  /* ================================================================
     TEAM
     ================================================================ */
  function renderTeam() {
    const grid = $('#teamGrid');
    if (!grid) return;

    if (!TEAM.length) {
      grid.innerHTML = `
        <div class="member member--empty">
          <p>Team members will be listed here.</p>
          <span class="member__hint">Add them in <code>data/team.js</code>.</span>
        </div>`;
      return;
    }

    grid.innerHTML = TEAM.map((m, i) => {
      const inner = `
        <span class="member__no">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="member__name">${esc(m.name)}</h3>
        <p class="member__role">${esc(m.role || '')}</p>
        ${m.focus ? `<p class="member__focus">${esc(m.focus)}</p>` : ''}`;
      return m.link
        ? `<a class="member" href="${esc(m.link)}" target="_blank" rel="noreferrer noopener">${inner}</a>`
        : `<div class="member">${inner}</div>`;
    }).join('');
  }

  /* ================================================================
     COUNTERS
     ================================================================ */
  function animateCount(el) {
    const kind = el.dataset.count;
    let target = 0;
    if (kind === 'tools') target = TOOLS.length;
    if (kind === 'cats')  target = CATS.length;
    if (kind === 'team')  target = TEAM.length;

    if (!target) { el.textContent = '0'; return; }
    const dur = 900, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function initStats() {
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting && !seen.has(en.target)) {
          seen.add(en.target);
          animateCount(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    $$('#stats [data-count]').forEach(el => io.observe(el));
  }

  /* ================================================================
     TOOL HANDLERS
     One entry per tool, keyed by the tool's id in data/tools.js.
     Add a handler here to make a tool open in the workbench.
     ------------------------------------------------------------
     myTool: {
       render(stage) {
         stage.innerHTML = `
           <div class="fx">
             <div>
               <label class="fx__label" for="xIn">Input</label>
               <textarea class="fx__ta" id="xIn"></textarea>
             </div>
             <div class="fx__out" id="xOut"></div>
           </div>`;
         const ta = $('#xIn', stage);
         const out = $('#xOut', stage);
         ta.addEventListener('input', () => { out.textContent = ta.value; });
       }
     }
     ================================================================ */
  const TOOL_HANDLERS = {};

  /* ================================================================
     WORKBENCH
     ================================================================ */
  const benchTabs  = $('#benchTabs');
  const benchStage = $('#benchStage');

  function liveTools() { return TOOLS.filter(t => t.status === 'live' && TOOL_HANDLERS[t.id]); }

  function renderBenchTabs() {
    const tools = liveTools();
    if (!state.benchTab || !tools.some(t => t.id === state.benchTab)) {
      state.benchTab = tools.length ? tools[0].id : null;
    }

    if (!tools.length) {
      benchTabs.innerHTML = '';
      benchStage.innerHTML = `
        <div class="bench__empty">
          <p>No live tools yet.</p>
          <span class="bench__hint">Add one to <code>data/tools.js</code> and its handler to <code>main.js</code>.</span>
        </div>`;
      return;
    }

    benchTabs.innerHTML = tools.map(t => `
      <button class="bench__tab ${t.id === state.benchTab ? 'is-on' : ''}" type="button"
              role="tab" aria-selected="${t.id === state.benchTab}" data-bench="${esc(t.id)}">
        <i></i>${esc(t.name)}
      </button>`).join('');

    const active = tools.find(t => t.id === state.benchTab);
    if (active && TOOL_HANDLERS[active.id]) {
      TOOL_HANDLERS[active.id].render(benchStage);
    }
  }

  /* ================================================================
     MODAL
     ================================================================ */
  const modal = $('#modal');
  const modalBody = $('#modalBody');
  const modalTitle = $('#modalTitle');
  const modalKicker = $('#modalKicker');

  function openModal(id) {
    const tool = TOOLS.find(t => t.id === id);
    const handler = TOOL_HANDLERS[id];
    if (!tool || !handler) return;
    modalTitle.textContent = tool.name;
    modalKicker.textContent = CAT_LABEL[tool.cat] || tool.cat;
    modalBody.innerHTML = '';
    handler.render(modalBody);
    modal.hidden = false;
    document.body.classList.add('is-locked');
    const first = modalBody.querySelector('textarea, input, select, button');
    if (first) setTimeout(() => first.focus(), 60);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
  }

  /* ================================================================
     COMMAND PALETTE
     ================================================================ */
  const palette = $('#palette');
  const paletteInput = $('#paletteInput');
  const paletteList = $('#paletteList');
  let paletteResults = [];

  function paletteMatches(q) {
    const query = q.trim().toLowerCase();
    if (!query) return TOOLS.slice(0, 8);
    return TOOLS.filter(t =>
      [t.name, t.desc, CAT_LABEL[t.cat], ...(t.tags || [])]
        .filter(Boolean).some(v => String(v).toLowerCase().includes(query))
    ).slice(0, 12);
  }

  function renderPalette() {
    paletteResults = paletteMatches(paletteInput.value);
    state.paletteIndex = 0;
    paletteList.innerHTML = paletteResults.length
      ? paletteResults.map((t, i) => {
          const st = STATUS[t.status] || STATUS.idea;
          return `
            <li>
              <button type="button" class="pal__item ${i === 0 ? 'is-on' : ''}" data-pal-tool="${esc(t.id)}" data-i="${i}">
                <span class="pal__name">${esc(t.name)}</span>
                <span class="pal__cat">${esc(CAT_LABEL[t.cat] || t.cat)}</span>
                <b class="chip ${st.cls}">${st.label}</b>
              </button>
            </li>`;
        }).join('')
      : '<li class="pal__none">No matches.</li>';
  }

  function openPalette() {
    palette.hidden = false;
    paletteInput.value = '';
    renderPalette();
    document.body.classList.add('is-locked');
    setTimeout(() => paletteInput.focus(), 50);
  }

  function closePalette() {
    palette.hidden = true;
    document.body.classList.remove('is-locked');
  }

  function movePalette(delta) {
    if (!paletteResults.length) return;
    state.paletteIndex = (state.paletteIndex + delta + paletteResults.length) % paletteResults.length;
    $$('.pal__item', paletteList).forEach((el, i) =>
      el.classList.toggle('is-on', i === state.paletteIndex));
  }

  /* ================================================================
     TOAST
     ================================================================ */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1900);
  }

  /* ================================================================
     SCROLL & REVEAL
     ================================================================ */
  function initScroll() {
    const top = $('.top');
    const bar = $('.top__progress i');
    let ticking = false;

    const onScroll = () => {
      const y = window.scrollY;
      top.classList.toggle('is-stuck', y > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();
  }

  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en, i) => {
        if (en.isIntersecting) {
          setTimeout(() => en.target.classList.add('is-in'), i * 55);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));

    /* Fallback: if the observer has not revealed an element by the time it
       scrolls into view, reveal it anyway. Guarantees content is never
       stuck invisible, while keeping the scroll animation intact. */
    const pending = new Set(els);
    const sweep = () => {
      const vh = window.innerHeight || 800;
      pending.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) {
          el.classList.add('is-in');
          pending.delete(el);
          io.unobserve(el);
        }
      });
      if (!pending.size) {
        window.removeEventListener('scroll', sweep);
        window.removeEventListener('resize', sweep);
      }
    };
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('resize', sweep);
    sweep();

    /* Last resort - never leave anything hidden for more than a few seconds. */
    setTimeout(() => {
      pending.forEach(el => el.classList.add('is-in'));
      pending.clear();
    }, 4000);

    window.addEventListener('beforeprint', () => {
      els.forEach(el => el.classList.add('is-in'));
    });
  }

  /* ================================================================
     ACTIVE NAV
     ================================================================ */
  function initNavSpy() {
    const links = $$('.nav a[href^="#"]');
    const sections = links
      .map(a => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);
    if (!sections.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a =>
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ================================================================
     CLOCK
     ================================================================ */
  function initClock() {
    const el = $('#clock');
    if (!el) return;
    const tick = () => {
      el.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ================================================================
     MOBILE NAV
     ================================================================ */
  function initMobileNav() {
    const burger = $('.burger');
    const mnav = $('#mobile-nav');
    if (!burger || !mnav) return;

    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      mnav.hidden = open;
    });
    mnav.addEventListener('click', e => {
      if (e.target.tagName === 'A' && !e.target.hasAttribute('data-reserved')) {
        burger.setAttribute('aria-expanded', 'false');
        mnav.hidden = true;
      }
    });
  }

  /* ================================================================
     SHORTCUT KEY LABEL
     ================================================================ */
  function initKbd() {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    $$('[data-kbd]').forEach(el => { el.textContent = isMac ? '⌘K' : 'Ctrl K'; });
  }

  /* ================================================================
     EVENTS
     ================================================================ */
  function initEvents() {
    catList.addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.dataset.cat;
      $$('#catList button').forEach(b => b.classList.toggle('is-on', b === btn));
      renderTools();
    });

    const search = $('#toolSearch');
    search.addEventListener('input', () => {
      state.query = search.value;
      renderTools();
    });

    $$('[data-reset]').forEach(b => b.addEventListener('click', () => {
      state.query = '';
      state.cat = 'all';
      search.value = '';
      renderCats();
      renderTools();
    }));

    document.addEventListener('click', e => {
      const openBtn = e.target.closest('[data-open-tool]');
      if (openBtn) { openModal(openBtn.dataset.openTool); return; }

      const palBtn = e.target.closest('[data-pal-tool]');
      if (palBtn) {
        const id = palBtn.dataset.palTool;
        closePalette();
        const tool = TOOLS.find(t => t.id === id);
        if (tool && tool.status === 'live') openModal(id);
        else showToast(`${tool ? tool.name : 'That tool'} is not live yet`);
        return;
      }

      const benchTab = e.target.closest('[data-bench]');
      if (benchTab) {
        state.benchTab = benchTab.dataset.bench;
        renderBenchTabs();
        return;
      }

      if (e.target.closest('[data-open-palette]')) { openPalette(); return; }
      if (e.target.closest('[data-close-palette]')) { closePalette(); return; }
      if (e.target.closest('[data-close-modal]')) { closeModal(); return; }

      const reserved = e.target.closest('[data-reserved]');
      if (reserved) { e.preventDefault(); showToast('Reserved slot - add your page link here'); }
    });

    paletteInput.addEventListener('input', renderPalette);

    document.addEventListener('keydown', e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        palette.hidden ? openPalette() : closePalette();
        return;
      }
      if (e.key === 'Escape') {
        if (!palette.hidden) { closePalette(); return; }
        if (!modal.hidden) { closeModal(); return; }
        if (!$('#mobile-nav').hidden) {
          $('.burger').setAttribute('aria-expanded', 'false');
          $('#mobile-nav').hidden = true;
        }
        return;
      }
      if (!palette.hidden) {
        if (e.key === 'ArrowDown') { e.preventDefault(); movePalette(1); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); movePalette(-1); return; }
        if (e.key === 'Enter') {
          e.preventDefault();
          const t = paletteResults[state.paletteIndex];
          if (t) {
            closePalette();
            if (t.status === 'live') openModal(t.id);
            else showToast(`${t.name} is not live yet`);
          }
          return;
        }
      }
      if (e.key === '/' && !typing) {
        e.preventDefault();
        openPalette();
      }
    });

    document.addEventListener('pointermove', e => {
      const card = e.target.closest('.aicard');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    }, { passive: true });
  }

  /* ================================================================
     BOOT
     ================================================================ */
  function init() {
    renderCats();
    renderTools();
    renderAiGrid();
    renderTeam();
    renderBenchTabs();
    initStats();
    initScroll();
    initReveal();
    initNavSpy();
    initClock();
    initMobileNav();
    initKbd();
    initEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
