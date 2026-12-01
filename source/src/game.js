/* 화면과 조작. 규칙·채점은 engine.js, 데이터는 data.js, 가니쉬 그림은 garnish.js
 * 메이킹 순서
 *   셰이킹·스터·쓰로잉: 기법 → 재료(+추가 공정) → 메이킹 → 잔(+잔 준비) → 얼음 → [마무리] → 가니쉬 → 제공
 *   빌드:               기법 → 잔(+잔 준비) → 얼음 → 재료(+추가 공정) → 메이킹 → [마무리] → 가니쉬 → 제공
 *   추가 공정 = 머들·드라이 셰이크·스위즐, 잔 준비 = 림·린스·잔 데우기, 마무리 = 메이킹 후 넣는 재료와 넣는 방식 */
(function () {
  const E = window.BarEngine, D = E.data;
  const byId = (l) => Object.fromEntries(l.map((x) => [x.id, x]));
  const ING = E.ING, GL = byId(D.glasses), IC = byId(D.ices), VE = byId(D.vessels), GA = byId(D.garnishes), ME = byId(D.methods), RC = E.RECIPE;
  const RIM = byId(D.rims), PR = byId(D.procs), STY = byId(D.styles);
  const $ = (s) => document.querySelector(s);
  const KEY = 'lastorder.career.v1';
  const PER_DAY = D.career.perDay;
  const won = (n) => '₩' + Math.round(n).toLocaleString('ko-KR');

  const CUSTOMERS = ['퇴근길 회사원', '단골 김 선생', '신혼부부', '대학원생', '출장 온 손님', '재즈 피아니스트',
    '첫 데이트 커플', '칵테일 유튜버', '은퇴한 선장', '야간 근무 간호사', '동네 꽃집 사장', '여행 온 배낭객'];
  const LINES = ['{c} 한 잔 주세요.', '{c} 부탁해요.', '오늘은 {c} 마실래요.', '{c} 하나 주세요.', '음… {c}, 될까요?', '{c}요. 천천히 하셔도 돼요.'];
  const HUES = ['#d4a74f', '#c97b5a', '#8fb5a0', '#b9a3d0', '#e0b48a', '#9cb6d8'];

  const S = {
    order: null, customer: null, line: '', hue: HUES[0], prevId: null,
    patience: 0, patienceMax: 1, running: false,
    step: 'method', method: null, choices: [], picks: [], made: false, methodQ: 0, glass: null, ice: null, garnish: null,
    proc: {}, rim: 'none', rinse: false, warm: false, styles: [],
    mg: null, bookOpen: false, bookId: null, bookQuery: '',
    lastScore: 0,
    // 영업 기록 (브라우저에 저장). dayScores = 오늘 만든 잔의 점수
    // book = 칵테일별 기록 {id: {served, best, practice, practiceBest}}, history = 지난 영업일, tests = 진급 테스트 기록
    career: { day: 1, dayScores: [], rank: 0, xp: 0, money: 0, testLock: false, started: false, book: {}, history: [], tests: [] },
    // 진급 테스트 진행 중이면 { count, avg, scores, used }
    test: null,
    // 연습 중이면 연습하는 레시피 id. 시간 제한 없음, 영업 기록에 들어가지 않음
    practice: null,
    // 랭킹 도전 중이면 { scores, used, names }. 10잔 합계로 겨룸, 영업 기록에 들어가지 않음
    ranked: null,
    hubTab: 'home', hubQuery: '', hubMethod: 'all'
  };
  const RANKED_COUNT = 10;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* 메이킹 후 넣는 재료(:top)가 있으면 잔에 담은 뒤 '마무리' 단계가 생긴다 */
  function stepsFor(method) {
    const fin = S.order && S.order.steps.some((s) => s.top) ? [['finish', '마무리']] : [];
    return method === 'build'
      ? [['method', '기법'], ['glass', '잔'], ['ice', '얼음'], ['pour', '재료'], ['make', '메이킹'], ...fin, ['garnish', '가니쉬']]
      : [['method', '기법'], ['pour', '재료'], ['make', '메이킹'], ['glass', '잔'], ['ice', '얼음'], ...fin, ['garnish', '가니쉬']];
  }
  /* 지금 단계(재료 / 마무리)에서 고를 재료 단계 번호들 */
  const phaseIdx = (top) => S.order.steps.map((s, i) => (s.top === top ? i : -1)).filter((i) => i >= 0);
  const filled = () => S.picks.filter(Boolean).length;
  function nextStep() {
    const st = stepsFor(S.method), i = st.findIndex(([k]) => k === S.step);
    S.step = st[Math.min(i + 1, st.length - 1)][0];
  }

  /* ---------- 저장 (브라우저 로컬, 실패해도 게임은 진행) ---------- */
  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) Object.assign(S.career, v); } catch (e) { /* 저장소 없음 */ }
    const c = S.career; c.book = c.book || {}; c.history = c.history || []; c.tests = c.tests || [];
    c.rankBest = c.rankBest || 0; c.nick = c.nick || '';
    c.tipDay = c.tipDay || 0; c.tipId = c.tipId || '';
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S.career)); } catch (e) { /* 저장소 없음 */ } }

  /* ---------- 잔·용기 그리기 ---------- */
  const stem = (y) => (st) => `<path d="M60 ${y} V148 M38 152 Q60 144 82 152" fill="none" stroke="${st}" stroke-width="2.5" stroke-linecap="round"/>`;
  const base = (d) => (st) => `<path d="${d}" fill="rgba(236,228,214,.12)" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const none = () => '';
  const SH = {
    highball: { p: 'M34 18 H86 V148 H34 Z', top: 18, bot: 148, rx: [34, 86], cap: 330, extra: base('M34 148 H86 V155 H34 Z') },
    rocks: { p: 'M24 66 H96 L93 146 H27 Z', top: 66, bot: 146, rx: [24, 96], cap: 260, extra: base('M27 146 H93 L92 155 H28 Z') },
    coupe: { p: 'M12 46 H108 Q104 92 60 94 Q16 92 12 46 Z', top: 46, bot: 94, rx: [12, 108], cap: 170, extra: stem(94) },
    martini: { p: 'M10 30 H110 L60 88 Z', top: 30, bot: 88, rx: [10, 110], cap: 170, extra: stem(88) },
    nick_nora: { p: 'M32 40 H88 Q88 84 60 92 Q32 84 32 40 Z', top: 40, bot: 92, rx: [32, 88], cap: 150, extra: stem(92) },
    flute: { p: 'M44 6 H76 Q78 70 60 98 Q42 70 44 6 Z', top: 6, bot: 98, rx: [44, 76], cap: 180, extra: stem(98) },
    wine: { p: 'M30 18 H90 Q96 74 60 94 Q24 74 30 18 Z', top: 18, bot: 94, rx: [30, 90], cap: 380, extra: stem(94) },
    margarita: { p: 'M8 36 H112 Q100 62 72 66 Q74 86 60 92 Q46 86 48 66 Q20 62 8 36 Z', top: 36, bot: 92, rx: [8, 112], cap: 240, extra: stem(92) },
    copper_mug: { p: 'M28 44 H92 L90 148 H30 Z', top: 44, bot: 148, rx: [28, 92], cap: 360, tone: 'copper',
      extra: (st) => `<path d="M92 64 Q116 66 113 96 Q110 122 91 122" fill="none" stroke="${st}" stroke-width="5" stroke-linecap="round"/>` },
    hurricane: { p: 'M36 18 H84 Q78 50 90 90 Q96 130 72 140 H48 Q24 130 30 90 Q42 50 36 18 Z', top: 18, bot: 140, rx: [36, 84], cap: 420,
      extra: (st) => `<path d="M60 140 V148 M38 152 Q60 144 82 152" fill="none" stroke="${st}" stroke-width="2.5" stroke-linecap="round"/>` },
    tiki_mug: { p: 'M30 28 H90 L86 150 H34 Z', top: 28, bot: 150, rx: [30, 90], cap: 420, tone: 'tiki',
      extra: (st) => `<path d="M42 70 H54 M66 70 H78 M48 96 Q60 106 72 96 M44 120 H76" fill="none" stroke="${st}" stroke-width="3" stroke-linecap="round"/>` },
    julep_cup: { p: 'M30 48 H90 L84 146 H36 Z', top: 48, bot: 146, rx: [30, 90], cap: 300, tone: 'steel', extra: base('M36 146 H84 L86 155 H34 Z') },
    irish_coffee: { p: 'M32 28 H88 Q90 98 60 104 Q30 98 32 28 Z', top: 28, bot: 104, rx: [32, 88], cap: 240,
      extra: (st) => `<path d="M88 42 Q106 44 104 66 Q102 86 84 88" fill="none" stroke="${st}" stroke-width="4" stroke-linecap="round"/>${stem(104)(st)}` },
    /* 용기 */
    shaker: { p: 'M32 62 H88 L80 150 H40 Z', top: 62, bot: 150, rx: [32, 88], cap: 500, tone: 'steel',
      extra: (st) => `<path d="M36 62 L42 30 H78 L84 62 Z" fill="rgba(190,196,202,.16)" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/>`
        + `<rect x="50" y="14" width="20" height="16" rx="5" fill="rgba(190,196,202,.16)" stroke="${st}" stroke-width="2.5"/>` },
    mixing_glass: { p: 'M28 34 H92 L88 150 H32 Z', top: 34, bot: 150, rx: [28, 92], cap: 550,
      extra: (st) => `<path d="M28 34 L22 28" stroke="${st}" stroke-width="2.5" stroke-linecap="round"/><path d="M40 60 V140 M80 60 V140" stroke="rgba(236,228,214,.18)" stroke-width="2"/>` },
    boston: { p: 'M26 52 H94 L84 150 H36 Z', top: 52, bot: 150, rx: [26, 94], cap: 650, tone: 'steel', extra: none }
  };
  const TONE = { copper: '#c87533', steel: '#aeb4ba', tiki: '#c08040' };

  /* 얼음 종류별 그림 (잔 안쪽 좌표) */
  function iceSVG(type, g) {
    const H = g.bot - g.top, cube = (cx, cy, s, rot, rx = 4) => `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="${rx}" transform="rotate(${rot} ${cx} ${cy})" fill="rgba(255,255,255,.26)" stroke="rgba(255,255,255,.65)" stroke-width="1.2"/>`;
    if (type === 'cube') return cube(45, g.bot - H * 0.2, 20, 12) + cube(69, g.bot - H * 0.3, 20, -10) + cube(57, g.bot - H * 0.5, 20, 20);
    if (type === 'stick') return `<rect x="50" y="${g.top + H * 0.15}" width="20" height="${H * 0.8}" rx="4" fill="rgba(255,255,255,.26)" stroke="rgba(255,255,255,.65)" stroke-width="1.2"/>`;
    if (type === 'big') return cube(60, g.bot - Math.min(26, H * 0.4), Math.min(46, H * 0.7), 4, 3);
    if (type === 'rock') { const cy = g.bot - Math.min(26, H * 0.4), r = Math.min(24, H * 0.36); return `<path d="M${60 - r} ${cy} L${60 - r * 0.5} ${cy - r * 0.9} L${60 + r * 0.6} ${cy - r} L${60 + r} ${cy - r * 0.1} L${60 + r * 0.5} ${cy + r * 0.9} L${60 - r * 0.7} ${cy + r * 0.8} Z" fill="rgba(255,255,255,.24)" stroke="rgba(255,255,255,.65)" stroke-width="1.2"/>`; }
    if (type === 'crushed') {
      let s = ''; for (let i = 0; i < 26; i++) { const x = g.rx[0] + 6 + ((i * 37) % (g.rx[1] - g.rx[0] - 12)), y = g.bot - 4 - ((i * 53) % Math.max(10, H * 0.8)); s += `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="rgba(255,255,255,.3)" stroke="rgba(255,255,255,.55)" stroke-width=".8"/>`; }
      return s;
    }
    return '';
  }

  let uid = 0;
  function vesselSVG(id, o = {}) {
    const g = SH[id], cid = 'gc' + (++uid), H = g.bot - g.top;
    const st = TONE[g.tone] || 'rgba(236,228,214,.78)';
    let inner = '', surface = null;
    if (o.total > 0 && o.color) {
      const frac = Math.min(0.94, (o.total / g.cap) * 1.15);
      const y = g.bot - frac * H; surface = y;
      inner += `<rect x="0" y="${y}" width="120" height="${g.bot - y + 6}" fill="${o.color}" opacity="${g.tone ? 0.6 : 0.9}"/>`
        + `<rect x="0" y="${y}" width="120" height="2" fill="rgba(255,255,255,.35)"/>`;
    }
    if (o.ice) inner += iceSVG(o.ice, g);
    const gar = (o.rim ? window.GarnishArt.rimOnGlass(o.rim, g) : '') + (o.garnish ? window.GarnishArt.onGlass(o.garnish, g, surface) : '');
    const steam = o.warm ? [44, 60, 76].map((x, i) => `<path d="M${x} ${g.top - 4} q -5 -7 0 -13 q 5 -6 0 -13" fill="none" stroke="rgba(236,228,214,.45)" stroke-width="1.6" stroke-linecap="round" opacity="${0.9 - i * 0.15}"/>`).join('') : '';
    const bodyFill = g.tone ? 'rgba(190,196,202,.12)' : 'rgba(255,255,255,.05)';
    return `<svg viewBox="0 -30 120 190" class="${o.cls || ''}" aria-hidden="true"><defs><clipPath id="${cid}"><path d="${g.p}"/></clipPath></defs>`
      + `<path d="${g.p}" fill="${bodyFill}"/><g clip-path="url(#${cid})">${inner}</g>`
      + `<path d="${g.p}" fill="none" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/>${g.extra(st)}${gar}${steam}</svg>`;
  }

  /* ---------- 액체 (그림용, 양은 점수와 무관) ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const VIS = { spirit: 45, liqueur: 20, aperitif: 30, juice: 30, syrup: 15, sparkling: 90, other: 25 };
  function liquid() {
    let r = 0, g = 0, b = 0, w = 0;
    for (const id of S.picks) {
      if (!id) continue;
      const amt = VIS[ING[id].group] || 0; if (!amt) continue;
      const c = hex(ING[id].color); r += c[0] * amt; g += c[1] * amt; b += c[2] * amt; w += amt;
    }
    return { total: w, color: w ? `rgb(${Math.round(r / w)},${Math.round(g / w)},${Math.round(b / w)})` : null };
  }

  /* ---------- 주문 ---------- */
  function newOrder(forced) {
    const r = forced || E.pickOrder(S.prevId, Math.random, S.test ? S.test.used : S.ranked ? S.ranked.used : []);
    S.order = r; S.prevId = r.id;
    if (S.ranked) {
      S.ranked.used.push(r.id);
      S.customer = '랭킹 심사위원';
      S.line = `랭킹 도전 ${S.ranked.scores.length + 1}/${RANKED_COUNT}. {c} 부탁합니다.`;
      S.hue = '#b9a3d0';
    } else if (S.practice) {
      S.customer = '연습';
      S.line = '{c} 연습입니다. 시간 제한은 없어요.';
      S.hue = '#8fb5a0';
    } else if (S.test) {
      S.test.used.push(r.id);
      S.customer = '점장';
      S.line = `진급 테스트 ${S.test.scores.length + 1}번째. {c} 만들어 보세요.`;
      S.hue = '#e0664f';
    } else {
      S.customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
      S.line = LINES[Math.floor(Math.random() * LINES.length)];
      S.hue = HUES[Math.floor(Math.random() * HUES.length)];
    }
    S.patienceMax = S.patience = E.patienceFor(r);
    S.choices = E.buildChoices(r);
    resetDrink();
    S.bookId = r.id;
  }
  function resetDrink() {
    Object.assign(S, { step: 'method', method: null, picks: [], made: false, methodQ: 0, glass: null, ice: null, garnish: null, mg: null,
      proc: {}, rim: 'none', rinse: false, warm: false, styles: [] });
  }

  /* ---------- 렌더 ---------- */
  function renderStats() {
    const c = S.career, rank = E.RANKS[c.rank], p = rank.promo;
    $('#brandRank').textContent = `COCKTAIL BAR · ${rank.name} 바텐더`;
    const rs = S.ranked ? S.ranked.scores.reduce((s, x) => s + x, 0) : 0;
    $('#stats').innerHTML = S.ranked ? `<b class="rank-on">랭킹 ${Math.min(S.ranked.scores.length + 1, RANKED_COUNT)}/${RANKED_COUNT}</b><br>${rs}점`
      : S.practice ? '<b class="practice-on">연습 모드</b><br>시간 제한 없음'
      : S.test ? `<b class="test-on">진급 테스트</b><br>${Math.min(S.test.scores.length + 1, S.test.count)}/${S.test.count}잔`
      : `${c.day}일차 · ${Math.min(c.dayScores.length + 1, PER_DAY)}/${PER_DAY}잔<br>${won(c.money)}`;
    const bar = $('#careerBar');
    bar.classList.toggle('practice', !!S.practice);
    if (S.practice) { bar.classList.remove('ready'); bar.innerHTML = '<span>연습 중</span><span></span><span class="n"><b>메인으로 ›</b></span>'; return; }
    bar.classList.toggle('ranking', !!S.ranked);
    if (S.ranked) { bar.classList.remove('ready'); bar.innerHTML = `<span>랭킹 도전</span><span class="xp"><i style="width:${(S.ranked.scores.length / RANKED_COUNT) * 100}%"></i></span><span class="n">${rs} / ${RANKED_COUNT * 100}</span>`; return; }
    if (!p) { bar.innerHTML = `<span>최고 직급 <b>${rank.name}</b></span><span class="xp"><i style="width:100%"></i></span><span class="n">MAX</span>`; return; }
    const ready = E.canTakeTest(c) && !S.test;
    bar.classList.toggle('ready', ready);
    bar.innerHTML = `<span>${ready ? '진급 테스트 응시 가능' : `${E.RANKS[c.rank + 1].name}까지`}</span>`
      + `<span class="xp"><i style="width:${Math.min(100, (c.xp / p.xp) * 100)}%"></i></span>`
      + `<span class="n">${Math.min(c.xp, p.xp).toLocaleString('ko-KR')}/${p.xp.toLocaleString('ko-KR')}</span>`;
  }
  function renderCustomer(enter) {
    const el = $('#customer');
    const said = S.line.replace('{c}', `<b>${S.order.name}</b>`);
    el.innerHTML = `<div class="avatar" style="background:${S.hue}">${S.customer[0]}</div>
      <div class="order"><div class="who">${S.customer}</div><div class="bubble">${said}</div>
      <div class="patience" aria-label="손님 인내심"><i id="pbar"></i></div></div>`;
    if (enter) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
    updatePatience();
  }
  function updatePatience() {
    const b = $('#pbar'); if (!b) return;
    const f = Math.max(0, S.patience / S.patienceMax);
    b.style.transform = `scaleX(${f})`;
    b.style.background = f > 0.5 ? 'var(--good)' : f > 0.25 ? 'var(--warn)' : 'var(--bad)';
  }

  const total = () => S.order.steps.length;
  function stageHint() {
    const v = S.method && ME[S.method].vessel;
    return {
      method: '어떤 기법으로 만들까요?',
      glass: S.method === 'build' ? '빌드할 잔을 고르세요' : '따라 낼 잔을 고르세요',
      ice: '얼음을 고르세요',
      pour: v ? `${VE[v].name}에 재료를 담으세요` : '잔에 재료를 담으세요',
      finish: '잔 위에 마무리 재료를 더하세요',
      make: `${ME[S.method]?.name || ''} 시작`,
      garnish: '가니쉬를 올리고 제공하세요'
    }[S.step] || '';
  }
  function buildStage() {
    $('#stage').innerHTML = `<div class="hint" id="sHint"></div><div class="count" id="sCount" hidden></div><div class="tag" id="sTag" hidden></div>
      <div class="glass-wrap" id="sGlass"></div><div class="chips" id="sChips"></div>`;
  }
  /* 작업대에 무엇을 보여줄지: 빌드는 잔, 그 외에는 메이킹이 끝나 잔을 고르기 전까지 용기 */
  function stageObject() {
    if (!S.method) return null;
    const v = ME[S.method].vessel;
    if (!v) return S.glass;
    return S.made && S.glass ? S.glass : v;
  }
  /* 셰이커·믹싱 글라스의 얼음: 드라이 셰이크나 머들이 필요한 칵테일은 그 공정을 마친 뒤에 얼음을 넣는다 */
  function vesselIce() {
    const P = S.order.proc;
    return (P.dry && S.proc.dry == null) || (P.muddle && S.proc.muddle == null) ? null : 'cube';
  }
  function renderStage() {
    $('#sHint').textContent = stageHint();
    const cnt = $('#sCount');
    cnt.hidden = !S.method;
    cnt.innerHTML = `재료 <b>${filled()}</b>/${total()}`;
    const tag = $('#sTag'), doneProcs = Object.keys(S.proc).map((k) => PR[k].name);
    const tags = [...doneProcs, ...(S.made ? [ME[S.method].name] : [])];
    tag.hidden = !tags.length;
    tag.textContent = `${tags.join(' · ')} 완료`;
    $('#sChips').innerHTML = S.picks.filter(Boolean).map((id) => `<span class="chip">${ING[id].name}</span>`).join('');
    const obj = stageObject(), lq = liquid(), isGlass = obj && GL[obj];
    $('#sGlass').innerHTML = obj
      ? vesselSVG(obj, { total: lq.total, color: lq.color, ice: isGlass ? S.ice : vesselIce(), garnish: isGlass ? S.garnish : null,
        rim: isGlass ? S.rim : null, warm: isGlass && S.warm, cls: 'big' })
      : '<div style="color:var(--muted);font-size:13px">빈 작업대</div>';
  }

  function stepBar() {
    const st = stepsFor(S.method), idx = st.findIndex(([k]) => k === S.step);
    return `<div class="steps">${st.map(([k, n], i) => `<span class="${i < idx ? 'done' : i === idx ? 'now' : ''}">${n}</span>`).join('')}
      <button class="btn-dump" data-act="dump" type="button">버리기</button></div>`;
  }
  function renderPanel() {
    let body = '', actions = '';
    if (S.step === 'method') {
      body = `<div class="title">기법을 고르세요. 기법에 따라 재료를 담는 곳이 정해집니다.</div><div class="grid g2">${D.methods.map((m) =>
        `<button class="tile big-choice" data-act="method" data-id="${m.id}" type="button">${m.name}<small>${m.desc}</small></button>`).join('')}</div>`;
    } else if (S.step === 'glass' && !S.glass) {
      body = `<div class="title">잔을 고르세요</div><div class="grid">${D.glasses.map((g) =>
        `<button class="tile" data-act="glass" data-id="${g.id}" type="button">${vesselSVG(g.id)}<span>${g.name}</span></button>`).join('')}</div>`;
    } else if (S.step === 'glass') {
      const P = S.order.proc;
      const opt = (act, v, on, label, icon = '') => `<button class="opt ${on ? 'sel' : ''}" data-act="${act}" data-v="${v}" type="button">${icon}<span>${label}</span></button>`;
      body = `<div class="pour-head"><span>잔 준비 · ${GL[S.glass].name}</span><button class="link" data-act="reglass" type="button">잔 다시 고르기</button></div>
        <p class="title">이 칵테일은 잔을 준비하는 공정이 있어요.</p>
        ${P.rim ? `<div class="prep"><b>림</b><div class="opts">${D.rims.map((r) => opt('rim', r.id, S.rim === r.id, r.name, r.id === 'none' ? '' : window.GarnishArt.icon(r.id + '_rim'))).join('')}</div></div>` : ''}
        ${P.rinse ? `<div class="prep"><b>린스</b><div class="opts">${opt('rinse', 0, !S.rinse, '안 함')}${opt('rinse', 1, S.rinse, '압생트 린스')}</div></div>` : ''}
        ${P.warm ? `<div class="prep"><b>잔 데우기</b><div class="opts">${opt('warm', 0, !S.warm, '안 함')}${opt('warm', 1, S.warm, '뜨거운 물로 데우기')}</div></div>` : ''}`;
      actions = `<div class="actions"><button class="btn-main" data-act="glassDone" type="button">다음: 얼음</button></div>`;
    } else if (S.step === 'ice') {
      body = `<div class="title">얼음을 고르세요</div><div class="grid">${D.ices.map((i) =>
        `<button class="tile" data-act="ice" data-id="${i.id}" type="button">${S.glass ? vesselSVG(S.glass, { ice: i.id }) : ''}<span>${i.name}</span></button>`).join('')}</div>`;
    } else if (S.step === 'pour' || S.step === 'finish') {
      const fin = S.step === 'finish', idx = phaseIdx(fin), next = idx.find((i) => !S.picks[i]), n = filled(), N = total();
      const styleFor = fin ? idx.find((i) => S.picks[i] && !S.styles[i]) : undefined;
      if (styleFor !== undefined) {
        body = `<div class="pour-head"><span>${ING[S.picks[styleFor]].name}, 어떻게 넣을까요?</span><span class="counter">${n}/${N}</span></div>
          <div class="grid g2">${D.styles.map((s) => `<button class="tile big-choice" data-act="style" data-idx="${styleFor}" data-id="${s.id}" type="button">${s.name}<small>${s.desc}</small></button>`).join('')}</div>`;
      } else if (next !== undefined) {
        body = `<div class="pour-head"><span>${fin ? '마무리 · ' : ''}${n + 1}번째 재료</span><span class="counter">${n}/${N}</span></div>
          <div class="grid g2">${S.choices[next].map((id) => { const i = ING[id];
            return `<button class="bottle" data-act="pick" data-idx="${next}" data-id="${id}" type="button"><div class="b" style="background:${i.color}"></div><span>${i.name}</span><small>${D.groups[i.group]}</small></button>`; }).join('')}</div>`;
      } else {
        const left = N - n;
        body = `<div class="pour-head"><span>${fin ? '마무리까지 끝났어요' : '지금 담을 재료를 모두 담았어요'}</span><span class="counter ${left ? '' : 'done'}">${n}/${N}</span></div>`
          + (left ? `<p class="title">남은 ${left}개는 메이킹 후 잔에 따른 다음 마무리 단계에서 넣어요.</p>` : '')
          + (!extraProcs(fin).length ? '' : `<p class="title">${fin ? '마무리 공정이 남아 있어요.' : '이 칵테일은 메이킹 전에 추가 공정이 있어요.'}</p>
            <div class="grid g2">${extraProcs(fin).map((x) => { const q = S.proc[x.id];
              return `<button class="tile big-choice ${q != null ? 'sel' : ''}" data-act="proc" data-id="${x.id}" type="button" ${q != null ? 'disabled' : ''}>${x.name}<small>${q != null ? `완료 · ${Math.round(q * 100)}%` : x.desc}</small></button>`; }).join('')}</div>`);
        actions = `<div class="actions"><button class="btn-main" data-act="${fin ? 'toGarnish' : 'toMake'}" type="button">${fin ? '가니쉬 고르기' : '메이킹 시작'}</button></div>`;
      }
    } else if (S.step === 'garnish') {
      body = `<div class="title">마무리 가니쉬</div><div class="grid">${D.garnishes.map((g) =>
        `<button class="tile ${S.garnish === g.id ? 'sel' : ''}" data-act="garnish" data-id="${g.id}" type="button">`
        + `${window.GarnishArt.icon(g.id)}<span>${g.name}</span></button>`).join('')}</div>`;
      actions = `<div class="actions"><button class="btn-main" data-act="serve" type="button" ${S.garnish ? '' : 'disabled'}>제공하기</button></div>`;
    }
    $('#panel').innerHTML = stepBar() + `<div class="body" id="pBody">${body}</div>` + actions;
  }
  function renderAll() { renderStats(); renderStage(); renderPanel(); }

  /* ---------- 모달 ---------- */
  function openModal(html, onClick) {
    const root = $('#modalRoot');
    root.innerHTML = `<div class="modal"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
    root.onclick = onClick || null;
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; $('#modalRoot').onclick = null; }


  /* ---------- 영업 마감 ---------- */
  function showDaySummary() {
    const before = S.career, scores = before.dayScores.slice(), kicked = isKicked(before);
    const { next, satisfaction, wage, gainedXp } = E.closeDay(before);
    next.history = [{ day: before.day, rank: before.rank, scores, satisfaction, wage: wage.total, kicked }, ...(before.history || [])].slice(0, 60);
    S.career = next; save(); renderStats();
    const rank = E.RANKS[next.rank], p = rank.promo, ready = E.canTakeTest(next);
    openModal(`<h2>${before.day}일차 ${kicked ? '영업 조기 종료' : '영업 마감'}</h2>
      ${kicked ? `<p class="kick">두 잔 연속 ${KICK_SCORE}점 미만으로, 오늘은 메이킹 섹션에서 쫓겨났습니다. ${scores.length}잔까지 만든 만큼만 급여와 경험치를 받아요.</p>` : ''}
      <div class="day-list">${scores.map((s, i) => `<div><span>${i + 1}잔째</span><span class="stars-s">${'★'.repeat(E.starsFor(s))}</span><b>${s}</b></div>`).join('')}</div>
      <div class="ledger">
        <div><span>만족도 총합</span><b>${satisfaction} / ${scores.length * 100}</b></div>
        <div><span>기본급 (${rank.name})</span><span>${won(wage.base)}</span></div>
        <div><span>만족도 수당 (점당 ${won(E.RANKS[before.rank].rate)})</span><span>${won(wage.bonus)}</span></div>
        <div class="sum"><span>오늘 급여</span><b>${won(wage.total)}</b></div>
        <div><span>누적 급여</span><span>${won(next.money)}</span></div>
        <div><span>경험치</span><span>+${gainedXp}${p ? ` · ${Math.min(next.xp, p.xp).toLocaleString('ko-KR')}/${p.xp.toLocaleString('ko-KR')}` : ''}</span></div>
      </div>
      ${ready ? `<p class="promo-note">경험치를 모두 채웠어요. <b>${E.RANKS[next.rank + 1].name}</b> 진급 테스트를 볼 수 있습니다: 칵테일 ${p.count}잔, 평균 ${p.avg}점 이상.</p>` : ''}
      ${ready ? '<button class="btn-main" data-act="testIntro" type="button">진급 테스트 보기</button>' : ''}
      <button class="${ready ? 'btn-ghost' : 'btn-main'}" data-act="toHub" type="button">메인으로</button>`, (e) => {
      if (e.target.closest('[data-act="testIntro"]')) showTestIntro();
      else if (e.target.closest('[data-act="toHub"]')) { closeModal(); goHub('home'); }
    });
  }

  /* ---------- 진급 테스트 ---------- */
  function showTestIntro() {
    const c = S.career, p = E.RANKS[c.rank].promo, to = E.RANKS[c.rank + 1].name;
    openModal(`<h2>${to} 진급 테스트</h2>
      <p>점장이 무작위로 고른 칵테일 <b>${p.count}잔</b>을 만듭니다. 평균 <b>${p.avg}점 이상</b>이면 ${to}(으)로 진급해요.</p>
      <p class="muted">테스트 중에는 급여가 나오지 않아요. 떨어지면 하루 더 영업한 뒤 다시 볼 수 있습니다. 합격하면 남은 경험치는 다음 직급으로 넘어가요.</p>
      <button class="btn-main" data-act="testStart" type="button">테스트 시작</button>
      <button class="btn-ghost" data-act="testLater" type="button">다음에 보기</button>`, (e) => {
      if (e.target.closest('[data-act="testStart"]')) { closeModal(); hideHub(); S.careerPaused = false; S.practice = null; S.test = { count: p.count, avg: p.avg, scores: [], used: [] }; startRound(); }
      else if (e.target.closest('[data-act="testLater"]')) {
        closeModal();
        if (S.careerPaused) { S.careerPaused = false; S.running = true; } else goHub('home');
      }
    });
  }
  function showTestResult() {
    const t = S.test, from = E.RANKS[S.career.rank].name;
    const { pass, avg, next } = E.judgeTest(S.career, t.scores);
    next.tests = [{ day: S.career.day, to: E.RANKS[S.career.rank + 1].name, avg, pass }, ...(S.career.tests || [])].slice(0, 30);
    S.career = next; S.test = null; save(); renderStats();
    const to = E.RANKS[next.rank].name;
    openModal(`<h2>${pass ? `${to} 진급!` : '진급 테스트 불합격'}</h2>
      <div class="total"><b>${avg}</b> / 기준 ${t.avg}점</div>
      <div class="day-list">${t.scores.map((s, i) => `<div><span>${i + 1}잔째</span><span class="stars-s">${'★'.repeat(E.starsFor(s))}</span><b>${s}</b></div>`).join('')}</div>
      <p class="muted">${pass ? `이제 ${to} 바텐더예요. 기본급과 점당 수당이 올랐습니다 (기본급 ${won(E.RANKS[next.rank].base)}, 점당 ${won(E.RANKS[next.rank].rate)}).` : `${from} 바텐더로 하루 더 영업한 뒤 다시 응시할 수 있어요.`}</p>
      <button class="btn-main" data-act="toHub" type="button">메인으로</button>`, (e) => {
      if (e.target.closest('[data-act="toHub"]')) { closeModal(); goHub('home'); }
    });
  }
  function showCareer() {
    const c = S.career, rank = E.RANKS[c.rank], p = rank.promo;
    const rows = E.RANKS.map((r, i) => `<tr class="${i === c.rank ? 'cur' : ''}"><th>${r.name}</th><td class="num">${won(r.base)}</td><td class="num">${won(r.rate)}</td>`
      + `<td>${r.promo ? `EXP ${r.promo.xp.toLocaleString('ko-KR')} · ${r.promo.count}잔 평균 ${r.promo.avg}+` : '–'}</td></tr>`).join('');
    const ready = E.canTakeTest(c) && !S.test;
    const why = !p ? '최고 직급이에요.' : S.test ? '테스트 진행 중이에요.' : c.xp < p.xp ? `진급 테스트까지 경험치 ${(p.xp - c.xp).toLocaleString('ko-KR')} 남았어요.`
      : c.testLock ? '테스트에 떨어져서 하루 더 영업한 뒤 다시 볼 수 있어요.' : c.dayScores.length ? '오늘 영업을 마친 뒤에 응시할 수 있어요.' : '';
    openModal(`<h2>${rank.name} 바텐더</h2>
      <p class="muted">${c.day}일차 · 누적 급여 ${won(c.money)}</p>
      <div class="cmp-wrap"><table class="cmp"><thead><tr><th>직급</th><th class="num">기본급</th><th class="num">점당</th><th>진급 조건</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${why ? `<p class="muted">${why}</p>` : ''}
      ${ready ? '<button class="btn-main" data-act="testIntro" type="button">진급 테스트 보기</button>' : ''}
      <button class="${ready ? 'btn-ghost' : 'btn-main'}" data-act="closeCareer" type="button">닫기</button>`, (e) => {
      if (e.target.closest('[data-act="testIntro"]')) { S.running = false; showTestIntro(); }
      else if (e.target.closest('[data-act="closeCareer"]') || e.target.classList.contains('modal')) { closeModal(); S.running = !!S.order && S.careerPaused; S.careerPaused = false; }
    });
  }

  /* 레시피북 */
  function recipeCard(r, cur) {
    return `<div class="rcard ${cur ? 'cur' : ''}"><h3>${r.name}<small>${r.en}</small></h3>
      <div class="rmeta"><span>${ME[r.method].name}</span><span>${GL[r.glass].name} 잔</span><span>${IC[r.ice].name}</span><span>${GA[r.garnish].name}</span></div>
      ${procTags(r).length ? `<div class="rmeta proc">${procTags(r).map((x) => `<span>${x}</span>`).join('')}</div>` : ''}
      <ol>${r.steps.map((s) => `<li>${ING[s.ing].name} <span style="color:var(--muted)">${s.amt}</span>${s.alts.length ? ` <span style="color:var(--muted)">(${s.alts.map((a) => ING[a].name).join(', ')}도 가능)</span>` : ''}${s.top ? ` <span class="late">마무리 · ${STY[s.style].name}</span>` : ''}</li>`).join('')}</ol>
      ${r.special.length ? `<ul class="notes">${r.special.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}</div>`;
  }
  /* 칵테일 이야기 (유래). 레시피 아래에 붙인다 */
  const HIST = window.BAR_HISTORY || {};
  const LEVEL = { '확실': ['ok', '기록으로 확인됨'], '유력': ['likely', '널리 알려진 설'], '설 여러 개': ['multi', '여러 설이 있어요'], '불명': ['none', '알려진 창작자 없음'] };
  function historyCard(r) {
    const h = HIST[r.id]; if (!h) return '';
    const [cls, label] = LEVEL[h.level] || ['likely', h.level];
    const val = (v) => esc(v && v !== '—' ? v : '알 수 없음');
    return `<section class="hcard"><h4>이 칵테일 이야기 <span class="lvl ${cls}">${label}</span></h4>
      <dl><dt>시기</dt><dd>${val(h.era)}</dd><dt>장소</dt><dd>${val(h.place)}</dd><dt>만든 사람</dt><dd>${val(h.creator)}</dd></dl>
      <p>${esc(h.story)}</p></section>`;
  }
  /* 칵테일 연습: 메이킹 전에 레시피와 이야기를 먼저 보여준다 */
  function showPracticePreview(id) {
    const r = RC[id];
    openModal(`<h2>${r.name} 연습</h2>
      <p class="muted">레시피를 확인하고 시작하세요. 시간 제한은 없고, 만드는 중에도 레시피북을 볼 수 있어요.</p>
      ${recipeCard(r, false)}${historyCard(r)}
      <button class="btn-main" data-act="practiceGo" type="button">만들기 시작</button>
      <button class="btn-ghost" data-act="practiceBack" type="button">목록으로</button>`, (e) => {
      if (e.target.closest('[data-act="practiceGo"]')) { closeModal(); startPractice(id); }
      else if (e.target.closest('[data-act="practiceBack"]') || e.target.classList.contains('modal')) closeModal();
    });
  }
  function procTags(r) {
    const P = r.proc, out = [];
    if (P.rim) out.push(RIM[P.rim].name);
    if (P.rinse) out.push('압생트 린스');
    if (P.warm) out.push('잔 데우기');
    ['muddle', 'dry', 'swizzle', 'topstir'].forEach((k) => { if (P[k]) out.push(PR[k].name); });
    return out;
  }
  /* 이 칵테일에 필요한 공정만 화면에 보여준다 */
  const needsPrep = () => { const P = S.order.proc; return !!(P.rim || P.rinse || P.warm); };
  const extraProcs = (finish = false) => D.procs.filter((x) => S.order.proc[x.id] && !!x.finish === finish);
  function bookList() {
    const q = S.bookQuery.trim().toLowerCase();
    const list = D.recipes.filter((x) => !q || x.name.includes(q) || x.en.toLowerCase().includes(q));
    return list.length
      ? list.map((x) => `<button type="button" data-book="${x.id}" class="${x.id === S.bookId ? 'on' : ''}">${x.name}</button>`).join('')
      : '<span class="muted">찾는 칵테일이 없어요</span>';
  }
  function renderBook() {
    const r = RC[S.bookId] || S.order;
    openModal(`<h2>레시피북</h2>
      ${S.running && !S.practice ? '<div class="drain">펼쳐 둔 동안 손님 인내심이 1.5배 빨리 줄어요</div>' : ''}
      <div id="bookCard">${recipeCard(r, r.id === S.order.id)}${historyCard(r)}</div>
      <input class="search" id="bookSearch" type="search" placeholder="칵테일 이름 검색 (한글·영문)" value="${S.bookQuery}">
      <div class="rlist" id="bookList">${bookList()}</div>
      <button class="btn-main" data-act="closeBook" type="button">덮기</button>`, (e) => {
      const b = e.target.closest('[data-book]');
      if (b) {
        S.bookId = b.dataset.book;
        $('#bookCard').innerHTML = recipeCard(RC[S.bookId], S.bookId === S.order.id) + historyCard(RC[S.bookId]);
        $('#bookList').innerHTML = bookList();
        $('.sheet').scrollTop = 0;
        return;
      }
      if (e.target.closest('[data-act="closeBook"]') || e.target.classList.contains('modal')) { S.bookOpen = false; closeModal(); }
    });
    $('#bookSearch').addEventListener('input', (e) => { S.bookQuery = e.target.value; $('#bookList').innerHTML = bookList(); });
  }

  /* ---------- 메이킹 미니게임 ---------- */
  /* kind: 메이킹 기법(build·shake·stir·throw) 또는 추가 공정(muddle·dry·swizzle)
   * play: timing = 왕복 커서 탭, gauge = 누르고 떼기, mash = 연타, swizzle = 좌우 번갈아 탭, tap = 한 번 */
  const MG = {
    build: { name: '빌드', how: '바스푼으로 잔 안을 가볍게 한 번 저어 주세요.', pad: '탭', play: 'tap' },
    shake: { name: '셰이킹', how: '커서가 초록 구간에 들어올 때 탭하세요. 4번 흔듭니다.', pad: '여기를 탭', play: 'timing', taps: 4 },
    stir: { name: '스터', how: '꾹 누르고 있으면 희석이 진행됩니다. 초록 구간에서 손을 떼세요.', pad: '꾹 누르기', play: 'gauge', rate: 0.33, times: 1 },
    throw: { name: '쓰로잉', how: '꾹 누르면 틴을 벌리며 높이 던집니다. 초록 구간에서 떼세요. 3번 던집니다.', pad: '꾹 누르기', play: 'gauge', rate: 0.55, times: 3 },
    muddle: { name: '머들', how: '3초 동안 연타해 재료를 으깨세요. 7~10번이 적당하고, 너무 많이 하면 쓴맛이 나요.', pad: '연타!', play: 'mash' },
    dry: { name: '드라이 셰이크', how: '얼음 없이 흔들어 거품을 냅니다. 커서가 초록 구간에 들어올 때 3번 탭하세요.', pad: '여기를 탭', play: 'timing', taps: 3 },
    swizzle: { name: '스위즐', how: '3초 동안 왼쪽과 오른쪽을 번갈아 탭해 스위즐 스틱을 비비세요.', play: 'swizzle' },
    topstir: { name: '가볍게 섞기', how: '탄산이 빠지지 않게 바스푼으로 잔 안을 한 번만 살짝 저어 주세요.', pad: '탭', play: 'tap' }
  };
  /* ---------- 메이킹 모션 ----------
   * 미니게임 화면 위쪽에 도구와 용기를 그리고, 조작에 맞춰 움직인다.
   *   셰이킹·드라이 셰이크: 셰이커가 계속 흔들림 / 스터: 누르는 동안 바스푼이 원을 그림
   *   쓰로잉: 누르는 동안 위 틴이 올라가며 물줄기가 길어짐 / 빌드: 탭하면 바스푼이 두 바퀴
   *   머들: 탭마다 머들러가 내려찍음 / 스위즐: 좌우 탭에 맞춰 스틱이 비틀림 */
  function artVessel(kind) {
    const v = ME[S.method] && ME[S.method].vessel;
    if (kind === 'shake' || kind === 'dry') return 'shaker';
    if (kind === 'stir') return 'mixing_glass';
    if (kind === 'muddle') return v || S.glass || 'rocks';
    return S.glass || v || 'highball';
  }
  function mgArt(kind) {
    const lq = liquid();
    if (kind === 'throw') {
      return `<div class="mg-art throw" id="mgArt" style="--v:0;--liq:${lq.color || 'rgba(236,228,214,.6)'}">
        <div class="tin top"></div><div class="stream"></div><div class="tin bot"><i></i><b></b><b></b><b></b></div></div>`;
    }
    const vid = artVessel(kind), g = SH[vid], isGlass = !!GL[vid];
    // 셰이커·믹싱 글라스에는 큐브 얼음. 드라이 셰이크와 머들은 얼음을 넣기 전이라 비워 둔다
    const ice = isGlass ? S.ice : (kind === 'dry' || kind === 'muddle') ? null : 'cube';
    const vessel = vesselSVG(vid, { total: lq.total, color: lq.color, ice, rim: isGlass ? S.rim : null });
    const deep = g.bot - 8;
    let tool = '';
    if (kind === 'stir' || kind === 'build' || kind === 'topstir') tool = `<g class="tool spoon"><line x1="60" y1="-26" x2="60" y2="${deep}" stroke="#cfd3d8" stroke-width="2.6" stroke-linecap="round"/>`
      + `<path d="M60 -10 q 3 4 0 8 q -3 4 0 8 q 3 4 0 8" fill="none" stroke="#9aa0a6" stroke-width="1.4"/><circle cx="60" cy="-26" r="3.4" fill="#cfd3d8"/></g>`;
    if (kind === 'muddle') tool = `<g class="tool muddler"><rect x="53" y="${g.top - 70}" width="14" height="${Math.min(110, deep - g.top + 60)}" rx="6" fill="#c8a06a" stroke="#8a6a3a" stroke-width="1.2"/>`
      + `<rect x="51" y="${g.top - 70 + Math.min(110, deep - g.top + 60) - 10}" width="18" height="10" rx="3" fill="#2a2a2a"/></g>`;
    if (kind === 'swizzle') tool = `<g class="tool stick"><line x1="60" y1="-26" x2="60" y2="${deep}" stroke="#d9b98a" stroke-width="3" stroke-linecap="round"/>`
      + [0, 72, 144, 216, 288].map((a) => `<line x1="60" y1="${deep}" x2="${(60 + 9 * Math.cos(a * Math.PI / 180)).toFixed(1)}" y2="${(deep + 3 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#d9b98a" stroke-width="2.2" stroke-linecap="round"/>`).join('') + '</g>';
    const shaking = kind === 'shake' || kind === 'dry' ? ' shaking' : '';
    return `<div class="mg-art" id="mgArt"><div class="v${shaking}">${vessel}<svg viewBox="0 -30 120 190" aria-hidden="true">${tool}</svg></div></div>`;
  }
  /* 같은 애니메이션을 연달아 다시 재생 */
  function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }

  function openMinigame(kind, onDone) {
    const c = MG[kind];
    S.mg = { kind, c, onDone, t: 0, pos: 0, hits: 0, taps: 0, v: 0, holding: false, vals: [], count: 0, last: null, started: false, done: false };
    let meter = '';
    if (c.play === 'timing') meter = `<div class="meter"><div class="zone" style="left:38%;width:24%"></div><div class="cur" id="mgCur"></div></div>`;
    if (c.play === 'gauge') meter = `<div class="meter"><div class="bar" id="mgBar" style="width:0"></div><div class="zone" style="left:64%;width:12%"></div></div>`;
    if (c.play === 'mash' || c.play === 'swizzle') meter = `<div class="meter"><div class="bar" id="mgBar" style="width:0"></div></div>`;
    const pad = c.play === 'swizzle'
      ? '<div class="mg-pad split" id="mgPad"><span data-side="L">왼쪽</span><span data-side="R">오른쪽</span></div>'
      : `<div class="mg-pad" id="mgPad">${c.pad}</div>`;
    openModal(`<h2>${c.name}</h2><p class="muted">${c.how}</p>${mgArt(kind)}${meter}<div class="mg-info" id="mgInfo"></div>${pad}<div class="mg-result" id="mgRes"></div>`);
    const padEl = $('#mgPad');
    padEl.addEventListener('pointerdown', mgDown);
    padEl.addEventListener('pointerup', mgUp);
    padEl.addEventListener('pointercancel', mgUp);
    mgInfo();
  }
  function mgInfo() {
    const m = S.mg, el = $('#mgInfo'); if (!m || !el) return;
    const p = m.c.play, left = `${m.started ? `남은 시간 ${Math.max(0, 3 - m.t).toFixed(1)}초` : '첫 탭부터 3초'}`;
    if (p === 'timing') el.innerHTML = `<span>흔든 횟수 ${m.taps}/${m.c.taps}</span><span>적중 ${m.hits}</span>`;
    else if (p === 'gauge' && m.c.times > 1) el.innerHTML = `<span>던진 횟수 ${m.vals.length}/${m.c.times}</span><span></span>`;
    else if (p === 'mash') el.innerHTML = `<span>${left}</span><span>${m.count}회</span>`;
    else if (p === 'swizzle') el.innerHTML = `<span>${left}</span><span>${m.count}회</span>`;
    else el.innerHTML = '';
  }
  function flash(t) { const r = $('#mgRes'); if (r) r.textContent = t; }
  const judge = (q) => (q >= 0.9 ? '완벽해요' : q >= 0.6 ? '괜찮아요' : '아쉬워요');
  function mgDown(e) {
    const m = S.mg; if (!m || m.done) return;
    e.preventDefault();
    const p = m.c.play;
    if (p === 'tap') { replay($('#mgArt'), 'swirl'); return mgFinish(E.minigame.build()); }
    if (p === 'timing') {
      m.taps++; const hit = m.pos >= 0.38 && m.pos <= 0.62; if (hit) m.hits++;
      replay($('#mgArt'), hit ? 'hit' : 'miss');
      flash(hit ? '좋아요!' : '빗나감'); mgInfo();
      if (m.taps >= m.c.taps) mgFinish(E.minigame.shake(m.hits, m.c.taps));
      return;
    }
    if (p === 'mash') { m.started = true; m.count++; replay($('#mgArt'), 'press'); mgInfo(); return; }
    if (p === 'swizzle') {
      const side = e.target.closest('[data-side]')?.dataset.side; if (!side) return;
      m.started = true;
      if (side !== m.last) { m.count++; m.last = side; }
      const art = $('#mgArt'); if (art) { art.classList.toggle('swz-l', side === 'L'); art.classList.toggle('swz-r', side === 'R'); }
      e.target.closest('[data-side]').classList.add('hit'); setTimeout(() => e.target.closest('[data-side]')?.classList.remove('hit'), 90);
      mgInfo(); return;
    }
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* 미지원 */ }
    m.holding = true; m.v = 0; $('#mgPad').classList.add('active');
    const art = $('#mgArt'); if (art) { art.classList.add('holding'); art.style.setProperty('--v', 0); }
  }
  function gaugeRelease() {
    const m = S.mg; m.holding = false; $('#mgPad').classList.remove('active');
    const art = $('#mgArt'); if (art) art.classList.remove('holding');
    m.vals.push(m.v); mgInfo();
    if (m.vals.length < m.c.times) { flash(judge(E.minigame.gauge(m.v))); return; }
    mgFinish(m.c.times > 1 ? E.minigame.throw(m.vals) : E.minigame.gauge(m.v));
  }
  function mgUp() { const m = S.mg; if (!m || m.done || !m.holding) return; gaugeRelease(); }
  function mgTick(dt) {
    const m = S.mg; if (!m || m.done) return;
    const p = m.c.play;
    if (p === 'timing') {
      m.t += dt; const ph = (m.t * 1.15) % 2; m.pos = ph < 1 ? ph : 2 - ph;
      const c = $('#mgCur'); if (c) c.style.left = (m.pos * 100) + '%';
    } else if (p === 'gauge' && m.holding) {
      m.v = Math.min(1, m.v + m.c.rate * dt);
      const b = $('#mgBar'); if (b) b.style.width = (m.v * 100) + '%';
      const art = $('#mgArt'); if (art) art.style.setProperty('--v', m.v.toFixed(3));
      if (m.v >= 1) gaugeRelease();
    } else if ((p === 'mash' || p === 'swizzle') && m.started) {
      m.t += dt; const b = $('#mgBar'); if (b) b.style.width = Math.min(100, (m.t / 3) * 100) + '%';
      mgInfo();
      if (m.t >= 3) mgFinish(p === 'mash' ? E.minigame.muddle(m.count) : E.minigame.swizzle(m.count));
    }
  }
  function mgFinish(q) {
    const m = S.mg; m.done = true;
    $('#mgPad').classList.remove('active');
    const art = $('#mgArt'); if (art) { art.classList.remove('holding'); art.querySelector('.v')?.classList.remove('shaking'); art.classList.add('settle'); }
    flash(judge(q));
    setTimeout(() => {
      if (S.mg !== m) return;
      closeModal(); S.mg = null; m.onDone(q); renderAll();
    }, 850);
  }

  /* ---------- 제공 & 결과 ---------- */
  function serve() {
    S.running = false;
    const res = E.scoreDrink(S.order, { method: S.method, methodQ: S.methodQ, picks: S.picks, proc: S.proc, rim: S.rim, rinse: S.rinse, warm: S.warm, styles: S.styles }, S.patience / S.patienceMax);
    record(res.total);
    showResult(res);
  }
  function timeout() {
    S.running = false; S.bookOpen = false; S.mg = null; record(0);
    openModal(`<h2>손님이 기다리다 떠났어요</h2><p class="muted">${S.customer} 님이 ${S.order.name}을(를) 기다리다 자리를 떴습니다. 이번 주문은 0점이에요.</p>
      ${recipeCard(S.order, true)}${kickNote()}<button class="btn-main" data-act="nextGuest" type="button">${nextLabel()}</button>`, onResultClick);
  }
  /* 한 잔의 점수를 오늘 영업 또는 진급 테스트에 기록 */
  function record(score) {
    if (S.ranked) { S.ranked.scores.push(score); S.ranked.names.push(S.order.name); renderStats(); return; }
    const b = S.career.book[S.order.id] = S.career.book[S.order.id] || { served: 0, best: 0, practice: 0, practiceBest: 0 };
    if (S.practice) { b.practice++; b.practiceBest = Math.max(b.practiceBest, score); save(); return; }
    b.served++; b.best = Math.max(b.best, score);
    if (S.test) S.test.scores.push(score);
    else S.career.dayScores.push(score);
    save(); renderStats();
  }
  /* 영업 중 두 잔 연속 50점 미만이면 그날 영업 종료 (메이킹 섹션에서 쫓겨남) */
  const KICK_SCORE = 50;
  function isKicked(c = S.career) {
    const s = c.dayScores, n = s.length;
    return n >= 2 && s[n - 1] < KICK_SCORE && s[n - 2] < KICK_SCORE;
  }
  const dayOver = () => S.career.dayScores.length >= PER_DAY || isKicked();
  /* 영업 중 결과 화면에 붙는 경고 */
  function kickNote() {
    if (S.test || S.practice || S.ranked) return '';
    const s = S.career.dayScores, last = s[s.length - 1];
    if (isKicked()) return `<p class="kick">두 잔 연속 ${KICK_SCORE}점 미만이에요. 오늘은 메이킹 섹션에서 쫓겨났습니다.</p>`;
    if (last < KICK_SCORE && s.length < PER_DAY) return `<p class="warn-note">${KICK_SCORE}점 미만이에요. 다음 잔도 ${KICK_SCORE}점 미만이면 오늘 영업이 끝나요.</p>`;
    return '';
  }
  function nextLabel() {
    if (S.practice) return '다시 만들기';
    if (S.ranked) return S.ranked.scores.length >= RANKED_COUNT ? '랭킹 결과 보기' : '다음 칵테일';
    if (S.test) return S.test.scores.length >= S.test.count ? '테스트 결과 보기' : '다음 테스트 칵테일';
    return isKicked() ? '오늘 영업 종료' : S.career.dayScores.length >= PER_DAY ? '영업 마감' : '다음 손님 받기';
  }
  function afterDrink() {
    if (S.practice) return startPractice(S.practice);
    if (S.ranked) return S.ranked.scores.length >= RANKED_COUNT ? showRankResult() : startRound();
    if (S.test && S.test.scores.length >= S.test.count) showTestResult();
    else if (!S.test && dayOver()) showDaySummary();
    else startRound();
  }
  function onResultClick(e) {
    if (e.target.closest('[data-act="nextGuest"]')) { closeModal(); afterDrink(); }
    else if (e.target.closest('[data-act="toPractice"]')) { closeModal(); goHub('practice'); }
  }

  function showResult(res) {
    const r = S.order;
    const row = (label, want, got, cls) => `<tr><th>${label}</th><td>${want}</td><td class="${cls}">${got}</td></tr>`;
    let rows = row('기법', ME[r.method].name, `${ME[S.method].name} (${Math.round(S.methodQ * 100)}%)`, S.method === r.method ? 'ok' : 'ng');
    r.steps.forEach((s, i) => {
      const got = S.picks[i];
      rows += row(`재료 ${i + 1}${s.top ? ' · 마무리' : ''}`, ING[s.ing].name + (s.alts.length ? ` / ${s.alts.map((a) => ING[a].name).join(' / ')}` : ''), got ? ING[got].name : '–', E.isRight(s, got) ? 'ok' : 'ng');
    });
    const yes = (v) => (v ? '함' : '안 함');
    const procText = (it, side) => {
      const v = it[side];
      if (it.key === 'rim') return RIM[v].name;
      if (it.key === 'style') return v ? STY[v].name : '–';
      if (side === 'did' && v && it.q != null) return `함 (${Math.round(it.q * 100)}%)`;
      return yes(v);
    };
    if (res.items.length) {
      rows += '<tr class="sub"><th colspan="3">공정</th></tr>';
      res.items.forEach((it) => {
        const label = it.key === 'style' ? `마무리 · ${ING[r.steps[it.step].ing].name}` : it.label;
        rows += row(label, procText(it, 'need'), procText(it, 'did'), it.credit >= 0.99 ? 'ok' : it.credit > 0 ? '' : 'ng');
      });
    }
    const ref = row('잔', GL[r.glass].name, S.glass ? GL[S.glass].name : '–', '')
      + row('얼음', IC[r.ice].name, S.ice ? IC[S.ice].name : '–', '')
      + row('가니쉬', GA[r.garnish].name, S.garnish ? GA[S.garnish].name : '–', '');
    const verdict = res.stars >= 5 ? '손님이 감탄했어요' : res.stars >= 4 ? '손님이 만족했어요' : res.stars >= 3 ? '무난하게 마셨어요' : res.stars >= 2 ? '손님이 고개를 갸웃했어요' : '손님이 한 모금 마시고 내려놓았어요';
    openModal(`<h2>${r.name}</h2>
      <div class="stars">${'★'.repeat(res.stars)}<span class="off">${'★'.repeat(5 - res.stars)}</span></div>
      <div class="total"><b>${res.total}</b> / 100 · ${verdict}</div>
      <div class="parts">${res.parts.map((p) => `<div class="part"><span>${p.label}</span><div class="track"><i style="width:${(p.score / p.max) * 100}%"></i></div><span class="n">${p.score}/${p.max}</span></div>`).join('')}</div>
      <div class="cmp-wrap"><table class="cmp"><thead><tr><th></th><th>레시피</th><th>내가 만든 것</th></tr></thead><tbody>${rows}
        <tr class="sub"><th colspan="3">참고 · 점수 제외</th></tr>${ref}</tbody></table></div>
      ${r.special.length ? `<ul class="notes">${r.special.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
      ${kickNote()}
      <button class="btn-main" data-act="nextGuest" type="button">${nextLabel()}</button>
      ${S.practice ? '<button class="btn-ghost" data-act="toPractice" type="button">연습 목록으로</button>' : ''}`, onResultClick);
  }

  function startRound() { newOrder(); renderCustomer(true); renderAll(); S.running = true; }
  function startPractice(id) { hideHub(); S.test = null; S.practice = id; newOrder(RC[id]); renderCustomer(true); renderAll(); S.running = true; }
  function startRanked() { hideHub(); S.practice = null; S.test = null; S.ranked = { scores: [], used: [], names: [] }; startRound(); }
  function startDay() { hideHub(); S.practice = null; S.career.started = true; save(); startRound(); }

  /* ---------- 랭킹 (공유 저장소) ----------
   * ranking/<viewer id> 문서 하나 = 그 사람의 최고 기록. 모두 읽고, 각자 자기 문서만 씀 */
  const ON = { db: null, user: null, myId: null, canPost: null, board: [], state: 'loading', sb: null, loadedAt: 0 };
  /* GitHub(단독 실행) 버전: Supabase 순위표 (src/online-supabase.js가 있을 때만) */
  async function initSupabase() {
    ON.sb = window.BAR_ONLINE;
    try { const r = await ON.sb.init(); ON.myId = r.myId; ON.canPost = r.canPost; } catch (e) { ON.state = 'error'; refreshBoard(); return; }
    await loadBoard();
  }
  async function loadBoard() {
    if (!ON.sb) return;
    try {
      ON.board = (await ON.sb.top(50)).map((x) => ({ id: x.id, name: String(x.name || '').slice(0, 16), score: Number(x.score) || 0, rank: String(x.rank || '').slice(0, 8), at: String(x.at || '') }));
      ON.state = 'ok'; ON.loadedAt = Date.now();
    } catch (e) { ON.state = 'error'; }
    refreshBoard();
  }
  async function initOnline() {
    if (window.BAR_ONLINE) return initSupabase();
    const use = (n) => (window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
    [ON.user, ON.db] = await Promise.all([use('user'), use('db')]);
    if (ON.user) {
      try { ON.myId = await ON.user.id(); } catch (e) { ON.myId = null; }
      try { ON.canPost = await ON.user.can('data.write'); } catch (e) { ON.canPost = null; }
      if (!S.career.nick) { try { const me = await ON.user.me(); if (me && me.name) S.career.nick = me.name.slice(0, 12); } catch (e) { /* 이름 없음 */ } }
    }
    if (!ON.db) { ON.state = 'off'; refreshBoard(); return; }
    const timer = setTimeout(() => { if (ON.state === 'loading') { ON.state = 'slow'; refreshBoard(); } }, 10000);
    ON.db.collection('ranking').orderBy('score', 'desc').limit(50).onSnapshot((snap) => {
      ON.board = snap.docs.map((d) => { const x = d.data() || {}; return { id: d.id, name: String(x.name || '').slice(0, 16), score: Number(x.score) || 0, rank: String(x.rank || '').slice(0, 8), at: String(x.at || '') }; });
      if (!snap.metadata.fromCache) { clearTimeout(timer); ON.state = 'ok'; } else if (ON.state === 'loading') ON.state = 'cache';
      refreshBoard();
    }, () => { clearTimeout(timer); ON.state = 'error'; refreshBoard(); });
  }
  function refreshBoard() { const el = $('#board'); if (el) el.innerHTML = boardHTML(); }
  function boardHTML() {
    if (ON.state === 'off') return '<p class="muted">순위표는 claude.ai에 로그인한 상태로 열었을 때 볼 수 있어요. 랭킹 도전은 지금도 할 수 있습니다.</p>';
    if (ON.state === 'error') return `<p class="muted">순위표를 불러오지 못했어요. ${ON.sb ? '<button class="link" data-act="boardReload" type="button">다시 불러오기</button>' : '페이지를 다시 열어 주세요.'}</p>`;
    if (ON.state === 'loading') return '<p class="muted">순위표를 불러오는 중…</p>';
    const note = ON.state === 'slow' ? '<p class="muted">순위표 서버에 아직 연결되지 않았어요.</p>' : '';
    if (!ON.board.length) return note + '<p class="muted">아직 올라온 기록이 없어요. 첫 기록의 주인공이 되어 보세요.</p>';
    return note + ON.board.map((r, i) => `<div class="brow ${r.id === ON.myId ? 'me' : ''}"><span class="bn">${i + 1}</span>`
      + `<span class="bname"><span>${esc(r.name || '이름 없음')}${r.id === ON.myId ? '<em class="mine">나</em>' : ''}</span><small>${esc(r.rank)}${r.at ? ` · ${esc(r.at.slice(5, 10).replace('-', '/'))}` : ''}</small></span>`
      + `<b>${r.score}</b></div>`).join('');
  }
  function postBlockHTML() {
    if (ON.sb && !ON.myId) return '<p class="muted">지금은 순위표 서버에 연결되지 않아 기록을 올릴 수 없어요. 내 최고 기록은 이 기기에 저장됐어요.</p>';
    if (!ON.sb && (!ON.db || !ON.myId)) return '<p class="muted">기록을 올리려면 claude.ai에 로그인한 상태로 이 페이지를 열어야 해요.</p>';
    if (ON.canPost === false) return '<p class="muted">이 링크로는 순위표를 볼 수만 있고 기록을 올릴 수는 없어요. 기록을 올리려면 공유한 사람에게 참여(Contributor) 권한을 받아야 합니다.</p>';
    return `<div class="post"><label for="rankNick">순위표에 표시할 이름</label>
      <div class="post-row"><input class="search" id="rankNick" maxlength="12" value="${esc(S.career.nick)}" placeholder="이름 (12자까지)"><button class="btn-main" data-act="rankPost" type="button">기록 올리기</button></div>
      <p class="muted" id="postMsg"></p></div>`;
  }
  async function postScore(total, scores, nick) {
    const msg = (t) => { const el = $('#postMsg'); if (el) el.textContent = t; };
    const btn = $('[data-act="rankPost"]');
    if (!nick) return msg('이름을 입력해 주세요.');
    if (btn) btn.disabled = true;
    S.career.nick = nick; save();
    if (ON.sb) {
      const body = { name: nick, score: total, scores, rank: E.RANKS[S.career.rank].name, at: new Date().toISOString() };
      try {
        const cur = await ON.sb.mine();
        if (cur && Number(cur.score) > total) { msg(`이미 올린 기록(${cur.score}점)이 더 높아서 그대로 둘게요.`); return; }
        await ON.sb.post(body);
        msg('순위표에 올렸어요.'); if (btn) btn.textContent = '올림';
        loadBoard();
      } catch (e) { if (btn) btn.disabled = false; msg('기록을 올리지 못했어요. 잠시 후 다시 눌러 주세요.'); }
      return;
    }
    const ref = ON.db.doc('ranking/' + ON.myId);
    const body = { name: nick, score: total, scores, rank: E.RANKS[S.career.rank].name, at: new Date().toISOString() };
    try {
      const cur = await ref.get();
      if (cur.exists && Number((cur.data() || {}).score) > total) { msg(`이미 올린 기록(${(cur.data() || {}).score}점)이 더 높아서 그대로 둘게요.`); return; }
      try { await ref.set(body); } catch (e) { if (e && e.code === 'unavailable') { await new Promise((r) => setTimeout(r, 600 + Math.random() * 600)); await ref.set(body); } else throw e; }
      msg('순위표에 올렸어요.');
      if (btn) btn.textContent = '올림';
    } catch (e) {
      if (btn) btn.disabled = false;
      msg(e && e.code === 'invalid_argument' ? '이 링크로는 기록을 올릴 권한이 없어요.'
        : e && e.code === 'quota_exceeded' ? '순위표 저장 공간이 가득 찼어요. 게임 주인에게 알려 주세요.'
        : '기록을 올리지 못했어요. 잠시 후 다시 눌러 주세요.');
    }
  }
  function showRankResult() {
    const R = S.ranked, total = R.scores.reduce((s, x) => s + x, 0), prevBest = S.career.rankBest;
    if (total > prevBest) { S.career.rankBest = total; save(); }
    S.running = false;
    openModal(`<h2>랭킹 도전 결과</h2>
      <div class="total"><b>${total}</b> / ${RANKED_COUNT * 100}${total > prevBest ? ' · 내 최고 기록!' : prevBest ? ` · 내 최고 ${prevBest}점` : ''}</div>
      <div class="day-list">${R.scores.map((s, i) => `<div><span>${i + 1}</span><span>${esc(R.names[i])}</span><b>${s}</b></div>`).join('')}</div>
      ${postBlockHTML()}
      <button class="btn-ghost" data-act="toRanking" type="button">순위표 보기</button>
      <button class="btn-ghost" data-act="toHome" type="button">메인으로</button>`, (e) => {
      if (e.target.closest('[data-act="rankPost"]')) postScore(total, R.scores.slice(), ($('#rankNick').value || '').trim().slice(0, 12));
      else if (e.target.closest('[data-act="toRanking"]')) { closeModal(); goHub('ranking'); }
      else if (e.target.closest('[data-act="toHome"]')) { closeModal(); goHub('home'); }
    });
  }

  /* ---------- 메인 화면 (영업일 사이) ---------- */
  function goHub(tab) {
    S.running = false; S.practice = null; S.mg = null; S.bookOpen = false;
    S.ranked = null;
    if (tab) S.hubTab = tab;
    renderStats(); renderHub();
    $('#hub').hidden = false; $('#hub').scrollTop = 0;
    maybeShowDailyTip();
  }
  function hideHub() { $('#hub').hidden = true; }
  /* 오늘의 칵테일: 영업을 시작하기 전 메인 화면에서 하루 한 번, 무작위 칵테일의 레시피와 이야기를 띄운다 */
  function maybeShowDailyTip() {
    const c = S.career;
    if (S.hubTab !== 'home' || c.dayScores.length || c.tipDay === c.day || $('#modalRoot').innerHTML) return;
    const pool = D.recipes.filter((r) => r.id !== c.tipId);
    const r = pool[Math.floor(Math.random() * pool.length)];
    c.tipDay = c.day; c.tipId = r.id; save();
    openModal(`<div class="tip-head"><div><small>${c.day}일차 영업 전</small><h2>오늘의 칵테일</h2></div>
        <button class="x-close" data-act="tipClose" type="button" aria-label="닫기">×</button></div>
      ${recipeCard(r, false)}${historyCard(r)}`, (e) => {
      if (e.target.closest('[data-act="tipClose"]') || e.target.classList.contains('modal')) closeModal();
    });
  }
  function careerTotals() {
    const c = S.career, rows = Object.values(c.book);
    const served = rows.reduce((s, b) => s + b.served, 0);
    const allScores = c.history.flatMap((h) => h.scores);
    return {
      served, kinds: rows.filter((b) => b.served).length,
      avg: allScores.length ? (allScores.reduce((s, x) => s + x, 0) / allScores.length).toFixed(1) : '–',
      best: allScores.length ? Math.max(...allScores) : '–'
    };
  }
  function renderHub() {
    const c = S.career, rank = E.RANKS[c.rank], p = rank.promo, midDay = c.dayScores.length > 0, ready = E.canTakeTest(c);
    const tabs = [['home', '홈'], ['practice', '연습'], ['ranking', '랭킹'], ['records', '기록']];
    let body = '';
    if (S.hubTab === 'home') {
      const tot = careerTotals(), last = c.history.slice(0, 3);
      body = `<section class="hub-card day">
          <div class="day-no">${c.day}<small>일차</small></div>
          <div class="day-meta"><b>${rank.name} 바텐더</b><span>${midDay ? `오늘 ${c.dayScores.length}/${PER_DAY}잔 완료` : '오늘 영업 전'}</span><span>누적 급여 ${won(c.money)}</span></div>
        </section>
        <section class="hub-card">
          <div class="xp-row"><span>${p ? `${E.RANKS[c.rank + 1].name} 진급까지` : '최고 직급'}</span><span class="n">${p ? `${Math.min(c.xp, p.xp).toLocaleString('ko-KR')} / ${p.xp.toLocaleString('ko-KR')}` : 'MAX'}</span></div>
          <div class="xp big"><i style="width:${p ? Math.min(100, (c.xp / p.xp) * 100) : 100}%"></i></div>
          ${p ? `<p class="muted">진급 테스트: 칵테일 ${p.count}잔, 평균 ${p.avg}점 이상${c.testLock ? ' · 불합격 후 하루 더 영업하면 다시 볼 수 있어요' : ''}</p>` : ''}
        </section>
        ${ready ? `<button class="btn-test" data-act="hubTest" type="button">${E.RANKS[c.rank + 1].name} 진급 테스트 보기</button>` : ''}
        <button class="btn-main btn-start" data-act="hubStart" type="button">${midDay ? `${c.day}일차 영업 이어가기` : `${c.day}일차 영업 시작`}</button>
        <div class="hub-row">
          <button class="btn-ghost" data-act="hubTab" data-tab="practice" type="button" ${midDay ? 'disabled' : ''}>칵테일 연습</button>
          <button class="btn-ghost" data-act="hubBook" type="button">레시피북</button>
        </div>
        ${midDay ? '<p class="muted">칵테일 연습은 오늘 영업을 마친 뒤에 할 수 있어요.</p>' : ''}
        <section class="hub-card">
          <h3>지금까지</h3>
          <div class="tiles4">
            <div><b>${c.history.length}</b><span>영업일</span></div>
            <div><b>${tot.served}</b><span>만든 잔</span></div>
            <div><b>${tot.avg}</b><span>평균 점수</span></div>
            <div><b>${tot.kinds}<small>/100</small></b><span>만든 칵테일</span></div>
          </div>
        </section>
        ${last.length ? `<section class="hub-card"><h3>최근 영업</h3>${dayRows(last)}</section>` : ''}
        ${!c.started ? `<section class="hub-card"><h3>처음이라면</h3><ol class="howto">
          <li><b>기법</b>을 고릅니다. 셰이킹은 셰이커, 스터는 믹싱 글라스, 쓰로잉은 보스턴 셰이커에 담고, 빌드는 잔과 얼음을 먼저 고른 뒤 잔에 바로 담습니다.</li>
          <li><b>재료</b>를 하나씩 고릅니다. 머들·드라이 셰이크·스위즐이 필요한 칵테일은 재료를 담은 뒤 <b>추가 공정</b>을 합니다.</li>
          <li>기법에 맞춰 짧은 <b>메이킹</b> 미니게임을 합니다.</li>
          <li><b>잔</b>(필요하면 림·린스·잔 데우기)과 <b>얼음</b>을 고르고, 메이킹 후 넣는 재료가 있으면 <b>마무리</b>에서 넣는 방식과 함께 고릅니다.</li>
          <li><b>가니쉬</b>를 올려 <b>제공</b>하면 점수가 나옵니다.</li>
        </ol><p class="muted">하루 ${PER_DAY}잔. 만족도(점수) 총합만큼 급여와 경험치를 받고, 경험치를 채우면 진급 테스트를 볼 수 있어요. 영업 중 레시피북을 펴 두면 손님이 1.5배 빨리 지칩니다.</p></section>` : ''}`;
    } else if (S.hubTab === 'practice') {
      const q = S.hubQuery.trim().toLowerCase();
      const list = D.recipes.filter((r) => (S.hubMethod === 'all' || r.method === S.hubMethod) && (!q || r.name.includes(q) || r.en.toLowerCase().includes(q)));
      body = midDay
        ? '<section class="hub-card"><p>칵테일 연습은 오늘 영업을 마친 뒤에 할 수 있어요.</p></section>'
        : `<p class="muted">원하는 칵테일을 골라 시간 제한 없이 만들어 보세요. 연습 점수는 급여와 경험치에 들어가지 않아요.</p>
        <input class="search" id="hubSearch" type="search" placeholder="칵테일 이름 검색 (한글·영문)" value="${S.hubQuery}">
        <div class="tabs">${[['all', '전체'], ...D.methods.map((m) => [m.id, m.name])].map(([id, n]) => `<button type="button" data-act="hubMethod" data-id="${id}" class="${S.hubMethod === id ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div class="plist" id="hubList">${practiceList(list)}</div>`;
    } else if (S.hubTab === 'ranking') {
      body = `<section class="hub-card">
          <h3>랭킹 도전</h3>
          <p>무작위 칵테일 <b>${RANKED_COUNT}잔</b>을 연달아 만들어 합계 점수(최대 ${RANKED_COUNT * 100}점)로 겨룹니다. 손님 인내심과 속도 점수는 영업과 같아요.</p>
          <p class="muted">랭킹 도전은 급여·경험치·영업 기록에 들어가지 않아요. 끝나면 결과 화면에서 기록을 올릴 수 있고, 한 사람당 최고 기록 하나만 랭킹에 남아요.</p>
          <div class="xp-row"><span>내 최고 기록</span><span class="n">${c.rankBest ? `${c.rankBest}점` : '없음'}</span></div>
          <button class="btn-main" data-act="rankStart" type="button" ${midDay ? 'disabled' : ''}>랭킹 도전 시작 (${RANKED_COUNT}잔)</button>
          ${midDay ? '<p class="muted">랭킹 도전은 오늘 영업을 마친 뒤에 할 수 있어요.</p>' : ''}
        </section>
        <section class="hub-card"><h3>순위표</h3><div id="board">${boardHTML()}</div></section>`;
    } else {
      const rows = E.RANKS.map((r, i) => `<tr class="${i === c.rank ? 'cur' : ''}"><th>${r.name}</th><td class="num">${won(r.base)}</td><td class="num">${won(r.rate)}</td>`
        + `<td>${r.promo ? `EXP ${r.promo.xp.toLocaleString('ko-KR')} · ${r.promo.count}잔 평균 ${r.promo.avg}+` : '–'}</td></tr>`).join('');
      const made = Object.entries(c.book).filter(([, b]) => b.served || b.practice).sort((a, b) => (b[1].served + b[1].practice) - (a[1].served + a[1].practice)).slice(0, 10);
      body = `<section class="hub-card"><h3>직급과 급여</h3><div class="cmp-wrap"><table class="cmp"><thead><tr><th>직급</th><th class="num">기본급</th><th class="num">점당</th><th>진급 조건</th></tr></thead><tbody>${rows}</tbody></table></div>
          <p class="muted">일당 = 기본급 + 하루 만족도 총합 × 점당 수당</p></section>
        <section class="hub-card"><h3>영업 기록</h3>${c.history.length ? dayRows(c.history) : '<p class="muted">아직 마감한 영업일이 없어요.</p>'}</section>
        <section class="hub-card"><h3>진급 테스트</h3>${c.tests.length ? c.tests.map((x) => `<div class="hist"><span>${x.day}일차 · ${x.to}</span><span>평균 ${x.avg}</span><b class="${x.pass ? 'ok' : 'ng'}">${x.pass ? '합격' : '불합격'}</b></div>`).join('') : '<p class="muted">아직 본 테스트가 없어요.</p>'}</section>
        <section class="hub-card"><h3>많이 만든 칵테일</h3>${made.length ? made.map(([id, b]) => `<div class="hist"><span>${RC[id].name}</span><span>영업 ${b.served}잔 · 연습 ${b.practice}번</span><b>${b.best || b.practiceBest}점</b></div>`).join('') : '<p class="muted">아직 만든 칵테일이 없어요.</p>'}</section>`;
    }
    $('#hub').innerHTML = `<div class="hub-in">
      <header class="hub-top"><div class="brand">칵테일 메이킹 시뮬레이션<small>COCKTAIL BAR · ${rank.name} 바텐더</small></div><div class="stats">${c.day}일차<br>${won(c.money)}</div></header>
      <nav class="hub-tabs">${tabs.map(([id, n]) => `<button type="button" data-act="hubTab" data-tab="${id}" class="${S.hubTab === id ? 'on' : ''}">${n}</button>`).join('')}</nav>
      <div class="hub-body">${body}</div></div>`;
    const s = $('#hubSearch');
    if (s) s.addEventListener('input', (e) => { S.hubQuery = e.target.value; renderPracticeList(); });
  }
  function dayRows(list) {
    return list.map((h) => `<div class="hist"><span>${h.day}일차 · ${E.RANKS[h.rank].name}${h.kicked ? ' <em class="kicked">쫓겨남</em>' : ''}</span><span>만족도 ${h.satisfaction} · 평균 ${(h.satisfaction / h.scores.length).toFixed(0)}</span><b>${won(h.wage)}</b></div>`).join('');
  }
  function practiceList(list) {
    if (!list.length) return '<p class="muted">찾는 칵테일이 없어요.</p>';
    return list.map((r) => { const b = S.career.book[r.id];
      return `<button class="prow" data-act="practice" data-id="${r.id}" type="button"><span class="pn"><b>${r.name}</b><small>${r.en}</small></span>`
        + `<span class="pm">${ME[r.method].name}</span><span class="pb">${b && (b.best || b.practiceBest) ? `최고 ${Math.max(b.best, b.practiceBest)}` : '–'}</span></button>`; }).join('');
  }
  function renderPracticeList() {
    const q = S.hubQuery.trim().toLowerCase();
    const list = D.recipes.filter((r) => (S.hubMethod === 'all' || r.method === S.hubMethod) && (!q || r.name.includes(q) || r.en.toLowerCase().includes(q)));
    $('#hubList').innerHTML = practiceList(list);
  }
  function bindHub() {
    $('#hub').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      const act = b.dataset.act;
      if (act === 'hubTab') { S.hubTab = b.dataset.tab; renderHub(); $('#hub').scrollTop = 0; if (S.hubTab === 'ranking' && ON.sb && Date.now() - ON.loadedAt > 10000) loadBoard(); }
      else if (act === 'boardReload') { ON.state = 'loading'; refreshBoard(); ON.sb && ON.sb.client ? loadBoard() : initSupabase(); }
      else if (act === 'hubMethod') { S.hubMethod = b.dataset.id; renderHub(); }
      else if (act === 'hubStart') startDay();
      else if (act === 'hubTest') showTestIntro();
      else if (act === 'hubBook') { S.bookOpen = false; S.bookId = S.order.id; renderBook(); }
      else if (act === 'practice') showPracticePreview(b.dataset.id);
      else if (act === 'rankStart') startRanked();
    });
  }

  /* ---------- 입력 ---------- */
  function bindPanel() {
    const panel = $('#panel');
    panel.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b || !S.running) return;
      const act = b.dataset.act;
      if (act === 'dump') { resetDrink(); }
      else if (act === 'method') { S.method = b.dataset.id; nextStep(); }
      else if (act === 'glass') { S.glass = b.dataset.id; if (!needsPrep()) nextStep(); }
      else if (act === 'reglass') { Object.assign(S, { glass: null, rim: 'none', rinse: false, warm: false }); }
      else if (act === 'rim') { S.rim = b.dataset.v; }
      else if (act === 'rinse') { S.rinse = b.dataset.v === '1'; }
      else if (act === 'warm') { S.warm = b.dataset.v === '1'; }
      else if (act === 'glassDone') { nextStep(); }
      else if (act === 'style') { S.styles[+b.dataset.idx] = b.dataset.id; }
      else if (act === 'proc') { const k = b.dataset.id; if (S.proc[k] == null) openMinigame(k, (q) => { S.proc[k] = q; }); return; }
      else if (act === 'ice') { S.ice = b.dataset.id; nextStep(); }
      else if (act === 'pick') { const i = +b.dataset.idx; if (!S.picks[i]) S.picks[i] = b.dataset.id; }
      else if (act === 'toGarnish') { nextStep(); }
      else if (act === 'toMake') { S.step = 'make'; renderAll(); openMinigame(S.method, (q) => { S.methodQ = q; S.made = true; nextStep(); }); return; }
      else if (act === 'garnish') { S.garnish = b.dataset.id; }
      else if (act === 'serve') { serve(); return; }
      renderAll();
    });
    panel.addEventListener('contextmenu', (e) => e.preventDefault());
    $('#careerBar').addEventListener('click', () => { if (S.mg || S.ranked) return; if (S.practice) { closeModal(); goHub('practice'); return; } S.careerPaused = S.running; S.running = false; showCareer(); });
    $('#btnBook').addEventListener('click', () => { S.bookOpen = S.running; S.bookId = S.order.id; renderBook(); });
  }

  /* ---------- 메인 루프 ---------- */
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (S.running && !document.hidden) {
      if (!S.practice) S.patience -= dt * (S.bookOpen ? 1.5 : 1);
      if (S.mg) mgTick(dt);
      if (S.patience <= 0) { S.patience = 0; closeModal(); timeout(); }
      updatePatience();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 시작 ---------- */
  load();
  buildStage();
  newOrder();
  renderCustomer(false);
  renderAll();
  bindPanel();
  bindHub();
  initOnline();
  if (dayOver()) showDaySummary();
  else goHub('home');
  requestAnimationFrame(frame);
})();
