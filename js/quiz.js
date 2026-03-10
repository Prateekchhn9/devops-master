/* ═══════════════════════════════════════════════════════
   QUIZ.JS — Quiz engine, scoring, answer reveal
═══════════════════════════════════════════════════════ */

const Quiz = (() => {
  let _state = null;
  let _allCards = [];

  function init(cards) { _allCards = cards; }

  function start(opts={}) {
    const size      = parseInt(opts.size) || 10;
    const diffStr   = opts.difficulty || 'all';
    const starOnly  = opts.starOnly || false;
    const intOnly   = opts.interviewOnly || false;

    let pool = [..._allCards];
    if (diffStr !== 'all') {
      const levels = diffStr.split(',').map(Number);
      pool = pool.filter(c => levels.includes(c.difficulty));
    }
    if (starOnly)  pool = pool.filter(c => Progress.isStarred(c.id));
    if (intOnly)   pool = pool.filter(c => c.isInterview);
    if (pool.length === 0) pool = [..._allCards];

    // Shuffle
    for (let i = pool.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }

    _state = {
      questions: pool.slice(0, size),
      current: 0, score: 0,
      wrong: [], answered: false
    };
    _render();
  }

  function _render() {
    const el = document.getElementById('quiz-content');
    if (!el) return;
    if (!_state || _state.current >= _state.questions.length) {
      _renderScore(); return;
    }
    const card = _state.questions[_state.current];
    // Wrong answers: prefer same category
    let pool = _allCards.filter(c => c.id !== card.id && c.cat !== card.category);
    let sameCat = _allCards.filter(c => c.id !== card.id && c.category === card.category);
    let wrongs = [...sameCat, ...pool].slice(0, 20);
    // shuffle wrongs
    for (let i = wrongs.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1)); [wrongs[i],wrongs[j]]=[wrongs[j],wrongs[i]];
    }
    wrongs = wrongs.slice(0, 3);
    const opts = [card, ...wrongs].sort(() => Math.random()-.5);

    const pct = Math.round((_state.current / _state.questions.length)*100);

    el.innerHTML = `
      <div class="flex items-center justify-between gap-sm" style="margin-bottom:14px">
        <div class="flex gap-sm items-center flex-wrap">
          <span class="label">Question ${_state.current+1} / ${_state.questions.length}</span>
          ${UI.diffBadge(card.difficulty)}
          <span class="pill pill-static">${card.category}</span>
          ${card.isInterview ? '<span class="pill pill-static" style="color:var(--orange);border-color:rgba(255,140,66,.3)">🎯 Interview</span>' : ''}
        </div>
        <span class="font-display text-lg" style="color:var(--green);font-weight:700">${_state.score} pts</span>
      </div>
      <div style="margin-bottom:16px">
        <div class="pbar"><div class="pbar-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="quiz-q-card">
        <div class="quiz-q-text">${card.q}</div>
        <div class="quiz-opts">
          ${opts.map((o,i) => `
            <button class="quiz-opt" id="qopt-${i}"
              onclick="Quiz._answer(${o.id===card.id?1:0}, ${i})">
              <span style="color:var(--text-muted);margin-right:8px">${['A','B','C','D'][i]}.</span>${o.a.split('\n')[0]}
            </button>`).join('')}
        </div>
      </div>`;
  }

  function _answer(correct, pickedIdx) {
    if (!_state || _state.answered) return;
    _state.answered = true;
    if (correct) _state.score++;
    else _state.wrong.push(_state.questions[_state.current]);

    const opts = UI.$$('.quiz-opt');
    opts.forEach((btn, i) => {
      btn.disabled = true;
      const isCor = btn.onclick.toString().includes('_answer(1,');
      if (i === pickedIdx) btn.classList.add(correct ? 'correct' : 'wrong');
      else if (isCor && !correct) btn.classList.add('shown');
    });

    // Show explanation snippet
    const card = _state.questions[_state.current];
    if (card.explanation) {
      const qCard = UI.$('.quiz-q-card');
      if (qCard) {
        const expDiv = document.createElement('div');
        expDiv.style.cssText = 'margin-top:16px;padding:14px 18px;background:var(--surface);border:1px solid var(--border);border-radius:var(--r);font-size:.78rem;color:var(--text);line-height:1.7';
        expDiv.innerHTML = `<div class="label" style="margin-bottom:6px;color:var(--text-dim)">📖 Explanation</div>` + UI.md(card.explanation.slice(0,280) + (card.explanation.length>280?'…':''));
        qCard.appendChild(expDiv);
      }
    }

    setTimeout(() => {
      _state.current++;
      _state.answered = false;
      _render();
    }, correct ? 900 : 1800);
  }

  function _renderScore() {
    const s = _state;
    const pct = s ? Math.round((s.score / s.questions.length)*100) : 0;
    const color = pct>=80?'var(--green)':pct>=50?'var(--yellow)':'var(--red)';
    const grade = pct>=90?'Outstanding! 🏆':pct>=80?'Great job! 🎉':pct>=60?'Good progress! 💪':pct>=40?'Keep practicing 📚':'Back to basics 🔄';

    const el = document.getElementById('quiz-content');
    if (!el) return;
    el.innerHTML = `
      <div class="quiz-score-card">
        <div class="quiz-score-pct" style="color:${color}">${pct}%</div>
        <div class="quiz-score-label">${grade}</div>
        <div class="quiz-score-breakdown">
          <div class="quiz-score-stat">
            <div class="quiz-score-stat-val" style="color:var(--green)">${s.score}</div>
            <div class="quiz-score-stat-label">Correct</div>
          </div>
          <div class="quiz-score-stat">
            <div class="quiz-score-stat-val" style="color:var(--red)">${s.questions.length-s.score}</div>
            <div class="quiz-score-stat-label">Wrong</div>
          </div>
          <div class="quiz-score-stat">
            <div class="quiz-score-stat-val">${s.questions.length}</div>
            <div class="quiz-score-stat-label">Total</div>
          </div>
        </div>
        ${s.wrong.length ? `
          <div style="margin-bottom:24px;text-align:left;max-width:500px;margin-inline:auto">
            <div class="label" style="margin-bottom:10px">Review these:</div>
            ${s.wrong.slice(0,5).map(c=>`
              <div style="padding:8px 12px;background:var(--surface);border:1px solid rgba(255,77,106,.15);border-radius:var(--r);margin-bottom:6px;font-size:.78rem;color:var(--text)">
                ${c.q.slice(0,80)}${c.q.length>80?'…':''}
              </div>`).join('')}
          </div>` : ''}
        <div class="flex gap-sm justify-center flex-wrap">
          <button class="btn btn-primary" onclick="Quiz.restart()">Try Again</button>
          <button class="btn btn-ghost" onclick="window.location.href='index.html'">Dashboard</button>
        </div>
      </div>`;
  }

  function restart() {
    if (_state) start({ size: _state.questions.length });
  }

  return { init, start, restart, _answer };
})();
