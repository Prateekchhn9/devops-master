/* ═══════════════════════════════════════════════════════
   PROGRESS.JS — localStorage state management
   Handles: card scores, streaks, stars, mastery calc
═══════════════════════════════════════════════════════ */

const Progress = (() => {
  const KEYS = {
    scores:  'dm_scores_v2',
    stars:   'dm_stars_v2',
    streak:  'dm_streak_v2',
    lastDay: 'dm_lastday_v2',
    session: 'dm_session_v2',
  };

  // ── INTERNAL STATE ──────────────────────────────────
  let _scores  = {};   // { cardId: { seen, good, bad, fuzzy, lastSeen } }
  let _stars   = {};   // { cardId: true }
  let _streak  = 0;
  let _lastDay = null;
  let _session = { cardsStudied: 0, correct: 0 };

  // ── LOAD / SAVE ─────────────────────────────────────
  function load() {
    try {
      _scores  = JSON.parse(localStorage.getItem(KEYS.scores)  || '{}');
      _stars   = JSON.parse(localStorage.getItem(KEYS.stars)   || '{}');
      _streak  = parseInt(localStorage.getItem(KEYS.streak)    || '0');
      _lastDay = localStorage.getItem(KEYS.lastDay);
      _session = JSON.parse(localStorage.getItem(KEYS.session) || '{"cardsStudied":0,"correct":0}');
      _checkStreakReset();
    } catch(e) {
      console.warn('Progress load error', e);
    }
  }

  function save() {
    try {
      localStorage.setItem(KEYS.scores,  JSON.stringify(_scores));
      localStorage.setItem(KEYS.stars,   JSON.stringify(_stars));
      localStorage.setItem(KEYS.streak,  _streak);
      localStorage.setItem(KEYS.lastDay, _lastDay);
      localStorage.setItem(KEYS.session, JSON.stringify(_session));
    } catch(e) {
      console.warn('Progress save error', e);
    }
  }

  function _checkStreakReset() {
    const today = _today();
    if (_lastDay && _lastDay !== today) {
      const yesterday = _dayOffset(-1);
      if (_lastDay !== yesterday) {
        _streak = 0; // missed a day
      }
    }
  }

  function _today() {
    return new Date().toISOString().slice(0, 10);
  }
  function _dayOffset(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }

  // ── CARD SCORE ──────────────────────────────────────
  function getScore(cardId) {
    if (!_scores[cardId]) _scores[cardId] = { seen:0, good:0, bad:0, fuzzy:0, lastSeen:null };
    return _scores[cardId];
  }

  function recordRating(cardId, rating) {
    // rating: 0=forgot, 1=fuzzy, 2=got it
    const s = getScore(cardId);
    s.seen++;
    s.lastSeen = new Date().toISOString();
    if (rating === 2)      { s.good++;  _streak++; _session.correct++; }
    else if (rating === 0) { s.bad++;   _streak = 0; }
    else                   { s.fuzzy++; }
    _session.cardsStudied++;
    _lastDay = _today();
    save();
  }

  // ── MASTERY ─────────────────────────────────────────
  function isMastered(cardId) {
    const s = getScore(cardId);
    return s.seen >= 3 && s.good >= 3 && s.good > (s.bad + s.fuzzy);
  }

  function isStruggling(cardId) {
    const s = getScore(cardId);
    return s.seen >= 2 && s.bad > s.good;
  }

  function getTopicStats(topicKey, cards) {
    const total     = cards.length;
    const seen      = cards.filter(c => getScore(c.id).seen > 0).length;
    const mastered  = cards.filter(c => isMastered(c.id)).length;
    const starred   = cards.filter(c => isStarred(c.id)).length;
    const struggling = cards.filter(c => isStruggling(c.id)).length;
    const pct       = total ? Math.round((mastered / total) * 100) : 0;
    return { total, seen, mastered, starred, struggling, pct };
  }

  function getOverallStats(allCards) {
    const total    = allCards.length;
    const mastered = allCards.filter(c => isMastered(c.id)).length;
    const seen     = allCards.filter(c => getScore(c.id).seen > 0).length;
    const starred  = Object.keys(_stars).filter(k => _stars[k]).length;
    return { total, mastered, seen, starred, streak: _streak };
  }

  // ── STARS ────────────────────────────────────────────
  function isStarred(cardId) { return !!_stars[cardId]; }

  function toggleStar(cardId) {
    _stars[cardId] = !_stars[cardId];
    if (!_stars[cardId]) delete _stars[cardId];
    save();
    return !!_stars[cardId];
  }

  function getAllStarredIds() {
    return Object.keys(_stars).filter(k => _stars[k]);
  }

  // ── RESET ────────────────────────────────────────────
  function resetAll() {
    _scores = {}; _stars = {}; _streak = 0;
    _session = { cardsStudied: 0, correct: 0 };
    save();
  }

  function resetTopic(cards) {
    cards.forEach(c => { delete _scores[c.id]; });
    save();
  }

  // ── SESSION ──────────────────────────────────────────
  function getSession() { return { ..._session }; }
  function getStreak()  { return _streak; }

  // ── PUBLIC API ───────────────────────────────────────
  return {
    load, save,
    getScore, recordRating,
    isMastered, isStruggling,
    getTopicStats, getOverallStats,
    isStarred, toggleStar, getAllStarredIds,
    resetAll, resetTopic,
    getSession, getStreak,
  };
})();
