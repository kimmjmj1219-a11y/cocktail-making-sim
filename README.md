# 칵테일 메이킹 시뮬레이션

바텐더가 되어 클래식·모던 클래식 칵테일 100종을 만드는 모바일 웹 게임.

- 플레이: https://kimmjmj1219-a11y.github.io/cocktail-making-sim/
- 기법 → 재료 → 추가 공정 → 메이킹 → 잔·얼음 → 마무리 → 가니쉬 → 제공
- 하루 5잔 영업, 만족도에 따른 급여·경험치, 진급 테스트, 칵테일 연습, 랭킹 도전
- 진행 상황은 각자의 브라우저에 저장됩니다. 랭킹 순위표는 claude.ai에서 열었을 때만 동작합니다.

## 구조
- `index.html` — 바로 플레이할 수 있는 단일 파일 (빌드 결과)
- `source/` — 원본: `src/data.js`(레시피·데이터), `src/engine.js`(채점·규칙), `src/garnish.js`(가니쉬 그림), `src/game.js`(화면), `docs/`(기획 문서)
- 원본을 고친 뒤 `python3 source/build.py`로 단일 파일을 다시 만듭니다.
