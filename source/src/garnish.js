/* 가니쉬 그림. 각 그림은 원점(0,0) 기준으로 그리고, mode에 따라 잔 위 놓이는 자리가 정해진다.
 *   hang  : 잔 테두리에 걸침 (웨지, 휠, 슬라이스)
 *   drape : 테두리에 늘어뜨림 (트위스트)
 *   float : 음료 표면에 띄움 (필, 체리, 커피콩, 넛멕 …)
 *   stand : 잔 안에서 위로 꽂음 (민트 가지, 셀러리, 픽에 꽂은 올리브)
 *   rim   : 잔 테두리에 묻힘 (솔트·슈거 림) */
(function (root) {
  const PITH = '#fffbe8';
  const CITRUS = { lime: ['#5f9e2a', '#cfe68a'], lemon: ['#e2bb17', '#f7ec9a'], orange: ['#e8801a', '#f8b54a'], grapefruit: ['#e07a50', '#f6a7a0'] };
  const f = (n) => Math.round(n * 10) / 10;

  function wheel([peel, flesh], r = 12) {
    let s = `<circle r="${r}" fill="${flesh}" stroke="${peel}" stroke-width="2.6"/><circle r="${r - 2.2}" fill="none" stroke="${PITH}" stroke-width=".9"/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += `<line x2="${f((r - 2.6) * Math.cos(a))}" y2="${f((r - 2.6) * Math.sin(a))}" stroke="${PITH}" stroke-width=".8"/>`; }
    return s + `<circle r="1.4" fill="${PITH}"/><line x1="0" y1="${r - 4}" x2="0" y2="${r + 1.5}" stroke="rgba(0,0,0,.45)" stroke-width="1.2"/>`;
  }
  function halfWheel([peel, flesh], r = 13) {
    let s = `<path d="M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z" fill="${flesh}" stroke="${peel}" stroke-width="2.6" stroke-linejoin="round"/>`
      + `<path d="M${-(r - 2.2)} 0.4 A${r - 2.2} ${r - 2.2} 0 0 0 ${r - 2.2} 0.4" fill="none" stroke="${PITH}" stroke-width=".9"/>`;
    for (let i = 1; i < 4; i++) { const a = i * Math.PI / 4; s += `<line x2="${f((r - 2.6) * Math.cos(a))}" y2="${f((r - 2.6) * Math.sin(a))}" stroke="${PITH}" stroke-width=".8"/>`; }
    return s;
  }
  function wedge([peel, flesh]) {
    return `<path d="M0 9 L-11 -5 A14 14 0 0 1 11 -5 Z" fill="${flesh}" stroke="${peel}" stroke-width="1" stroke-linejoin="round"/>`
      + `<path d="M-11 -5 A14 14 0 0 1 11 -5" fill="none" stroke="${peel}" stroke-width="3.6" stroke-linecap="round"/>`
      + `<path d="M-9.5 -3.6 A12 12 0 0 1 9.5 -3.6" fill="none" stroke="${PITH}" stroke-width=".9"/>`
      + `<path d="M0 8 L-4 -7 M0 8 L4 -7" stroke="${PITH}" stroke-width=".8"/>`;
  }
  function twist([peel, flesh]) {
    const d = 'M-12 -9 C -3 -17, 6 -3, -1 1 C -8 5, 1 15, 11 9';
    return `<path d="${d}" fill="none" stroke="${peel}" stroke-width="4.6" stroke-linecap="round"/>`
      + `<path d="${d}" fill="none" stroke="${flesh}" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`;
  }
  function peel([pc]) {
    let s = `<g transform="rotate(-18)"><path d="M-14 0 Q-12 -6 0 -6 Q12 -6 14 0 Q12 6 0 6 Q-12 6 -14 0 Z" fill="${pc}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`
      + `<path d="M-11 0 Q-9 -3.6 0 -3.6 Q9 -3.6 11 0" fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".8"/>`;
    [[-7, 1], [-3, -2], [2, 2], [6, -1], [9, 2], [-9, -1]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r=".7" fill="rgba(0,0,0,.25)"/>`; });
    return s + '</g>';
  }
  const cherry = (dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy})"><path d="M0 -4 Q 2 -14 9 -18" stroke="#5a7a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<circle cy="2" r="6.5" fill="#a3102a"/><circle cx="-2.4" cy="-0.6" r="1.8" fill="rgba(255,255,255,.55)"/></g>`;
  const pick = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d9b98a" stroke-width="1.6" stroke-linecap="round"/>`;
  function leaf(cx, cy, rot, len, fill) {
    return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><path d="M0 0 Q ${len / 2} ${-len / 3} ${len} 0 Q ${len / 2} ${len / 3} 0 0 Z" fill="${fill}"/>`
      + `<line x2="${len * 0.9}" stroke="rgba(255,255,255,.35)" stroke-width=".7"/></g>`;
  }
  function berry(color, hi) {
    let s = ''; [[0, -6], [-4, -3], [4, -3], [-5, 2], [0, 1], [5, 2], [-3, 6], [3, 6]].forEach(([x, y]) => {
      s += `<circle cx="${x}" cy="${y}" r="2.9" fill="${color}"/><circle cx="${x - 0.9}" cy="${y - 0.9}" r=".8" fill="${hi}"/>`;
    });
    return s;
  }
  function rimGrains(x0, x1, y, colors) {
    let s = ''; const n = Math.max(8, Math.round((x1 - x0) / 2.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      s += `<circle cx="${f(x)}" cy="${f(y - 1 + (i % 3) * 0.9)}" r="${1 + (i % 2) * 0.5}" fill="${colors[i % colors.length]}"/>`;
    }
    return s;
  }

  const ART = {
    lime_wedge: { mode: 'hang', art: () => wedge(CITRUS.lime) },
    lime_wheel: { mode: 'hang', art: () => wheel(CITRUS.lime) },
    lemon_wheel: { mode: 'hang', art: () => wheel(CITRUS.lemon) },
    grapefruit_wedge: { mode: 'hang', art: () => wedge(CITRUS.grapefruit) },
    orange_slice: { mode: 'hang', art: () => halfWheel(CITRUS.orange) },
    orange_cherry: { mode: 'hang', art: () => halfWheel(CITRUS.orange) + pick(-12, -10, 4, 6) + cherry(-7, -6) },
    pineapple_wedge: { mode: 'hang', art: () => `<path d="M0 10 L-11 -5 Q0 -10 11 -5 Z" fill="#f3d15a" stroke="#c99a2a" stroke-width="1"/>`
      + `<path d="M-11 -5 Q0 -10 11 -5" fill="none" stroke="#9a6a1a" stroke-width="3.4" stroke-dasharray="2 1.4"/>`
      + leaf(-2, -8, -110, 12, '#4f8a2a') + leaf(1, -8, -70, 13, '#3f7a22') + leaf(0, -8, -90, 15, '#5a9a32') },
    jalapeno_slice: { mode: 'hang', art: () => `<circle r="9" fill="#3a8a2a"/><circle r="6.6" fill="#d8e8a8"/><circle r="2.4" fill="#eef4d0" stroke="#b8cc80" stroke-width=".6"/>`
      + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${f(4.2 * Math.cos(a * Math.PI / 180))}" cy="${f(4.2 * Math.sin(a * Math.PI / 180))}" rx="1.1" ry=".7" fill="#fffbe8"/>`).join('') },
    lemon_twist: { mode: 'drape', art: () => twist(CITRUS.lemon) },
    grapefruit_twist: { mode: 'drape', art: () => twist(CITRUS.grapefruit) },
    orange_peel: { mode: 'float', art: () => peel(CITRUS.orange) },
    cherry: { mode: 'float', art: () => cherry(0, -3) },
    raspberry: { mode: 'float', art: () => berry('#c2185b', 'rgba(255,255,255,.5)') },
    blackberry: { mode: 'float', art: () => berry('#2a0a24', 'rgba(255,255,255,.35)') },
    coffee_beans: { mode: 'float', art: () => [-8, 0, 8].map((x, i) => `<g transform="translate(${x} ${i === 1 ? -2 : 0}) rotate(${i * 25 - 25})"><ellipse rx="3.6" ry="4.8" fill="#4a2812"/><path d="M0 -3.6 Q1.6 0 0 3.6" fill="none" stroke="#1e0e05" stroke-width=".9"/></g>`).join('') },
    basil_leaf: { mode: 'float', art: () => `<path d="M-13 0 Q -2 -11 13 0 Q -2 11 -13 0 Z" fill="#3f8a3a"/><path d="M-12 0 H11 M-4 0 L1 -5 M-4 0 L1 5 M3 0 L7 -4 M3 0 L7 4" stroke="rgba(255,255,255,.35)" stroke-width=".7" fill="none"/>` },
    passionfruit_half: { mode: 'float', art: () => {
      let s = '<ellipse rx="12" ry="7" fill="#5a2350"/><ellipse rx="9.6" ry="5.2" fill="#f2b632"/>';
      [[-5, -1], [-2, 2], [1, -2], [4, 1], [6, -1], [-6, 2], [2, 3], [-1, -3]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="1" ry=".7" fill="#1e140a"/>`; });
      return s;
    } },
    nutmeg: { mode: 'float', art: () => { let s = ''; for (let i = 0; i < 22; i++) s += `<circle cx="${f(-16 + ((i * 37) % 33))}" cy="${f(-2 + ((i * 13) % 5))}" r="${0.7 + (i % 3) * 0.3}" fill="#8a5a2a"/>`; return s; } },
    olive: { mode: 'stand', art: () => pick(-2, 10, 10, -28) + [[1, -2], [5, -13]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.8" ry="6" fill="#7d8a2e" transform="rotate(18 ${x} ${y})"/><circle cx="${x + 1.2}" cy="${y - 3.4}" r="1.6" fill="#c0301c"/>`).join('') },
    candied_ginger: { mode: 'stand', art: () => pick(-2, 10, 9, -28) + `<rect x="-1" y="-20" width="11" height="11" rx="2.5" fill="#e0b25a" transform="rotate(14 4.5 -14.5)"/>`
      + [[1, -17], [5, -14], [8, -18], [3, -11], [7, -11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#fffbe8"/>`).join('') },
    mint_sprig: { mode: 'stand', art: () => `<path d="M0 10 Q 1 -6 0 -24" stroke="#2f6a2a" stroke-width="1.6" fill="none"/>`
      + leaf(0, -2, -150, 11, '#4c9a4a') + leaf(0, -5, -30, 11, '#58a656') + leaf(0, -12, -145, 10, '#58a656') + leaf(0, -15, -35, 10, '#4c9a4a')
      + leaf(0, -21, -120, 8, '#62b260') + leaf(0, -22, -60, 8, '#4c9a4a') },
    celery: { mode: 'stand', art: () => `<rect x="-3.2" y="-28" width="6.4" height="38" rx="2.4" fill="#a6d070"/><path d="M-1.2 -26 V8 M1.4 -26 V8" stroke="#7aa848" stroke-width=".7"/>`
      + leaf(0, -28, -130, 9, '#5f9a32') + leaf(0, -28, -50, 9, '#6aa83a') + leaf(0, -29, -90, 10, '#5f9a32') },
    salt_rim: { mode: 'rim', grains: ['#ffffff', '#e6e6e6', '#f6f6f6'] },
    sugar_rim: { mode: 'rim', grains: ['#fff2d6', '#ffffff', '#f3dfb4'] },
    chili_salt_rim: { mode: 'rim', grains: ['#e05a3a', '#ffffff', '#b8321c', '#f4f4f4'] },
    none: { mode: 'none', art: () => '' }
  };

  /* 잔 위에 올리기. g = 잔 모양 정보 {top, bot, rx:[좌,우]}, surface = 음료 표면 y (없으면 null) */
  function onGlass(id, g, surface) {
    const a = ART[id]; if (!a || a.mode === 'none') return '';
    if (a.mode === 'rim') return rimGrains(g.rx[0], g.rx[1], g.top, a.grains);
    const at = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${a.art()}</g>`;
    const H = g.bot - g.top;
    if (a.mode === 'hang') return at(g.rx[1] - 6, g.top - 2, 1.25);
    if (a.mode === 'drape') return at(g.rx[1] - 8, g.top + 4, 1.25);
    if (a.mode === 'stand') return at(g.rx[1] - 18, g.top + Math.min(14, H * 0.4), 1.3);
    const y = surface != null ? Math.max(g.top + 4, surface) : g.top + H * 0.3;
    return at(60, y, 1.1);
  }

  /* 선택 타일용 아이콘 */
  function icon(id) {
    const a = ART[id]; if (!a) return '';
    if (a.mode === 'none') return '<svg viewBox="-20 -20 40 40" class="gicon" aria-hidden="true"><circle r="10" fill="none" stroke="rgba(236,228,214,.5)" stroke-dasharray="3 3"/></svg>';
    if (a.mode === 'rim') return `<svg viewBox="-20 -20 40 40" class="gicon" aria-hidden="true"><path d="M-17 -2 H17 M-17 -2 L-11 14 H11 L17 -2" fill="none" stroke="rgba(236,228,214,.7)" stroke-width="1.6"/>${rimGrains(-17, 17, -2, a.grains)}</svg>`;
    const vb = a.mode === 'stand' ? '-20 -32 40 44' : '-20 -20 40 40';
    return `<svg viewBox="${vb}" class="gicon" aria-hidden="true">${a.art()}</svg>`;
  }

  /* 림(솔트·슈거·칠리 솔트)을 잔 테두리에 그리기. type = 'salt' | 'sugar' | 'chili_salt' */
  function rimOnGlass(type, g) {
    const a = ART[type + '_rim']; if (!a) return '';
    return rimGrains(g.rx[0], g.rx[1], g.top, a.grains);
  }

  root.GarnishArt = { ART, onGlass, rimOnGlass, icon };
})(typeof window !== 'undefined' ? window : globalThis);
