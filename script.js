/* ======================================================
   Swati Portfolio — interaction layer
   ====================================================== */

(() => {
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Live clock (Zürich) ---------- */
  const clock = $('.clock');
  if (clock) {
    const tick = () => {
      const d = new Date();
      const opts = { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hour12: false };
      clock.textContent = `ZRH ${new Intl.DateTimeFormat('en-GB', opts).format(d)}`;
    };
    tick();
    setInterval(tick, 30 * 1000);
  }

  /* ---------- Inspect mode ---------- */
  const inspect = $('.inspect-toggle');
  if (inspect) {
    inspect.addEventListener('click', () => {
      const on = document.body.classList.toggle('inspect');
      inspect.classList.toggle('is-on', on);
      inspect.setAttribute('aria-pressed', on);
    });
  }

  /* ---------- Scroll progress meter ---------- */
  const meter = $('.scroll-meter');
  if (meter) {
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      meter.style.setProperty('--p', (p * 100).toFixed(2) + '%');
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Active nav (intersection) ---------- */
  const navLinks = $$('.topbar nav a');
  const targets = $$('section[id]');
  const linkFor = id => navLinks.find(a => a.getAttribute('href') === '#' + id);
  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(a => a.classList.remove('is-active'));
          const link = linkFor(e.target.id);
          if (link) link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    targets.forEach(t => io.observe(t));
  }

  /* ---------- Reveals ---------- */
  const revealItems = $$('[data-reveal]');
  if ('IntersectionObserver' in window && revealItems.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealItems.forEach(el => io.observe(el));
  }

  /* ---------- Live signal-color tokens ---------- */
  const picker = $('.signal-picker');
  if (picker) {
    picker.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-hex]');
      if (!btn) return;
      const hex = btn.dataset.hex;
      document.documentElement.style.setProperty('--signal', hex);
      $$('.signal-picker button').forEach(b => b.classList.toggle('is-active', b === btn));
      // ripple effect — tiny pulse on every signal-colored thing
      document.body.animate(
        [{ filter: 'none' }, { filter: 'saturate(1.4)' }, { filter: 'none' }],
        { duration: 500, easing: 'ease-out' }
      );
    });
  }

  /* ---------- Component anatomy explode ---------- */
  $$('.anatomy').forEach(box => {
    const toggle = $('.toggle', box);
    const setExploded = (v) => {
      box.classList.toggle('is-exploded', v);
      toggle.textContent = v ? '— collapse' : '+ explode';
    };
    box.addEventListener('mouseenter', () => setExploded(true));
    box.addEventListener('mouseleave', () => setExploded(false));
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setExploded(!box.classList.contains('is-exploded'));
    });
    setExploded(false);
  });

  /* ---------- ATTP Timeline scrubber ---------- */
  const tl = $('.timeline');
  if (tl) {
    const scrub = $('.timeline__scrub', tl);
    const head  = $('.timeline__playhead', tl);
    const now   = $('.timeline__readout .now', tl);
    const fmt   = (h) => {
      const hh = Math.floor(h);
      const mm = Math.round((h - hh) * 60);
      return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    };
    const update = () => {
      const v = parseFloat(scrub.value);            // 0 - 24
      const pct = (v / 24) * 100;
      tl.style.setProperty('--head', pct.toFixed(2) + '%');
      if (now) now.textContent = fmt(v);
    };
    scrub.addEventListener('input', update);
    update();
  }

  /* ---------- LUREG inventory anatomy ---------- */
  const inv = $('.inv');
  const anatomy = $('.lureg-anatomy');
  if (inv && anatomy) {
    const stage = $('.stage', anatomy);
    const specs = $('.specs', anatomy);
    const data = {
      button:  { name: 'Button / Primary',  variant: 'Primary · Secondary · Ghost', size: '32 / 40 / 48 px', radius: '6 px', token: 'p-button',  states: ['default','hover','focus','disabled'] },
      input:   { name: 'Input Text',         variant: 'Default · Filled · Outlined', size: '40 px',          radius: '6 px', token: 'p-inputtext', states: ['default','hover','focus','invalid','disabled'] },
      check:   { name: 'Checkbox',           variant: 'Single · Indeterminate',      size: '20 px',          radius: '4 px', token: 'p-checkbox',  states: ['unchecked','checked','indeterminate','disabled'] },
      radio:   { name: 'Radio',              variant: 'Single · Group',              size: '20 px',          radius: '50 %', token: 'p-radio',     states: ['unselected','selected','disabled'] },
      toggle:  { name: 'Toggle Switch',      variant: 'Default',                     size: '20×34 px',       radius: 'pill', token: 'p-inputswitch', states: ['off','on','disabled'] },
      tab:     { name: 'Tab Bar',            variant: 'Underline · Pills',           size: '40 px row',      radius: '0 px', token: 'p-tabview',   states: ['default','active','hover','disabled'] },
      badge:   { name: 'Badge',              variant: 'Solid · Outline · Counter',   size: '16 / 20 px',     radius: 'pill', token: 'p-badge',     states: ['default','signal','muted'] },
      chip:    { name: 'Chip',               variant: 'Removable · Static',          size: '24 px',          radius: 'pill', token: 'p-chip',      states: ['default','hover','removed'] },
      avatar:  { name: 'Avatar',             variant: 'Initial · Image · Icon',      size: '24 / 32 / 40 px',radius: '50 %', token: 'p-avatar',    states: ['default','badge','disabled'] },
      menu:    { name: 'Menu',               variant: 'Vertical · Mega',             size: 'item 32 px',     radius: '4 px', token: 'p-menu',      states: ['default','hover','active','disabled'] },
      card:    { name: 'Card',               variant: 'Default · Outlined',          size: 'fluid',          radius: '8 px', token: 'p-card',      states: ['default','hover','focus'] },
      alert:   { name: 'Alert / Toast',      variant: 'Info · Warn · Error · Ok',    size: '48 px',          radius: '6 px', token: 'p-message',   states: ['info','warn','error','ok'] },
    };
    const glyph = (kind) => {
      const scale = 'transform: scale(2.4); transform-origin: center;';
      switch (kind) {
        case 'button':  return `<div class="glyph glyph--btn" style="${scale}"></div>`;
        case 'input':   return `<div class="glyph glyph--input" style="height:36px; ${scale}"></div>`;
        case 'check':   return `<div class="glyph--check" style="${scale}"></div>`;
        case 'radio':   return `<div class="glyph--radio" style="${scale}"></div>`;
        case 'toggle':  return `<div class="glyph--toggle" style="${scale}"></div>`;
        case 'tab':     return `<div class="glyph--tab" style="width:160px; ${scale}"><span></span><span></span><span></span></div>`;
        case 'badge':   return `<div class="glyph--badge" style="${scale}"></div>`;
        case 'chip':    return `<div class="glyph--chip" style="${scale}"></div>`;
        case 'avatar':  return `<div class="glyph--avatar" style="${scale}"></div>`;
        case 'menu':    return `<div class="glyph--menu" style="${scale}"><span></span><span></span><span></span></div>`;
        case 'card':    return `<div class="glyph--card" style="${scale}"></div>`;
        case 'alert':   return `<div class="glyph--alert" style="${scale}"></div>`;
      }
      return '';
    };
    const select = (key) => {
      const d = data[key];
      if (!d) return;
      $$('.cell', inv).forEach(c => c.classList.toggle('is-active', c.dataset.kind === key));
      stage.innerHTML = glyph(key);
      specs.innerHTML = `
        <div class="name">${d.name}</div>
        <div class="row"><span class="k">token</span><span class="v">${d.token}</span></div>
        <div class="row"><span class="k">variant</span><span class="v">${d.variant}</span></div>
        <div class="row"><span class="k">size</span><span class="v">${d.size}</span></div>
        <div class="row"><span class="k">radius</span><span class="v">${d.radius}</span></div>
        <div class="row"><span class="k">states</span><span class="v">
          <span class="states">${d.states.map((s,i) => `<span class="${i===0?'active':''}">${s}</span>`).join('')}</span>
        </span></div>
        <div class="row"><span class="k">a11y</span><span class="v">WCAG AA · keyboard nav</span></div>
      `;
    };
    inv.addEventListener('click', (e) => {
      const cell = e.target.closest('.cell[data-kind]');
      if (cell) select(cell.dataset.kind);
    });
    inv.addEventListener('mouseover', (e) => {
      const cell = e.target.closest('.cell[data-kind]');
      if (cell) select(cell.dataset.kind);
    });
    select('button');
  }

  /* ---------- System drawer (sticky bottom) ---------- */
  const drawer = $('.system-drawer');
  const drawerTab = drawer && $('.system-drawer__tab', drawer);
  const drawerBody = drawer && $('.system-drawer__body', drawer);
  const setDrawer = (open) => {
    drawer.setAttribute('aria-expanded', String(open));
    drawerTab.setAttribute('aria-expanded', String(open));
    drawerBody.setAttribute('aria-hidden', String(!open));
  };
  if (drawerTab) {
    drawerTab.addEventListener('click', () => {
      setDrawer(drawer.getAttribute('aria-expanded') !== 'true');
    });
  }

  /* ---------- Smooth-scroll nav (with offset) ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      // #system opens the sticky drawer rather than scrolling to an in-page section
      if (id === 'system' && drawer) {
        e.preventDefault();
        setDrawer(true);
        return;
      }
      const t = document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - 48;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
