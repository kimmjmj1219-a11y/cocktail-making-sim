/* 게임 규칙: 주문 생성, 재료 보기 만들기, 미니게임 판정, 채점. DOM에 의존하지 않는 순수 로직 */
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.BAR_DATA;
  const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
  const ING = byId(D.ingredients), RECIPE = byId(D.recipes);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* 손님 인내심(초): 재료 단계가 많을수록 넉넉하게 */
  function patienceFor(recipe) { return 40 + 7 * recipe.steps.length; }

  /* 전 메뉴에서 무작위 주문. 직전 메뉴와 exclude에 든 메뉴는 나오지 않음 */
  function pickOrder(prevId, rng = Math.random, exclude = []) {
    let pool = D.recipes.filter((r) => r.id !== prevId && !exclude.includes(r.id));
    if (!pool.length) pool = D.recipes.filter((r) => r.id !== prevId);
    return pool[Math.floor(rng() * pool.length)];
  }

  /* ---------- 영업·직급 ---------- */
  const RANKS = D.career.ranks;
  function wageFor(rankIdx, satisfaction) {
    const r = RANKS[rankIdx];
    return { base: r.base, bonus: Math.round(satisfaction * r.rate), total: r.base + Math.round(satisfaction * r.rate) };
  }
  /* 하루 마감: 급여·경험치 반영한 새 상태를 돌려준다 (원본은 바꾸지 않음) */
  function closeDay(c) {
    const satisfaction = c.dayScores.reduce((s, x) => s + x, 0);
    const wage = wageFor(c.rank, satisfaction);
    const next = { ...c, day: c.day + 1, dayScores: [], money: c.money + wage.total, xp: c.xp + satisfaction, testLock: false };
    return { next, satisfaction, wage, gainedXp: satisfaction };
  }
  function canTakeTest(c) {
    const p = RANKS[c.rank].promo;
    return !!p && c.xp >= p.xp && !c.testLock && c.dayScores.length === 0;
  }
  /* 진급 테스트 판정: 평균 점수가 기준 이상이면 합격, 남는 경험치는 이월 */
  function judgeTest(c, scores) {
    const p = RANKS[c.rank].promo;
    const avg = scores.reduce((s, x) => s + x, 0) / scores.length;
    const pass = avg >= p.avg;
    const next = pass ? { ...c, rank: c.rank + 1, xp: c.xp - p.xp, testLock: false } : { ...c, testLock: true };
    return { pass, avg: Math.round(avg * 10) / 10, next };
  }

  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const twinOf = (id) => (D.twins.find((t) => t.includes(id)) || []).filter((x) => x !== id);

  /* 재료 단계마다 보기 4개: 정답 1 + 같은 계열 오답 3.
   * 이 레시피의 다른 재료와 사실상 같은 재료(twins)는 오답으로 내지 않는다 */
  function buildChoices(recipe, rng = Math.random, n = 4) {
    const inRecipe = new Set(recipe.steps.flatMap((s) => [s.ing, ...s.alts]));
    return recipe.steps.map(({ ing }) => {
      const banned = new Set([...inRecipe, ...twinOf(ing)]);
      const same = D.ingredients.filter((x) => x.group === ING[ing].group && !banned.has(x.id));
      let wrong = shuffle(same.map((x) => x.id), rng).slice(0, n - 1);
      if (wrong.length < n - 1) {
        const rest = D.ingredients.filter((x) => !banned.has(x.id) && !wrong.includes(x.id));
        wrong = wrong.concat(shuffle(rest.map((x) => x.id), rng).slice(0, n - 1 - wrong.length));
      }
      return shuffle([ing, ...wrong], rng);
    });
  }

  /* 미니게임 판정 → 0~1 */
  const minigame = {
    shake: (hits, total = 4) => clamp(hits / total, 0, 1),
    // 게이지 값 v(0~1)가 목표 c에서 ±0.06 이내면 만점
    gauge: (v, c = 0.7) => { const d = Math.abs(v - c); return d <= 0.06 ? 1 : clamp(1 - (d - 0.06) / 0.25, 0, 1); },
    // 쓰로잉: 여러 번 던진 게이지 판정의 평균
    throw: (vals, c = 0.7) => vals.length ? vals.reduce((s, v) => s + minigame.gauge(v, c), 0) / vals.length : 0,
    build: () => 1,
    // 머들: 3초 동안 7~10회가 적당. 덜 하면 향이 덜 나고, 너무 하면 쓴맛
    muddle: (n) => (n >= 7 && n <= 10) ? 1 : n < 7 ? clamp(n / 7, 0, 1) : clamp(1 - (n - 10) * 0.15, 0, 1),
    // 스위즐: 3초 동안 좌우 번갈아 비빈 횟수, 12회면 만점
    swizzle: (alternations) => clamp(alternations / 12, 0, 1)
  };

  /* 공정 채점 항목. 필요한 공정을 했는지, 필요 없는 공정을 하지 않았는지를 본다.
   * 둘 다 해당 없으면 항목에서 빠진다.
   * d = { proc:{muddle:q, dry:q, swizzle:q}, rim, rinse, warm, styles:[] } */
  const PROC_NAMES = { muddle: '머들', dry: '드라이 셰이크', swizzle: '스위즐', topstir: '가볍게 섞기', rim: '림', rinse: '린스', warm: '잔 데우기' };
  function procItems(recipe, d) {
    const P = recipe.proc, items = [], done = d.proc || {};
    for (const k of ['muddle', 'dry', 'swizzle', 'topstir']) {
      const need = !!P[k], did = done[k] != null;
      if (need || did) items.push({ key: k, label: PROC_NAMES[k], need, did, credit: need && did ? clamp(done[k], 0, 1) : 0, q: done[k] });
    }
    const needRim = P.rim || 'none', rim = d.rim || 'none';
    if (needRim !== 'none' || rim !== 'none') items.push({ key: 'rim', label: '림', need: needRim, did: rim, credit: needRim === rim ? 1 : 0 });
    for (const k of ['rinse', 'warm']) {
      if (P[k] || d[k]) items.push({ key: k, label: PROC_NAMES[k], need: !!P[k], did: !!d[k], credit: !!P[k] === !!d[k] ? 1 : 0 });
    }
    recipe.steps.forEach((s, i) => {
      if (!s.top) return;
      const got = (d.styles || [])[i] || null;
      items.push({ key: 'style', step: i, label: '마무리 방식', need: s.style, did: got, credit: got === s.style ? 1 : 0 });
    });
    return items;
  }

  /* 단계 정답 여부: 대체 재료(alts)도 정답 */
  function isRight(step, id) { return !!id && (id === step.ing || step.alts.includes(id)); }

  function starsFor(total) { return total >= 90 ? 5 : total >= 75 ? 4 : total >= 60 ? 3 : total >= 40 ? 2 : 1; }

  /* 채점: 재료 50 + 기법 30 + 공정 15 + 속도 5.
   * 잔·얼음·가니쉬는 손님 취향 주문이 들어올 예정이라 점수에서 제외 (결과 화면에 참고로만 표시)
   * drink = { method, methodQ(0~1), picks:[단계별 고른 재료 id], proc, rim, rinse, warm, styles } */
  function scoreDrink(recipe, drink, patienceFrac) {
    const picks = drink.picks || [];
    const correct = recipe.steps.filter((s, i) => isRight(s, picks[i])).length;
    const comp = 50 * correct / recipe.steps.length;
    const method = drink.method === recipe.method ? 30 * clamp(drink.methodQ ?? 0, 0, 1) : 0;
    const items = procItems(recipe, drink);
    const proc = items.length ? 15 * items.reduce((s, x) => s + x.credit, 0) / items.length : 15;
    const speed = 5 * clamp(patienceFrac, 0, 1);
    const parts = [
      { key: 'comp', label: '재료', score: comp, max: 50 },
      { key: 'method', label: '기법', score: method, max: 30 },
      { key: 'proc', label: '공정', score: proc, max: 15 },
      { key: 'speed', label: '속도', score: speed, max: 5 }
    ].map((p) => ({ ...p, score: Math.round(p.score * 10) / 10 }));
    const total = Math.round(parts.reduce((s, p) => s + p.score, 0));
    return { total, stars: starsFor(total), parts, correct, items };
  }

  const api = { patienceFor, pickOrder, buildChoices, minigame, scoreDrink, procItems, isRight, starsFor, RANKS, wageFor, closeDay, canTakeTest, judgeTest, ING, RECIPE, data: D };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BarEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
