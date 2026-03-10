/* ═══════════════════════════════════════════════════════
   UI.JS — DOM helpers, toasts, modals, progress rings
═══════════════════════════════════════════════════════ */

const UI = (() => {

  // ── DOM HELPERS ─────────────────────────────────────
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx){ return [...(ctx || document).querySelectorAll(sel)]; }
  function el(tag, props={}, ...children) {
    const e = document.createElement(tag);
    Object.entries(props).forEach(([k,v]) => {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e[k] = v;
      else e.setAttribute(k, v);
    });
    children.flat().forEach(c => {
      if (typeof c === 'string') e.insertAdjacentText('beforeend', c);
      else if (c) e.appendChild(c);
    });
    return e;
  }
  function setText(id, val) {
    const e = document.getElementById(id);
    if (e) e.textContent = val;
  }
  function setHTML(id, val) {
    const e = document.getElementById(id);
    if (e) e.innerHTML = val;
  }
  function show(id) { const e = document.getElementById(id); if(e) e.classList.remove('hidden'); }
  function hide(id) { const e = document.getElementById(id); if(e) e.classList.add('hidden'); }
  function toggle(id, force) {
    const e = document.getElementById(id);
    if (e) e.classList.toggle('hidden', force === undefined ? undefined : !force);
  }
  function clearChildren(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  // ── TOAST ────────────────────────────────────────────
  let toastContainer;
  function ensureToastContainer() {
    if (!toastContainer) {
      toastContainer = document.getElementById('toast-container');
      if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
      }
    }
  }
  function toast(msg, type='', duration=2200) {
    ensureToastContainer();
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span>${_toastIcon(type)}</span><span>${msg}</span>`;
    toastContainer.appendChild(t);
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 350);
    }, duration - 350);
  }
  function _toastIcon(type) {
    return { success:'✓', error:'✗', star:'★', '':'ℹ' }[type] || 'ℹ';
  }

  // ── MODAL ────────────────────────────────────────────
  function modal({ title, body, actions=[] }) {
    return new Promise(resolve => {
      const overlay = el('div', { class:'modal-overlay' },
        el('div', { class:'modal' },
          el('div', { class:'modal-title', text: title }),
          el('div', { class:'modal-body', html: body }),
          el('div', { class:'modal-actions' },
            ...actions.map(a => {
              const b = el('button', { class:`btn ${a.cls||'btn-ghost'}`, text: a.label });
              b.onclick = () => { overlay.remove(); resolve(a.value); };
              return b;
            })
          )
        )
      );
      overlay.onclick = e => { if(e.target === overlay) { overlay.remove(); resolve(null); } };
      document.body.appendChild(overlay);
    });
  }

  async function confirm(msg) {
    return modal({
      title: 'Confirm',
      body: `<p style="font-size:.85rem;color:var(--text)">${msg}</p>`,
      actions: [
        { label:'Cancel', cls:'btn-ghost', value:false },
        { label:'Confirm', cls:'btn-danger', value:true },
      ]
    });
  }

  // ── PROGRESS RING (SVG) ──────────────────────────────
  function progressRing(pct, size=56, color='var(--green)') {
    const r = (size/2) - 5;
    const circ = 2 * Math.PI * r;
    const dash = circ * (pct/100);
    return `
      <div class="progress-ring" style="width:${size}px;height:${size}px">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <circle cx="${size/2}" cy="${size/2}" r="${r}"
            fill="none" stroke="var(--border)" stroke-width="3"/>
          <circle cx="${size/2}" cy="${size/2}" r="${r}"
            fill="none" stroke="${color}" stroke-width="3"
            stroke-dasharray="${dash} ${circ}" stroke-linecap="round"/>
        </svg>
        <div class="progress-ring-text">
          <span class="ring-pct">${pct}%</span>
        </div>
      </div>`;
  }

  // ── DIFF BADGE ───────────────────────────────────────
  const DIFF_LABELS = ['','Beginner','Easy','Intermediate','Advanced','Expert'];
  function diffBadge(d) {
    return `<span class="diff-badge d${d}">${DIFF_LABELS[d]||d}</span>`;
  }
  function diffDots(d) {
    return `<div class="level-dots">${[1,2,3,4,5].map(i=>
      `<div class="level-dot ${i<=d?'on':''}" style="${i<=d?`background:var(--d${d})`:''}"></div>`
    ).join('')}</div>`;
  }

  // ── PILLS ────────────────────────────────────────────
  function renderPills(container, items, activeSet, onToggle, allLabel='All') {
    clearChildren(container);
    const allPill = el('div', { class:`pill ${activeSet.size===0?'active':''}`, text:`${allLabel}` });
    allPill.onclick = () => { activeSet.clear(); renderPills(container, items, activeSet, onToggle, allLabel); onToggle(); };
    container.appendChild(allPill);
    items.forEach(item => {
      const isActive = activeSet.has(item.key);
      const p = el('div', { class:`pill ${isActive?'active':''}` });
      p.textContent = item.label;
      p.onclick = () => {
        allPill.classList.remove('active');
        if (activeSet.has(item.key)) activeSet.delete(item.key);
        else activeSet.add(item.key);
        if (activeSet.size === 0) allPill.classList.add('active');
        p.classList.toggle('active', activeSet.has(item.key));
        onToggle();
      };
      container.appendChild(p);
    });
  }

  // ── MARKDOWN LITE ────────────────────────────────────
  function md(text) {
    if (!text) return '';
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:var(--text-bright)">$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  // ── COPY TO CLIPBOARD ────────────────────────────────
  function copyText(text) {
    navigator.clipboard.writeText(text).then(() => {
      toast('Copied!', 'success', 1500);
    }).catch(() => {
      toast('Copy failed', 'error');
    });
  }

  // ── ACTIVE NAV ───────────────────────────────────────
  function setActiveNav(page) {
    $$('.header-nav-link').forEach(a => {
      a.classList.toggle('active', a.dataset.page === page);
    });
  }

  // ── PUBLIC ───────────────────────────────────────────
  return {
    $, $$, el, setText, setHTML, show, hide, toggle, clearChildren,
    toast, modal, confirm,
    progressRing, diffBadge, diffDots,
    renderPills, md, copyText, setActiveNav,
  };
})();
