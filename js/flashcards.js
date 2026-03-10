/* ═══════════════════════════════════════════════════════
   FLASHCARDS.JS — Flashcard engine + spaced repetition
═══════════════════════════════════════════════════════ */

const Flashcards = (() => {
  let _deck        = [];
  let _idx         = 0;
  let _current     = null;
  let _isFlipped   = false;
  let _explainOpen = false;
  let _activeTab   = 'explanation';
  let _activeCats  = new Set();
  let _activeDiffs = new Set();
  let _mode        = 'spaced';    // spaced | seq | weak | unseen | starred | interview
  let _topic       = null;
  let _cards       = [];
  let _onCard      = null;        // callback

  // ── DECK BUILDING ────────────────────────────────────
  function _getFiltered() {
    let cards = [..._cards];
    if (_activeCats.size > 0)  cards = cards.filter(c => _activeCats.has(c.category));
    if (_activeDiffs.size > 0) cards = cards.filter(c => _activeDiffs.has(c.difficulty));
    if (_mode === 'starred')   cards = cards.filter(c => Progress.isStarred(c.id));
    if (_mode === 'interview') cards = cards.filter(c => c.isInterview);
    if (_mode === 'unseen')    cards = cards.filter(c => Progress.getScore(c.id).seen === 0);
    if (_mode === 'weak')      cards = cards.filter(c => Progress.isStruggling(c.id));
    return cards;
  }

  function buildDeck() {
    let cards = _getFiltered();
    if (cards.length === 0) { _deck = []; return; }

    if (_mode === 'seq') {
      _deck = [...cards].sort((a,b) =>
        a.difficulty !== b.difficulty
          ? a.difficulty - b.difficulty
          : Progress.getScore(a.id).seen - Progress.getScore(b.id).seen
      );
    } else {
      // Spaced repetition weighting
      const weighted = [];
      for (const c of cards) {
        const s = Progress.getScore(c.id);
        let w = 1;
        if (s.seen === 0)                  w = 6;
        else if (Progress.isStruggling(c.id)) w = 5;
        else if (s.good < 2)               w = 4;
        else if (s.good < 4)               w = 2;
        else if (Progress.isMastered(c.id))   w = 1;
        for (let i = 0; i < w; i++) weighted.push(c);
      }
      // Fisher-Yates shuffle
      for (let i = weighted.length-1; i > 0; i--) {
        const j = Math.floor(Math.random()*(i+1));
        [weighted[i], weighted[j]] = [weighted[j], weighted[i]];
      }
      // Remove consecutive duplicates
      _deck = weighted.filter((c,i,a) => i === 0 || c.id !== a[i-1].id);
    }
    _idx = 0;
  }

  // ── SHOW CARD ─────────────────────────────────────────
  function showCard() {
    if (_deck.length === 0) {
      _renderEmpty();
      return;
    }
    _current   = _deck[_idx % _deck.length];
    _isFlipped = false;
    _explainOpen = false;
    _activeTab   = 'explanation';
    _renderCard();
    _updateMetaBar();
    if (_onCard) _onCard(_current);
  }

  function _renderCard() {
    const card = _current;
    if (!card) return;

    // Flip state
    const fc = document.getElementById('flashcard');
    if (fc) fc.classList.toggle('is-flipped', _isFlipped);

    // Front
    _setEl('fc-topic-tag',   card.category || _topic);
    _setEl('fc-topic-tag-b', card.category || _topic);
    _setEl('fc-question', card.q);

    // Star button
    const starBtn = document.getElementById('fc-star-btn');
    if (starBtn) {
      starBtn.classList.toggle('starred', Progress.isStarred(card.id));
      starBtn.textContent = Progress.isStarred(card.id) ? '★' : '☆';
      starBtn.title = Progress.isStarred(card.id) ? 'Remove star' : 'Star this card';
    }

    // Back
    _setEl('fc-answer', card.a);

    // Interview flag
    const flag = document.getElementById('fc-interview-flag');
    if (flag) flag.classList.toggle('hidden', !card.isInterview);

    // Controls
    _showRateButtons(_isFlipped);

    // Explanation panel
    const panel = document.getElementById('explain-panel');
    if (panel) panel.classList.remove('open');
    const toggleBtn = document.getElementById('explain-toggle-btn');
    if (toggleBtn) toggleBtn.textContent = '📖 Show explanation';
  }

  function _updateMetaBar() {
    const card = _current;
    if (!card) return;
    const total = _deck.length;
    const pos   = (_idx % total) + 1;

    _setEl('fc-counter', `${pos} / ${total}`);

    // Diff badge
    const badge = document.getElementById('fc-diff-badge');
    if (badge) {
      badge.className = `diff-badge d${card.difficulty}`;
      badge.textContent = ['','Beginner','Easy','Intermediate','Advanced','Expert'][card.difficulty] || card.difficulty;
    }
    // Level dots
    const dotsEl = document.getElementById('fc-level-dots');
    if (dotsEl) dotsEl.innerHTML = UI.diffDots(card.difficulty);

    // Cat badge
    _setEl('fc-cat-badge', card.category);

    // Progress bar
    const pct = Math.round(((pos-1) / total) * 100);
    const pb = document.getElementById('fc-pbar');
    if (pb) pb.style.width = pct + '%';

    // Mastered badge
    const mastBadge = document.getElementById('fc-mastered-badge');
    if (mastBadge) mastBadge.classList.toggle('hidden', !Progress.isMastered(card.id));
  }

  function _showRateButtons(show) {
    const rate = document.getElementById('ctrl-rate');
    const nav  = document.getElementById('ctrl-nav');
    if (rate) rate.classList.toggle('hidden', !show);
    if (nav)  nav.classList.toggle('hidden', show);
  }

  function _renderEmpty() {
    const wrap = document.getElementById('fc-area');
    if (!wrap) return;
    const mode = _mode;
    const msgs = {
      starred:   ['No starred cards', 'Star some cards while studying to build your quick-review list.'],
      weak:      ['No struggling cards yet!', 'Keep studying — cards you get wrong will appear here.'],
      unseen:    ['All cards seen!', 'Switch to Spaced Repetition to keep reviewing.'],
      interview: ['No interview cards in this filter', 'Try removing category or difficulty filters.'],
    };
    const [title, sub] = msgs[mode] || ['Deck complete!', 'Great work. Try another mode or topic.'];
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${mode==='starred'?'⭐':mode==='weak'?'💪':'🎉'}</div>
        <div class="empty-state-title">${title}</div>
        <div class="empty-state-sub">${sub}</div>
        <button class="btn btn-ghost" onclick="Flashcards.setMode('spaced')">
          Switch to Spaced Repetition
        </button>
      </div>`;
  }

  // ── ACTIONS ──────────────────────────────────────────
  function flip() {
    if (_isFlipped) return;
    _isFlipped = true;
    const fc = document.getElementById('flashcard');
    if (fc) fc.classList.add('is-flipped');
    _showRateButtons(true);
    _populateExplanation();
    const toggleRow = document.getElementById('explain-toggle-row');
    if (toggleRow) toggleRow.classList.remove('hidden');
  }

  function rate(rating) {
    if (!_current) return;
    Progress.recordRating(_current.id, rating);
    _idx++;
    if (_idx >= _deck.length) buildDeck();
    showCard();
    _updateGlobalStats();
  }

  function skip() {
    _idx = (_idx + 1) % Math.max(1, _deck.length);
    showCard();
  }

  function toggleStar() {
    if (!_current) return;
    const isNow = Progress.toggleStar(_current.id);
    const starBtn = document.getElementById('fc-star-btn');
    if (starBtn) {
      starBtn.classList.toggle('starred', isNow);
      starBtn.textContent = isNow ? '★' : '☆';
    }
    UI.toast(isNow ? '★ Starred!' : 'Star removed', 'star', 1600);
    _updateGlobalStats();
  }

  function toggleExplain() {
    _explainOpen = !_explainOpen;
    const panel = document.getElementById('explain-panel');
    if (panel) panel.classList.toggle('open', _explainOpen);
    const btn = document.getElementById('explain-toggle-btn');
    if (btn) btn.textContent = _explainOpen ? '📖 Hide explanation' : '📖 Show explanation';
  }

  function switchTab(tab) {
    _activeTab = tab;
    UI.$$('.explain-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    UI.$$('.explain-body').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  }

  function _populateExplanation() {
    const card = _current;
    if (!card) return;
    // Explanation tab
    const expEl = document.getElementById('explain-text');
    if (expEl) expEl.innerHTML = UI.md(card.explanation || '');
    // Example tab
    const exCode = document.getElementById('example-code');
    const exBlock = document.getElementById('example-block');
    if (exCode) exCode.textContent = card.example || '';
    if (exBlock) exBlock.style.display = card.example ? 'block' : 'none';
    // Interview tab
    const itip = document.getElementById('interview-tip');
    const itipTab = document.querySelector('.explain-tab[data-tab="interview"]');
    if (itip) itip.innerHTML = UI.md(card.interviewTip || '');
    if (itipTab) itipTab.classList.toggle('hidden', !card.isInterview);
    // Activate first available tab
    switchTab(_activeTab === 'interview' && !card.isInterview ? 'explanation' : _activeTab);
  }

  // ── FILTERS / MODE ───────────────────────────────────
  function setMode(mode) {
    _mode = mode;
    buildDeck(); showCard();
    // Sync UI
    const sel = document.getElementById('fc-mode-select');
    if (sel) sel.value = mode;
  }

  function setActiveCats(cats) { _activeCats = cats; buildDeck(); showCard(); }
  function setActiveDiffs(diffs) { _activeDiffs = diffs; buildDeck(); showCard(); }

  // ── INIT ─────────────────────────────────────────────
  function init(topicKey, cards, opts={}) {
    _topic   = topicKey;
    _cards   = cards;
    _mode    = opts.mode || 'spaced';
    _onCard  = opts.onCard || null;
    _activeCats  = new Set();
    _activeDiffs = new Set();
    buildDeck();
    showCard();
    _bindKeyboard();
  }

  function _setEl(id, val) {
    const e = document.getElementById(id);
    if (e) e.textContent = val;
  }

  function _updateGlobalStats() {
    if (typeof updateHeaderStats === 'function') updateHeaderStats();
  }

  // ── KEYBOARD ──────────────────────────────────────────
  function _bindKeyboard() {
    document.removeEventListener('keydown', _onKey);
    document.addEventListener('keydown', _onKey);
  }
  function _onKey(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch(e.code) {
      case 'Space': case 'Enter': e.preventDefault(); if(!_isFlipped) flip(); break;
      case 'ArrowRight': if (!_isFlipped) skip(); break;
      case 'KeyS': toggleStar(); break;
      case 'KeyE': if (_isFlipped) toggleExplain(); break;
      case 'Digit1': if (_isFlipped) rate(0); break;
      case 'Digit2': if (_isFlipped) rate(1); break;
      case 'Digit3': if (_isFlipped) rate(2); break;
    }
  }

  return {
    init, buildDeck, showCard,
    flip, rate, skip, toggleStar,
    toggleExplain, switchTab,
    setMode, setActiveCats, setActiveDiffs,
    get current() { return _current; },
    get deckLength() { return _deck.length; },
  };
})();
