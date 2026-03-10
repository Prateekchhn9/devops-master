/* ═══════════════════════════════════════════════════════
   CHEATSHEET.JS — Render, filter, search cheatsheets
═══════════════════════════════════════════════════════ */

const Cheatsheet = (() => {
  let _data = [];
  let _searchVal = '';

  function init(data) {
    _data = data;
    render();
    const inp = document.getElementById('cheat-search');
    if (inp) inp.addEventListener('input', e => { _searchVal = e.target.value.toLowerCase().trim(); render(); });
    // total count
    let total = 0;
    data.forEach(s => total += s.items.length);
    UI.setText('cheat-count', `${total} commands · ${data.length} sections`);
  }

  function render() {
    const grid = document.getElementById('cheat-grid');
    if (!grid) return;
    grid.innerHTML = '';
    let visibleSections = 0;

    _data.forEach(sec => {
      const items = _searchVal
        ? sec.items.filter(it => it.cmd.toLowerCase().includes(_searchVal) || it.desc.toLowerCase().includes(_searchVal))
        : sec.items;
      if (items.length === 0) return;
      visibleSections++;

      const secEl = document.createElement('div');
      secEl.className = 'cheat-section';

      const title = document.createElement('div');
      title.className = 'cheat-sec-title';
      title.style.color = sec.color || 'var(--accent, var(--green))';
      title.textContent = sec.title;
      secEl.appendChild(title);

      items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cheat-row' + (_searchVal ? ' hl' : '');

        const cmd = document.createElement('div');
        cmd.className = 'cheat-cmd';
        cmd.textContent = item.cmd;
        cmd.title = 'Click to copy';
        cmd.onclick = () => UI.copyText(item.cmd);

        const desc = document.createElement('div');
        desc.className = 'cheat-desc';
        desc.textContent = item.desc;

        row.appendChild(cmd); row.appendChild(desc);
        secEl.appendChild(row);
      });

      grid.appendChild(secEl);
    });

    if (visibleSections === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state-icon">🔍</div>
        <div class="empty-state-title">No results</div>
        <div class="empty-state-sub">Try a different search term</div>
      </div>`;
    }
  }

  return { init, render };
})();
