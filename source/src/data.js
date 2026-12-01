/* 게임 데이터 (출처: '현대 인기 클래식 & 모던 클래식 칵테일 100' 시트)
 * 재료 group = 같은 계열. 재료 선택 단계의 오답 보기는 같은 group에서 뽑는다.
 * 브라우저에서는 window.BAR_DATA, Node에서는 module.exports */
(function (root) {
  const G = {
    spirit: '베이스 스피릿', liqueur: '리큐어', aperitif: '아페리티프·베르무트', juice: '주스·퓌레',
    syrup: '시럽·감미료', sparkling: '탄산·스파클링', bitters: '비터스·향', savory: '양념', other: '크림·달걀·커피', fresh: '허브·생과일'
  };
  // [id, 이름, group, 색]
  const ING = [
    ['gin', '진', 'spirit', '#e6edf0'], ['old_tom_gin', '올드 톰 진', 'spirit', '#ece6d2'],
    ['vodka', '보드카', 'spirit', '#eef1f3'], ['vanilla_vodka', '바닐라 보드카', 'spirit', '#f1e7cf'], ['citron_vodka', '시트론 보드카', 'spirit', '#f2f0d0'],
    ['white_rum', '화이트 럼', 'spirit', '#f1ede2'], ['dark_rum', '다크 럼', 'spirit', '#5a2a10'], ['aged_rum', '에이징 럼', 'spirit', '#a5561c'],
    ['demerara_rum', '데메라라 럼', 'spirit', '#7a3a12'], ['cachaca', '카샤사', 'spirit', '#efe9d6'],
    ['tequila', '테킬라 블랑코', 'spirit', '#efe4c0'], ['reposado', '레포사도 테킬라', 'spirit', '#e3c27a'], ['mezcal', '메즈칼', 'spirit', '#e8dfc0'],
    ['bourbon', '버번', 'spirit', '#b8641c'], ['rye', '라이 위스키', 'spirit', '#a8571a'], ['scotch', '블렌디드 스카치', 'spirit', '#c58a2e'],
    ['islay_scotch', '아일라 스카치', 'spirit', '#b98030'], ['irish_whiskey', '아이리시 위스키', 'spirit', '#c9882e'],
    ['cognac', '코냑', 'spirit', '#94461a'], ['pisco', '피스코', 'spirit', '#f0ecdf'], ['applejack', '애플잭', 'spirit', '#c0781e'],

    ['cointreau', '쿠앵트로', 'liqueur', '#f6eed8'], ['orange_curacao', '오렌지 큐라소', 'liqueur', '#e98a2a'],
    ['maraschino', '마라스키노', 'liqueur', '#f3f0e6'], ['green_chartreuse', '그린 샤르트뢰즈', 'liqueur', '#7fae3a'], ['yellow_chartreuse', '옐로 샤르트뢰즈', 'liqueur', '#e3d04a'],
    ['benedictine', '베네딕틴', 'liqueur', '#c88a2a'], ['creme_de_violette', '크렘 드 바이올렛', 'liqueur', '#7b5aa6'], ['creme_de_mure', '크렘 드 뮈르', 'liqueur', '#4a1030'],
    ['creme_de_cassis', '크렘 드 카시스', 'liqueur', '#3e0c22'], ['amaretto', '아마레토', 'liqueur', '#b0541c'], ['drambuie', '드람뷔', 'liqueur', '#c9862a'],
    ['coffee_liqueur', '커피 리큐어', 'liqueur', '#2b1608'], ['cacao_white', '크렘 드 카카오 (화이트)', 'liqueur', '#f4efe4'], ['cacao_dark', '크렘 드 카카오 (다크)', 'liqueur', '#4a2412'],
    ['menthe_green', '크렘 드 망트 (그린)', 'liqueur', '#3fae5a'], ['menthe_white', '크렘 드 망트 (화이트)', 'liqueur', '#f2f4f0'], ['peach_schnapps', '피치 슈냅스', 'liqueur', '#f7d3a8'],
    ['cherry_liqueur', '체리 리큐어', 'liqueur', '#8e1530'], ['chambord', '샹보르', 'liqueur', '#5a0f2e'], ['passion_liqueur', '패션프루트 리큐어', 'liqueur', '#f2b632'],
    ['elderflower', '엘더플라워 리큐어', 'liqueur', '#f1ead0'], ['falernum', '팔레르넘', 'liqueur', '#efe3c2'],

    ['campari', '캄파리', 'aperitif', '#c8102e'], ['aperol', '아페롤', 'aperitif', '#f2601d'], ['sweet_vermouth', '스위트 베르무트', 'aperitif', '#6e1f1a'],
    ['dry_vermouth', '드라이 베르무트', 'aperitif', '#e8e2b8'], ['lillet_blanc', '릴레 블랑', 'aperitif', '#f0dc8a'], ['dry_sherry', '드라이 셰리', 'aperitif', '#e9cf8a'],
    ['amaro_nonino', '아마로 노니노', 'aperitif', '#b8641c'], ['fernet', '페르넷 브랑카', 'aperitif', '#2a1a10'], ['amer_picon', '아메르 피콘', 'aperitif', '#8a3a14'],

    ['lemon', '레몬 주스', 'juice', '#f3e68a'], ['lime', '라임 주스', 'juice', '#cfe08a'], ['orange', '오렌지 주스', 'juice', '#f7a01b'],
    ['grapefruit', '자몽 주스', 'juice', '#f4a38a'], ['cranberry', '크랜베리 주스', 'juice', '#a3122a'], ['pineapple', '파인애플 주스', 'juice', '#f3d15a'],
    ['tomato', '토마토 주스', 'juice', '#b8281c'], ['peach_puree', '화이트 피치 퓌레', 'juice', '#f6c9a0'], ['passion_puree', '패션프루트 퓌레', 'juice', '#f2b632'],

    ['simple', '심플 시럽', 'syrup', '#f6f1e1'], ['honey', '꿀 시럽', 'syrup', '#e9b949'], ['agave', '아가베 시럽', 'syrup', '#e8c36a'],
    ['grenadine', '그레나딘', 'syrup', '#b1122e'], ['orgeat', '오르쟈 시럽', 'syrup', '#f2ead8'], ['raspberry_syrup', '라즈베리 시럽', 'syrup', '#c2185b'],
    ['cinnamon_syrup', '시나몬 시럽', 'syrup', '#b5651d'], ['honey_ginger', '꿀-생강 시럽', 'syrup', '#e3b04a'], ['passion_syrup', '패션프루트 시럽', 'syrup', '#f0a830'],
    ['coconut_cream', '코코넛 크림', 'syrup', '#fbf7ee'], ['sugar', '설탕', 'syrup', '#ffffff'], ['brown_sugar', '흑설탕', 'syrup', '#8a5a2a'],
    ['marmalade', '오렌지 마멀레이드', 'syrup', '#f08a1e'],

    ['soda', '소다수', 'sparkling', '#f0f7f9'], ['tonic', '토닉워터', 'sparkling', '#eaf4f4'], ['ginger_beer', '진저비어', 'sparkling', '#d9c27a'],
    ['cola', '콜라', 'sparkling', '#3b1a0c'], ['prosecco', '프로세코', 'sparkling', '#f3e7a6'], ['champagne', '샴페인', 'sparkling', '#f4e6a0'],
    ['grapefruit_soda', '자몽 소다', 'sparkling', '#f6c8b8'],

    ['angostura', '앙고스투라 비터스', 'bitters', '#7a1c10'], ['orange_bitters', '오렌지 비터스', 'bitters', '#d0641c'], ['peychauds', '페이쇼 비터스', 'bitters', '#c0281c'],
    ['absinthe', '압생트', 'bitters', '#9fc85a'], ['orange_flower', '오렌지 플라워 워터', 'bitters', '#f8f4ea'],

    ['worcestershire', '우스터 소스', 'savory', '#3d1f12'], ['tabasco', '타바스코', 'savory', '#c0301c'], ['salt_pepper', '소금·후추', 'savory', '#d8d4cc'],
    ['olive_brine', '올리브 브라인', 'savory', '#c8c89a'],

    ['egg_white', '달걀흰자', 'other', '#f8f6ee'], ['cream', '크림', 'other', '#fbf6ea'], ['espresso', '에스프레소', 'other', '#3a1f0e'],
    ['hot_coffee', '뜨거운 커피', 'other', '#2e1a0e'], ['milk', '우유', 'other', '#fafafa'],

    ['mint', '민트 잎', 'fresh', '#4c9a4a'], ['basil', '바질 잎', 'fresh', '#3f8a3a'], ['jalapeno', '할라피뇨', 'fresh', '#3a8a2a'],
    ['lime_pieces', '라임 조각', 'fresh', '#a8d04a'], ['cucumber', '오이', 'fresh', '#7ab85a'], ['rosemary', '로즈메리', 'fresh', '#5a7a4a']
  ].map(([id, name, group, color]) => ({ id, name, group, color }));

  // 사실상 같은 재료: 서로의 오답 보기로 내지 않음
  const twins = [];

  const glasses = [
    ['highball', '하이볼'], ['rocks', '록스'], ['coupe', '쿠프'], ['martini', '마티니'], ['nick_nora', '닉 앤 노라'],
    ['flute', '플루트'], ['wine', '와인'], ['margarita', '마가리타'], ['copper_mug', '구리 머그'], ['hurricane', '허리케인'],
    ['tiki_mug', '티키 머그'], ['julep_cup', '줄렙 컵'], ['irish_coffee', '아이리시 커피']
  ].map(([id, name]) => ({ id, name }));

  const ices = [
    ['cube', '큐브 아이스'], ['stick', '스틱 아이스'], ['big', '4x4x4 아이스'], ['rock', 'Rock 아이스'], ['crushed', '크러시드 아이스'], ['none', '얼음 없음 (업)']
  ].map(([id, name]) => ({ id, name }));

  /* vessel: 재료를 담는 용기. 빌드는 잔에 바로 */
  const methods = [
    { id: 'shake', name: '셰이킹', desc: '셰이커에 담고 흔들기', vessel: 'shaker' },
    { id: 'stir', name: '스터', desc: '믹싱 글라스에 담고 젓기', vessel: 'mixing_glass' },
    { id: 'build', name: '빌드', desc: '잔을 고른 뒤 잔에 바로', vessel: null },
    { id: 'throw', name: '쓰로잉', desc: '보스턴 셰이커로 던지듯 섞기', vessel: 'boston' }
  ];
  const vessels = [
    { id: 'shaker', name: '셰이커' }, { id: 'mixing_glass', name: '믹싱 글라스' }, { id: 'boston', name: '보스턴 셰이커' }
  ];

  /* 공정
   * 잔 준비: 림·린스·잔 데우기 (잔을 고른 뒤)
   * 추가 공정: 머들·드라이 셰이크·스위즐 (재료를 담은 뒤, 메이킹 전), 가볍게 섞기 (마무리 단계, 탑업 뒤)
   * 마무리 방식: 메이킹 후 넣는 재료를 어떻게 넣는지 */
  const rims = [['none', '림 없음'], ['salt', '솔트 림'], ['sugar', '슈거 림'], ['chili_salt', '칠리 솔트 림']].map(([id, name]) => ({ id, name }));
  const procs = [
    { id: 'muddle', name: '머들', desc: '머들러로 재료를 으깨 향 내기' },
    { id: 'dry', name: '드라이 셰이크', desc: '얼음 없이 먼저 흔들어 거품 내기' },
    { id: 'swizzle', name: '스위즐', desc: '스위즐 스틱을 비벼 섞기' },
    // 마무리 단계 공정: 탑업 후 바스푼으로 한 번 섞기 (메이킹 전 추가 공정 목록에는 나오지 않음)
    { id: 'topstir', name: '가볍게 섞기', desc: '탑업 후 바스푼으로 한 번 섞기', finish: true }
  ];
  const styles = [
    { id: 'top', name: '탑업', desc: '위로 가득 채우기' },
    { id: 'float', name: '플로트', desc: '표면에 띄우기' },
    { id: 'drizzle', name: '드리즐', desc: '위에서 흘려 넣기' },
    { id: 'sink', name: '싱크', desc: '바닥으로 가라앉히기' },
    { id: 'drop', name: '드롭', desc: '몇 방울 떨어뜨리기' },
    { id: 'side', name: '사이드', desc: '섞지 않고 따로 곁들이기' }
  ];

  const garnishes = [
    ['lime_wedge', '라임 웨지', '#9ccc3c'], ['lime_wheel', '라임 휠', '#b5dc55'], ['lemon_twist', '레몬 트위스트', '#f5e06a'],
    ['lemon_wheel', '레몬 휠', '#f2d43a'], ['orange_peel', '오렌지 필', '#e8801a'], ['orange_slice', '오렌지 슬라이스', '#f39a1e'],
    ['orange_cherry', '오렌지 + 체리', '#d2452a'], ['cherry', '체리', '#b3122e'], ['olive', '올리브', '#7d8a2e'],
    ['mint_sprig', '민트 가지', '#4c9a4a'], ['basil_leaf', '바질 잎', '#3f8a3a'], ['coffee_beans', '커피콩 3알', '#4a2812'],
    ['pineapple_wedge', '파인애플 웨지', '#f3c63a'], ['grapefruit_wedge', '자몽 웨지', '#f08a7a'], ['grapefruit_twist', '자몽 트위스트', '#f4a38a'],
    ['celery', '셀러리 스틱', '#8fbf5a'], ['candied_ginger', '설탕 절임 생강', '#d9a54a'], ['raspberry', '라즈베리', '#c2185b'],
    ['blackberry', '블랙베리', '#3a0f2a'], ['passionfruit_half', '패션프루트 반쪽', '#f2b632'], ['nutmeg', '넛멕 가루', '#8a5a2a'],
    ['jalapeno_slice', '할라피뇨 슬라이스', '#3a8a2a'], ['none', '가니쉬 없음', 'transparent']
  ].map(([id, name, color, rim]) => ({ id, name, color, rim: !!rim }));

  /* 레시피
   * steps: '재료id:양' 을 | 로 구분. 재료 선택 단계 순서 그대로 출제된다.
   *        끝에 ':top' ':float' ':drizzle' ':sink' ':drop' ':side' 가 붙은 재료는 메이킹 후 '마무리' 단계에서 그 방식으로 넣는 재료.
   *        '심플/설탕' 처럼 / 로 묶으면 둘 다 정답이고, 서로 오답 보기로도 나오지 않는다.
   * special: 공정 설명 (레시피북·결과 화면에 표시)
   * proc: 필요한 공정. 'muddle dry swizzle topstir rinse warm rim=salt' 처럼 공백으로 구분 */
  const STYLE_IDS = ['top', 'float', 'drizzle', 'sink', 'drop', 'side'];
  const R = (id, ko, en, cat, method, glass, ice, garnish, steps, special, proc) => ({
    id, name: ko, en, cat, method, glass, ice, garnish,
    steps: steps.split('|').map((s) => {
      const [ings, amt, flag] = s.split(':'); const [ing, ...alts] = ings.split('/');
      const top = STYLE_IDS.includes(flag);
      return { ing, alts, amt, top, style: top ? flag : null };
    }),
    special: special || [],
    proc: (proc || '').split(' ').filter(Boolean).reduce((o, w) => { const [k, v] = w.split('='); o[k] = v || true; return o; }, {})
  });
  const C = '클래식', M = '모던 클래식';

  const recipes = [
    R('negroni', '네그로니', 'Negroni', C, 'stir', 'rocks', 'big', 'orange_peel', 'gin:30ml|campari:30ml|sweet_vermouth:30ml'),
    R('margarita', '마가리타', 'Margarita', C, 'shake', 'margarita', 'none', 'lime_wheel', 'tequila:50ml|cointreau:20ml|lime:15ml', ['림: 잔 테두리에 소금을 미리 묻힘'], 'rim=salt'),
    R('old_fashioned', '올드 패션드', 'Old Fashioned', C, 'stir', 'rocks', 'big', 'orange_peel', 'bourbon:45ml|simple:7.5ml|angostura:2대시'),
    R('dry_martini', '드라이 마티니', 'Dry Martini', C, 'stir', 'martini', 'none', 'olive', 'gin:60ml|dry_vermouth:10ml'),
    R('espresso_martini', '에스프레소 마티니', 'Espresso Martini', M, 'shake', 'coupe', 'none', 'coffee_beans', 'vodka:50ml|coffee_liqueur:20ml|espresso:30ml|simple:10ml'),
    R('daiquiri', '다이키리', 'Daiquiri', C, 'shake', 'coupe', 'none', 'lime_wheel', 'white_rum:60ml|lime:25ml|simple:15ml'),
    R('aperol_spritz', '아페롤 스프리츠', 'Aperol Spritz', C, 'build', 'wine', 'cube', 'orange_slice', 'aperol:60ml|prosecco:90ml|soda:30ml'),
    R('paloma', '팔로마', 'Paloma', C, 'build', 'highball', 'cube', 'grapefruit_wedge', 'tequila:50ml|lime:15ml|grapefruit_soda:120ml', ['림: 잔 테두리에 소금을 미리 묻힘'], 'rim=salt'),
    R('whiskey_sour', '위스키 사워', 'Whiskey Sour', C, 'shake', 'rocks', 'cube', 'orange_cherry', 'bourbon:60ml|lemon:30ml|simple:20ml|egg_white:1개|angostura:2대시', ['드라이 셰이크: 달걀흰자는 얼음 없이 먼저 흔든 뒤 얼음 넣고 다시 셰이킹'], 'dry'),
    R('manhattan', '맨해튼', 'Manhattan', C, 'stir', 'coupe', 'none', 'cherry', 'rye:50ml|sweet_vermouth:20ml|angostura:2대시'),
    R('amaretto_sour', '아마레토 사워', 'Amaretto Sour', C, 'shake', 'rocks', 'cube', 'orange_cherry', 'amaretto:45ml|lemon:30ml|simple:10ml|egg_white:1개', ['드라이 셰이크: 달걀흰자'], 'dry'),
    R('mojito', '모히토', 'Mojito', C, 'build', 'highball', 'crushed', 'mint_sprig', 'white_rum:45ml|lime:25ml|simple/sugar:20ml|mint:8잎|soda:업:top', ['머들: 민트·라임·시럽을 잔에서 먼저 으깸', '탑업: 크러시드 아이스를 채운 뒤 소다로 마무리'], 'muddle'),
    R('gimlet', '김렛', 'Gimlet', C, 'shake', 'coupe', 'none', 'lime_wheel', 'gin:60ml|lime:20ml|simple:20ml'),
    R('bloody_mary', '블러디 메리', 'Bloody Mary', C, 'throw', 'highball', 'cube', 'celery', 'vodka:45ml|tomato:90ml|lemon:15ml|worcestershire:2대시|tabasco:2대시|salt_pepper:한 꼬집'),
    R('americano', '아메리카노', 'Americano', C, 'build', 'highball', 'cube', 'orange_slice', 'campari:30ml|sweet_vermouth:30ml|soda:업'),
    R('moscow_mule', '모스코 뮬', 'Moscow Mule', C, 'build', 'copper_mug', 'cube', 'lime_wedge', 'vodka:45ml|lime:15ml|ginger_beer:120ml'),
    R('bamboo', '뱀부', 'Bamboo', C, 'stir', 'nick_nora', 'none', 'lemon_twist', 'dry_sherry:45ml|dry_vermouth:45ml|orange_bitters:2대시'),
    R('zombie', '좀비', 'Zombie', C, 'shake', 'tiki_mug', 'crushed', 'mint_sprig', 'white_rum:30ml|dark_rum:30ml|lime:20ml|grapefruit:15ml|falernum:15ml|cinnamon_syrup:10ml|absinthe:6방울'),
    R('boulevardier', '불바디에', 'Boulevardier', C, 'stir', 'rocks', 'big', 'orange_peel', 'bourbon:45ml|campari:30ml|sweet_vermouth:30ml'),
    R('penicillin', '페니실린', 'Penicillin', M, 'shake', 'rocks', 'big', 'candied_ginger', 'scotch:60ml|lemon:22.5ml|honey_ginger:22.5ml|islay_scotch:7.5ml:float', ['플로트: 셰이킹 후 잔에 따르고 아일라 스카치를 위에 띄움']),
    R('pisco_sour', '피스코 사워', 'Pisco Sour', C, 'shake', 'coupe', 'none', 'none', 'pisco:60ml|lime:30ml|simple:20ml|egg_white:1개|angostura:3방울:drop', ['드라이 셰이크: 달걀흰자', '마무리: 잔에 따른 뒤 거품 위에 비터스를 떨어뜨림'], 'dry'),
    R('clover_club', '클로버 클럽', 'Clover Club', C, 'shake', 'coupe', 'none', 'raspberry', 'gin:45ml|lemon:15ml|raspberry_syrup:15ml|egg_white:1개', ['드라이 셰이크: 달걀흰자'], 'dry'),
    R('french_75', '프렌치 75', 'French 75', C, 'shake', 'flute', 'none', 'lemon_twist', 'gin:30ml|lemon:15ml|simple:15ml|champagne:60ml:top', ['탑업: 셰이킹 후 잔에 따르고 샴페인으로 채움']),
    R('mai_tai', '마이타이', 'Mai Tai', C, 'shake', 'rocks', 'crushed', 'mint_sprig', 'aged_rum:60ml|lime:20ml|orange_curacao:15ml|orgeat:10ml'),
    R('gin_fizz', '진 피즈', 'Gin Fizz', C, 'shake', 'highball', 'cube', 'lemon_wheel', 'gin:45ml|lemon:30ml|simple:15ml|soda:업:top', ['탑업: 셰이킹 후 잔에 따르고 소다로 채움']),
    R('pornstar_martini', '포른스타 마티니', 'Pornstar Martini', M, 'shake', 'coupe', 'none', 'passionfruit_half', 'vanilla_vodka:45ml|passion_liqueur:15ml|passion_puree:30ml|lime:15ml|prosecco:60ml:side', ['사이드: 프로세코는 섞지 않고 샷 잔에 따로 곁들임']),
    R('gin_basil_smash', '진 바질 스매시', 'Gin Basil Smash', M, 'shake', 'rocks', 'cube', 'basil_leaf', 'gin:60ml|lemon:25ml|simple:15ml|basil:10잎', ['머들: 바질을 셰이커에서 먼저 으깸'], 'muddle'),
    R('vodka_martini', '보드카 마티니', 'Vodka Martini', C, 'stir', 'martini', 'none', 'lemon_twist', 'vodka:60ml|dry_vermouth:10ml'),
    R('bees_knees', '비즈 니즈', "Bee's Knees", C, 'shake', 'coupe', 'none', 'lemon_twist', 'gin:60ml|lemon:22.5ml|honey:22.5ml'),
    R('vesper', '베스퍼', 'Vesper', C, 'shake', 'martini', 'none', 'lemon_twist', 'gin:60ml|vodka:15ml|lillet_blanc:7.5ml'),
    R('last_word', '라스트 워드', 'Last Word', C, 'shake', 'coupe', 'none', 'cherry', 'gin:22.5ml|green_chartreuse:22.5ml|maraschino:22.5ml|lime:22.5ml'),
    R('paper_plane', '페이퍼 플레인', 'Paper Plane', M, 'shake', 'coupe', 'none', 'none', 'bourbon:22.5ml|amaro_nonino:22.5ml|aperol:22.5ml|lemon:22.5ml'),
    R('caipirinha', '카이피리냐', 'Caipirinha', C, 'build', 'rocks', 'crushed', 'none', 'cachaca:60ml|lime_pieces:½개|sugar/simple:2티스푼', ['머들: 라임 조각과 설탕을 잔에서 먼저 으깸'], 'muddle'),
    R('mezcal_margarita', '메즈칼 마가리타', 'Mezcal Margarita', M, 'shake', 'rocks', 'cube', 'lime_wheel', 'mezcal:50ml|cointreau:20ml|lime:25ml'),
    R('aviation', '에비에이션', 'Aviation', C, 'shake', 'coupe', 'none', 'cherry', 'gin:45ml|maraschino:15ml|creme_de_violette:7.5ml|lemon:15ml'),
    R('negroni_sbagliato', '네그로니 스발리아토', 'Negroni Sbagliato', C, 'build', 'wine', 'cube', 'orange_slice', 'campari:30ml|sweet_vermouth:30ml|prosecco:30ml'),
    R('scotch_sour', '스카치 사워', 'Scotch Sour', C, 'shake', 'rocks', 'cube', 'lemon_wheel', 'scotch:50ml|lemon:25ml|simple:20ml|egg_white:1개', ['드라이 셰이크: 달걀흰자'], 'dry'),
    R('brandy_crusta', '브랜디 크러스타', 'Brandy Crusta', C, 'shake', 'nick_nora', 'none', 'lemon_twist', 'cognac:50ml|orange_curacao:7.5ml|maraschino:7.5ml|lemon:15ml', ['림: 잔 테두리에 설탕을 미리 묻히고 긴 레몬 필을 두름'], 'rim=sugar'),
    R('milano_torino', '밀라노 토리노', 'Milano Torino', C, 'build', 'rocks', 'big', 'orange_slice', 'campari:45ml|sweet_vermouth:45ml'),
    R('bramble', '브램블', 'Bramble', M, 'shake', 'rocks', 'crushed', 'blackberry', 'gin:40ml|lemon:15ml|simple:10ml|creme_de_mure:15ml:drizzle', ['드리즐: 셰이킹 후 크러시드 아이스 위로 크렘 드 뮈르를 흘려 넣음']),
    R('garibaldi', '가리발디', 'Garibaldi', C, 'build', 'highball', 'cube', 'orange_slice', 'campari:45ml|orange:120ml', ['오렌지 주스는 거품이 나도록 착즙(블렌드)해서 사용']),
    R('cuba_libre', '쿠바 리브레', 'Cuba Libre', C, 'build', 'highball', 'cube', 'lime_wedge', 'white_rum:50ml|cola:120ml|lime:10ml'),
    R('pina_colada', '피냐 콜라다', 'Piña Colada', C, 'shake', 'hurricane', 'crushed', 'pineapple_wedge', 'white_rum:50ml|pineapple:50ml|coconut_cream:30ml', ['원래 블렌드로도 만듦: 기법이 4종이라 셰이킹으로 처리']),
    R('east_8_holdup', '이스트 8 홀드업', 'East 8 Hold-Up', M, 'shake', 'rocks', 'cube', 'pineapple_wedge', 'vodka:30ml|aperol:30ml|pineapple:30ml|lime:15ml|simple:10ml'),
    R('vieux_carre', '비외 카레', 'Vieux Carré', C, 'stir', 'rocks', 'big', 'lemon_twist', 'rye:22.5ml|cognac:22.5ml|sweet_vermouth:22.5ml|benedictine:5ml|angostura:2대시'),
    R('bellini', '벨리니', 'Bellini', C, 'build', 'flute', 'none', 'none', 'peach_puree:50ml|prosecco:100ml'),
    R('sidecar', '사이드카', 'Sidecar', C, 'shake', 'coupe', 'none', 'orange_peel', 'cognac:50ml|cointreau:20ml|lemon:20ml'),
    R('southside', '사우스사이드', 'Southside', C, 'shake', 'coupe', 'none', 'mint_sprig', 'gin:60ml|lime:25ml|simple:15ml|mint:6잎'),
    R('naked_famous', '네이키드 앤 페이머스', 'Naked & Famous', M, 'shake', 'coupe', 'none', 'none', 'mezcal:22.5ml|yellow_chartreuse:22.5ml|aperol:22.5ml|lime:22.5ml'),
    R('tommys_margarita', '토미스 마가리타', "Tommy's Margarita", M, 'shake', 'rocks', 'cube', 'lime_wheel', 'tequila:60ml|lime:30ml|agave:15ml'),
    R('sazerac', '사제락', 'Sazerac', C, 'stir', 'rocks', 'none', 'lemon_twist', 'rye:60ml|simple:7.5ml|peychauds:3대시', ['린스: 압생트로 잔 안쪽만 적시고 따라 버린 뒤 칵테일을 따름'], 'rinse'),
    R('martinez', '마르티네즈', 'Martinez', C, 'stir', 'nick_nora', 'none', 'orange_peel', 'old_tom_gin:45ml|sweet_vermouth:45ml|maraschino:5ml|angostura:2대시'),
    R('hanky_panky', '행키 팽키', 'Hanky Panky', C, 'stir', 'coupe', 'none', 'orange_peel', 'gin:45ml|sweet_vermouth:45ml|fernet:7.5ml'),
    R('ramos_gin_fizz', '라모스 진 피즈', 'Ramos Gin Fizz', C, 'shake', 'highball', 'none', 'none', 'gin:45ml|lemon:15ml|lime:15ml|simple:30ml|cream:60ml|egg_white:1개|orange_flower:3대시|soda:업:top', ['드라이 셰이크: 달걀흰자', '탑업: 셰이킹 후 잔에 따르고 소다로 거품을 밀어 올림'], 'dry'),
    R('corpse_reviver_2', '콥스 리바이버 #2', 'Corpse Reviver #2', C, 'shake', 'coupe', 'none', 'orange_peel', 'gin:22.5ml|lillet_blanc:22.5ml|cointreau:22.5ml|lemon:22.5ml', ['린스: 압생트로 잔 안쪽만 적심'], 'rinse'),
    R('tom_collins', '톰 콜린스', 'Tom Collins', C, 'build', 'highball', 'stick', 'orange_cherry', 'gin:45ml|lemon:30ml|simple:15ml|soda:60ml'),
    R('cosmopolitan', '코스모폴리탄', 'Cosmopolitan', M, 'shake', 'martini', 'none', 'lemon_twist', 'citron_vodka:40ml|cointreau:15ml|cranberry:30ml|lime:15ml'),
    R('jungle_bird', '정글 버드', 'Jungle Bird', M, 'shake', 'rocks', 'cube', 'pineapple_wedge', 'dark_rum:45ml|campari:22.5ml|pineapple:45ml|lime:15ml|simple:15ml'),
    R('dark_n_stormy', '다크 앤 스토미', "Dark 'n' Stormy", C, 'build', 'highball', 'cube', 'lime_wedge', 'dark_rum:60ml:float|ginger_beer:100ml|lime:10ml', ['플로트: 진저비어를 먼저 붓고 다크 럼을 위에 띄움']),
    R('hemingway_daiquiri', '헤밍웨이 다이키리', 'Hemingway Daiquiri', C, 'shake', 'coupe', 'none', 'lime_wheel', 'white_rum:60ml|maraschino:15ml|grapefruit:20ml|lime:15ml'),
    R('el_diablo', '엘 디아블로', 'El Diablo', C, 'build', 'highball', 'cube', 'lime_wedge', 'tequila:45ml|creme_de_cassis:15ml:drizzle|lime:15ml|ginger_beer:90ml', ['플로트: 진저비어까지 부은 뒤 크렘 드 카시스를 위에 흘려 넣음']),
    R('rob_roy', '롭 로이', 'Rob Roy', C, 'stir', 'coupe', 'none', 'cherry', 'scotch:60ml|sweet_vermouth:22.5ml|angostura:2대시'),
    R('tuxedo', '턱시도', 'Tuxedo', C, 'stir', 'nick_nora', 'none', 'cherry', 'gin:45ml|dry_vermouth:45ml|maraschino:5ml|absinthe:2대시|orange_bitters:2대시'),
    R('oaxaca_old_fashioned', '오악사카 올드 패션드', 'Oaxaca Old Fashioned', M, 'stir', 'rocks', 'big', 'orange_peel', 'reposado:45ml|mezcal:15ml|agave:5ml|angostura:2대시'),
    R('gold_rush', '골드 러시', 'Gold Rush', M, 'shake', 'rocks', 'big', 'lemon_twist', 'bourbon:60ml|lemon:22.5ml|honey:22.5ml'),
    R('trinidad_sour', '트리니다드 사워', 'Trinidad Sour', M, 'shake', 'nick_nora', 'none', 'none', 'angostura:45ml|rye:15ml|orgeat:30ml|lemon:22.5ml'),
    R('old_cuban', '올드 쿠반', 'Old Cuban', M, 'shake', 'coupe', 'none', 'mint_sprig', 'aged_rum:45ml|lime:22.5ml|simple:30ml|mint:6잎|angostura:2대시|champagne:60ml:top', ['탑업: 셰이킹 후 잔에 따르고 샴페인으로 채움']),
    R('breakfast_martini', '브렉퍼스트 마티니', 'Breakfast Martini', M, 'shake', 'martini', 'none', 'orange_peel', 'gin:50ml|cointreau:15ml|lemon:15ml|marmalade:1바스푼'),
    R('french_martini', '프렌치 마티니', 'French Martini', M, 'shake', 'martini', 'none', 'raspberry', 'vodka:45ml|chambord:15ml|pineapple:45ml'),
    R('russian_spring_punch', '러시안 스프링 펀치', 'Russian Spring Punch', M, 'shake', 'highball', 'cube', 'blackberry', 'vodka:25ml|lemon:25ml|creme_de_cassis:15ml|simple:10ml|champagne:업:top', ['탑업: 셰이킹 후 잔에 따르고 샴페인으로 채움']),
    R('chartreuse_swizzle', '샤르트뢰즈 스위즐', 'Chartreuse Swizzle', M, 'build', 'highball', 'crushed', 'mint_sprig', 'green_chartreuse:45ml|falernum:15ml|pineapple:30ml|lime:22.5ml', ['스위즐: 크러시드 아이스 위에서 스위즐 스틱으로 비벼 섞음'], 'swizzle'),
    R('queens_park_swizzle', '퀸즈 파크 스위즐', "Queen's Park Swizzle", C, 'build', 'highball', 'crushed', 'mint_sprig', 'demerara_rum:60ml|lime:30ml|simple:15ml|mint:8잎|angostura:4대시:drop', ['머들: 민트를 잔에서 먼저 으깸', '스위즐: 크러시드 아이스 위에서 비벼 섞음', '레이어: 비터스를 맨 위에 떨어뜨려 층을 만듦'], 'muddle swizzle'),
    R('singapore_sling', '싱가포르 슬링', 'Singapore Sling', C, 'shake', 'hurricane', 'cube', 'pineapple_wedge', 'gin:30ml|cherry_liqueur:15ml|benedictine:7.5ml|cointreau:7.5ml|pineapple:120ml|lime:15ml|grenadine:10ml'),
    R('mint_julep', '민트 줄렙', 'Mint Julep', C, 'build', 'julep_cup', 'crushed', 'mint_sprig', 'bourbon:60ml|mint:8잎|simple/sugar:10ml', ['머들: 민트를 잔에서 가볍게 눌러 향만 냄', '크러시드 아이스를 소복이 쌓아 올림'], 'muddle'),
    R('irish_coffee', '아이리시 커피', 'Irish Coffee', C, 'build', 'irish_coffee', 'none', 'none', 'irish_whiskey:40ml|hot_coffee:80ml|brown_sugar:1티스푼|cream:30ml:float', ['뜨거운 음료: 잔을 데우고 얼음 없음', '플로트: 살짝 휘핑한 크림을 위에 띄움'], 'warm'),
    R('white_russian', '화이트 러시안', 'White Russian', C, 'build', 'rocks', 'cube', 'none', 'vodka:50ml|coffee_liqueur:20ml|cream:30ml:float', ['플로트: 크림을 위에 띄움']),
    R('black_russian', '블랙 러시안', 'Black Russian', C, 'build', 'rocks', 'cube', 'none', 'vodka:50ml|coffee_liqueur:20ml'),
    R('godfather', '갓파더', 'Godfather', C, 'build', 'rocks', 'rock', 'none', 'scotch:35ml|amaretto:35ml'),
    R('rusty_nail', '러스티 네일', 'Rusty Nail', C, 'build', 'rocks', 'rock', 'lemon_twist', 'scotch:45ml|drambuie:25ml'),
    R('long_island', '롱 아일랜드 아이스티', 'Long Island Iced Tea', C, 'shake', 'highball', 'cube', 'lemon_wheel', 'vodka:15ml|gin:15ml|white_rum:15ml|tequila:15ml|cointreau:15ml|lemon:25ml|cola:업:top', ['탑업: 셰이킹 후 잔에 따르고 콜라로 채움', '가볍게 섞기: 탑업 후 바스푼으로 한 번 살짝 저어 줌'], 'topstir'),
    R('tequila_sunrise', '테킬라 선라이즈', 'Tequila Sunrise', C, 'build', 'highball', 'cube', 'orange_cherry', 'tequila:45ml|orange:90ml|grenadine:15ml:sink', ['싱크: 그레나딘을 마지막에 부어 바닥에 가라앉힘']),
    R('painkiller', '페인킬러', 'Painkiller', C, 'shake', 'tiki_mug', 'crushed', 'nutmeg', 'dark_rum:60ml|pineapple:120ml|orange:30ml|coconut_cream:30ml'),
    R('mimosa', '미모사', 'Mimosa', C, 'build', 'flute', 'none', 'none', 'champagne:75ml|orange:75ml'),
    R('kir_royale', '키르 로얄', 'Kir Royale', C, 'build', 'flute', 'none', 'none', 'champagne:90ml|creme_de_cassis:10ml'),
    R('hugo_spritz', '휴고 스프리츠', 'Hugo Spritz', M, 'build', 'wine', 'cube', 'mint_sprig', 'elderflower:20ml|prosecco:90ml|soda:30ml|mint:6잎|lime_pieces:2조각'),
    R('brooklyn', '브루클린', 'Brooklyn', C, 'stir', 'coupe', 'none', 'cherry', 'rye:60ml|dry_vermouth:30ml|maraschino:7.5ml|amer_picon:7.5ml'),
    R('bijou', '비쥬', 'Bijou', C, 'stir', 'nick_nora', 'none', 'cherry', 'gin:30ml|sweet_vermouth:30ml|green_chartreuse:30ml|orange_bitters:1대시'),
    R('white_lady', '화이트 레이디', 'White Lady', C, 'shake', 'coupe', 'none', 'none', 'gin:40ml|cointreau:30ml|lemon:20ml'),
    R('pegu_club', '페구 클럽', 'Pegu Club', C, 'shake', 'coupe', 'none', 'lime_wheel', 'gin:45ml|orange_curacao:22.5ml|lime:15ml|angostura:1대시|orange_bitters:1대시'),
    R('20th_century', '20세기', '20th Century', C, 'shake', 'coupe', 'none', 'lemon_twist', 'gin:45ml|lillet_blanc:22.5ml|cacao_white:15ml|lemon:15ml'),
    R('jack_rose', '잭 로즈', 'Jack Rose', C, 'shake', 'coupe', 'none', 'none', 'applejack:45ml|lemon:22.5ml|grenadine:15ml'),
    R('brandy_alexander', '브랜디 알렉산더', 'Brandy Alexander', C, 'shake', 'coupe', 'none', 'nutmeg', 'cognac:30ml|cacao_dark:30ml|cream:30ml'),
    R('grasshopper', '그래스호퍼', 'Grasshopper', C, 'shake', 'coupe', 'none', 'mint_sprig', 'menthe_green:30ml|cacao_white:30ml|cream:30ml'),
    R('stinger', '스팅어', 'Stinger', C, 'stir', 'coupe', 'none', 'none', 'cognac:50ml|menthe_white:20ml'),
    R('lemon_drop', '레몬 드롭', 'Lemon Drop', C, 'shake', 'martini', 'none', 'lemon_twist', 'vodka:45ml|cointreau:15ml|lemon:30ml|simple:15ml', ['림: 잔 테두리에 설탕을 미리 묻힘'], 'rim=sugar'),
    R('sex_on_the_beach', '섹스 온 더 비치', 'Sex on the Beach', M, 'build', 'highball', 'cube', 'orange_slice', 'vodka:40ml|peach_schnapps:20ml|orange:40ml|cranberry:40ml'),
    R('hurricane', '허리케인', 'Hurricane', C, 'shake', 'hurricane', 'cube', 'orange_cherry', 'white_rum:50ml|dark_rum:50ml|passion_syrup:30ml|lime:15ml|orange:30ml|grenadine:10ml'),
    R('fitzgerald', '피츠제럴드', 'Fitzgerald', M, 'shake', 'rocks', 'cube', 'lemon_wheel', 'gin:45ml|lemon:22.5ml|simple:22.5ml|angostura:2대시'),
    R('spicy_margarita', '스파이시 마가리타', 'Spicy Margarita', M, 'shake', 'rocks', 'cube', 'jalapeno_slice', 'tequila:50ml|jalapeno:2조각|cointreau:15ml|lime:25ml', ['머들: 할라피뇨를 셰이커에서 먼저 으깸', '림: 잔 테두리에 칠리 솔트를 미리 묻힘'], 'muddle rim=chili_salt'),
    R('siesta', '시에스타', 'Siesta', M, 'shake', 'coupe', 'none', 'grapefruit_twist', 'tequila:45ml|campari:15ml|grapefruit:22.5ml|lime:15ml|simple:15ml')
  ];

  /* 영업·직급
   * 일당 = 기본급 + 그날 만족도 총합(5잔 점수 합, 최대 500) × 점당 급여
   * 경험치 = 그날 만족도 총합. 진급 경험치를 채우면 진급 테스트 응시 가능 */
  const career = {
    perDay: 5,
    ranks: [
      { id: 'rookie', name: '신입', base: 30000, rate: 100, promo: { xp: 1000, count: 3, avg: 90 } },
      { id: 'junior', name: '주니어', base: 45000, rate: 120, promo: { xp: 2000, count: 5, avg: 90 } },
      { id: 'senior', name: '시니어', base: 60000, rate: 150, promo: { xp: 3500, count: 8, avg: 85 } },
      { id: 'head', name: '헤드', base: 80000, rate: 180, promo: { xp: 5000, count: 10, avg: 85 } },
      { id: 'manager', name: '매니저', base: 100000, rate: 200, promo: null }
    ]
  };

  const data = { version: 6, groups: G, ingredients: ING, twins, glasses, ices, vessels, methods, rims, procs, styles, garnishes, recipes, career };
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.BAR_DATA = data;
})(typeof window !== 'undefined' ? window : globalThis);
