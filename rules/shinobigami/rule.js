// 시노비가미. 좌표는 모두 sheet.jpg(2525x1785, 원본 PDF 3배 렌더링) 픽셀 기준
const SG_ROW = [659, 712, 764, 816, 869, 921, 973, 1026, 1078];
// [키, 라벨, 행, 왼쪽 x, 오른쪽 x]
const SG_BASIC = [
  ['age', '나이', 0, 168, 390],
  ['gender', '성별', 0, 480, 700],
  ['school', '유파', 1, 168, 390],
  ['rank', '계급', 1, 480, 700],
  ['law', '법식', 2, 168, 700],
  ['status', '사회적 신분', 3, 212, 390],
  ['belief', '신념', 3, 480, 700],
  ['merit', '공적점', 4, 168, 700],
];
// 배경: 첫 줄은 라벨 오른쪽, 나머지 두 줄은 칸 전체
const SG_BACKGROUND = [[168, 700], [100, 700], [100, 700]].map(([l, r], i) => [l, r, (SG_ROW[5 + i] + SG_ROW[6 + i]) / 2]);
const SG_NAME = [105, 200, 450, 42];

const SG_CATS = ['기술', '체술', '인술', '모술', '전술', '요술'];
const SG_SKILLS = [
  ['기기술', '불의 술', '물의 술', '침술', '암기', '의상술', '포승술', '등반술', '고문술', '손괴술', '굴삭술'],
  ['기승술', '포술', '수리검술', '손놀림', '신체조작', '보법', '주법', '비행술', '격투술', '도검술', '괴력'],
  ['생존술', '잠복술', '도주술', '도청술', '복화술', '은형술', '변장술', '향술', '분신술', '은폐술', '제육감'],
  ['의술', '독술', '함정술', '조사술', '사기술', '대인술', '예능', '미인계', '괴뢰술', '유언비어', '경제력'],
  ['병량술', '동물사역', '야전술', '지형활용', '의지', '용병술', '기억술', '색적술', '암호술', '전달술', '인맥'],
  ['이형화', '소환술', '사령술', '결계술', '봉인술', '언령술', '환술', '동술', '천리안', '빙의술', '주술'],
];
const SG_CELL_X = [[825, 981], [1001, 1157], [1176, 1332], [1352, 1507], [1527, 1683], [1702, 1858]];
const SG_CELL_Y = [420, 475, 530, 585, 640, 694, 749, 804, 859, 914, 969, 1023];
// 분야 사이 좁은 칸. SG_GAP[c] 는 분야 c 의 왼쪽 칸. 요술-기술 사이는 표 양 끝 두 칸
const SG_GAP = [[[806, 825], [1858, 1877]], [[981, 1001]], [[1157, 1176]], [[1332, 1352]], [[1507, 1527]], [[1683, 1702]]];
const SG_GAP_Y = [421, 1023];
// 머리글의 생명력 칸 (흰 네모) 왼쪽 x. 분야 이름 중심은 그보다 51 왼쪽
const SG_HP_X = [931, 1107, 1282, 1458, 1633, 1808];
const SG_HP_Y = [369, 406];

const SG_NP_Y = [1133, 1203, 1273, 1342, 1412, 1482, 1552, 1622]; // 인법 행 위쪽, 높이 65
const SG_NP_TYPES = { 공격: 958, 서포트: 1004, 장비: 1052 }; // 공·서·장 글자 중심 x
const SG_OUGI_TYPES = ['크리티컬히트', '범위공격', '불사신', '절대방어', '완전성공', '판정방해', '추가인법'];
const SG_OUGI_DY = 473; // 두 번째 오의 칸까지의 거리
// 개수는 × 오른쪽에 숫자로 (오른쪽 ○ 는 세션 중 사용 표시용으로 비워 둠)
const SG_TOOLS = [['hyorogan', '병량환', 1238], ['jintsugan', '신통환', 1382], ['tongabu', '둔갑부', 1497]];
const SG_TOOL_NUM_X = 2078;
// 상위유파 → 하위유파. 드롭다운 값은 '상위유파' 또는 '상위유파 하위유파' (인법 거르기용). 표시·인쇄는 하위유파 이름만
const SG_SCHOOLS = {
  '하스바 인군': ['츠바노미구미', '오오즈치군', '사시가네한', '오쿠기슈'],
  '쿠라마신류': ['마와리가라스', '바요넷', '마왕류', '연화왕권'],
  '하구레모노': ['요루가오', 'No.9', '세계닌자연합', '카게에자', '시라누이', '토가메류'],
  '히라사카 기관': ['토코요', '시코메슈', '공안 은밀국', '쟈코카이 종합병원'],
  '사립 오토기 학원': ['특명 임시 교직원 파견위원회', '오토기 학원 학생회', '사립 타라오 여학원', '구교사 관리위원회'],
  '오니의 혈통': ['츠치구모', '셰샤', '마가츠비', '나가미미'],
};
// 예전 저장 데이터의 유파 이름 → 정발 용어
const SG_RENAME = {
  '하스바 닌군': '하스바 인군', '쿠라마 신류': '쿠라마신류', '사립 오토기학원': '사립 오토기 학원',
  '츠바노미 조': '츠바노미구미', '오오즈치 군': '오오즈치군', '사시가네 반': '사시가네한', '오쿠기 무리': '오쿠기슈',
  '시코메 무리': '시코메슈', '공안은밀국': '공안 은밀국', '쟈코카이병원': '쟈코카이 종합병원',
  '특교위': '특명 임시 교직원 파견위원회', '학생회': '오토기 학원 학생회', '타라오여학원': '사립 타라오 여학원', '구교사관리위': '구교사 관리위원회',
};
const sgRenameSchool = (v = '') => {
  const up = [...Object.keys(SG_RENAME), ...Object.keys(SG_SCHOOLS)].find((s) => v === s || v.startsWith(`${s} `));
  if (!up) return v;
  const sub = v.slice(up.length + 1);
  return [SG_RENAME[up] || up, SG_RENAME[sub] || sub].filter(Boolean).join(' ');
};
const SG_CUSTOM = '__custom';
const sgSchoolName = (v = '') => {
  const s = Object.keys(SG_SCHOOLS).find((s) => v.startsWith(`${s} `));
  return s ? v.slice(s.length + 1) : v;
};
const SG_SPECIAL_X = [[1917, 2170], [2180, 2433]];
const SG_PEOPLE_Y = [1188, 1244, 1299, 1355, 1411, 1467, 1523, 1579, 1634]; // 행 위쪽, 높이 51
const SG_PEOPLE_BOX = { home: 430, secret: 479, ougi: 528 };

const SG_CUSTOM_KEY = 'shinobigami-custom';
const SG_TEMPLATE = {
  ninpo: {
    '인법 이름': { type: '공격', skill: '자유', range: '1', cost: '없음', school: '범용', effect: '효과 텍스트. type 은 공격/서포트/장비. skill 이 특기명 하나면 지정특기를 자동으로 채움. school 은 범용 / 상위유파 / 상위유파 하위유파 (생략하면 항상 표시)' },
  },
};
let ninpo = {};

// 줄마다 위치/너비가 다른 칸 [왼쪽, 오른쪽, 중심 y] 에 들어가도록 글자 크기를 줄여 가며 채운다
function slotText(s, slots, max = 28, min = 12, font = `{}px ${FONT}`) {
  if (!s) return;
  let size = max, lines;
  for (; size >= min; size--) {
    ctx.font = font.replace('{}', size);
    lines = [];
    for (const para of s.split('\n')) {
      let line = '';
      for (const ch of para) {
        const [l, r] = slots[Math.min(lines.length, slots.length - 1)];
        if (line && ctx.measureText(line + ch).width > r - l) { lines.push(line); line = ''; }
        line += ch;
      }
      lines.push(line);
    }
    if (lines.length <= slots.length) break;
  }
  ctx.textBaseline = 'middle';
  lines.slice(0, slots.length).forEach((l, i) => ctx.fillText(l, slots[i][0], slots[i][2]));
}

function sgGaps(d) {
  if (d.gap_manual) return SG_CATS.map((_, c) => d[`gap_${c}`]);
  const f = SG_CATS.indexOf(d.field);
  return SG_CATS.map((_, c) => f >= 0 && (c === f || c === (f + 1) % 6));
}

function sgDraw(d) {
  const [x, y, w, hh] = SG_NAME;
  fitText(d.name, x, y, w, hh, 36, 14, false, true);
  for (const [k, , r, l, rr] of SG_BASIC) {
    const v = k !== 'school' ? d[k] : d.school === SG_CUSTOM ? d.school_custom : sgSchoolName(d.school);
    fitText(v, l, SG_ROW[r] + 4, rr - l, SG_ROW[r + 1] - SG_ROW[r] - 8, 28, 12);
  }
  slotText(d.background, SG_BACKGROUND);

  // 특기
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#888';
  sgGaps(d).forEach((on, c) => on && SG_GAP[c].forEach(([l, r]) => ctx.fillRect(l, SG_GAP_Y[0], r - l, SG_GAP_Y[1] - SG_GAP_Y[0])));
  ctx.restore();
  const f = SG_CATS.indexOf(d.field);
  if (f >= 0) {
    ctx.save();
    ctx.strokeStyle = '#fff';
    ellipse(SG_HP_X[f] - 51, 388, 44, 26);
    ctx.restore();
  }
  SG_SKILLS.forEach((col, c) => col.forEach((name, i) => {
    if (!d[`sk_${c}_${i}`]) return;
    const [l, r] = SG_CELL_X[c], t = SG_CELL_Y[i], b = SG_CELL_Y[i + 1];
    if (d.skill_mark === 'fill') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(l, t + 2, r - l, b - t - 2);
      ctx.restore();
    } else {
      ctx.font = `30px ${FONT}`;
      ellipse((l + r) / 2, (t + b) / 2, Math.min(ctx.measureText(name).width / 2 + 12, (r - l) / 2 - 2), 22);
    }
  }));

  // 생명력: 잃은 칸에 X
  SG_HP_X.forEach((l, c) => {
    if (!d[`hp_${c}`]) return;
    const [t, b] = SG_HP_Y, r = l + 37;
    ctx.save();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(l + 5, t + 5); ctx.lineTo(r - 5, b - 5);
    ctx.moveTo(r - 5, t + 5); ctx.lineTo(l + 5, b - 5);
    ctx.stroke();
    ctx.restore();
  });

  // 인법. 첫 줄은 접근전 공격이 인쇄되어 있어 지정특기만
  SG_NP_Y.forEach((t, i) => {
    fitText(d[`np${i}_skill`], 1081, t + 2, 142, 61, 28, 12, false, true);
    if (!i) return;
    fitText(d[`np${i}_name`], 742, t + 2, 186, 61, 32, 12, false, true, `bold {}px ${FONT}`);
    const tx = SG_NP_TYPES[d[`np${i}_type`]];
    if (tx) ellipse(tx, t + 33, 19, 21);
    // 좁은 칸은 높이를 줄여 한 줄로 (줄바꿈 대신 글자를 줄임)
    fitText(d[`np${i}_range`], 1227, t + 17, 46, 32, 30, 10, false, true);
    fitText(d[`np${i}_cost`], 1276, t + 17, 45, 32, 26, 9, false, true);
    fitText(d[`np${i}_effect`], 1328, t + 2, 526, 61, 22, 9);
  });

  // 오의
  [0, 1].forEach((i) => {
    const dy = i * SG_OUGI_DY;
    fitText(d[`og${i}_name`], 2062, 214 + dy, 366, 74, 34, 14, false, false, `bold {}px ${FONT}`);
    fitText(d[`og${i}_skill`], 2062, 302 + dy, 366, 46, 28, 12);
    const type = d[`og${i}_type`];
    const s = [
      [type && `[${type}]`, d[`og${i}_effect`]].filter(Boolean).join(' '),
      d[`og${i}_strong`] && `강점: ${d[`og${i}_strong`]}`,
      d[`og${i}_weak`] && `약점: ${d[`og${i}_weak`]}`,
    ].filter(Boolean).join('\n');
    slotText(s, [0, 1, 2, 3, 4, 5].map((n) => [n ? 1932 : 2000, 2428, 387 + dy + n * 50]), 26, 10);
  });

  // 닌자도구
  for (const [k, , cy] of SG_TOOLS) if (d[k]) text(d[k], SG_TOOL_NUM_X, cy, 34);
  SG_SPECIAL_X.forEach(([l, r], i) => {
    const s = [d[`sp${i}_name`], d[`sp${i}_effect`]].filter(Boolean).join(': ');
    fitText(s, l + 6, 1594, r - l - 12, 55, 22, 9);
  });

  // 인물칸
  SG_PEOPLE_Y.forEach((t, i) => {
    fitText(d[`p${i}_name`], 95, t + 3, 312, 45, 28, 12);
    for (const [k, cx] of Object.entries(SG_PEOPLE_BOX)) if (d[`p${i}_${k}`]) check(cx, t + 25);
    fitText(d[`p${i}_emo`], 557, t + 3, 124, 45, 24, 10, false, true);
    if (d[`p${i}_sign`] === '+') ellipse(696, t + 12, 10, 10);
    if (d[`p${i}_sign`] === '-') ellipse(696, t + 38, 10, 10);
  });
}

const sgSkillSelect = (name, empty = '-', ...extra) => h('select', { name }, new Option(empty, ''), ...extra.map((o) => new Option(o)),
  ...SG_CATS.map((c, i) => h('optgroup', { label: c }, ...SG_SKILLS[i].map((s) => new Option(s)))));
const chk = (name, label) => h('label', { className: 'chip' }, input(name, { type: 'checkbox' }), label);
const npField = (i, n) => form.elements[`np${i}_${n}`];

// 인법 지정특기 표기 → 고를 수 있는 특기. 자유/가변: 전체, '원하는 체술' 등: 그 분야, '·' 로 나열: 그 특기들
function sgAllowed(spec = '자유') {
  if (!spec || spec === '없음') return [];
  const all = SG_SKILLS.flat();
  if (spec.includes('원하는')) {
    return [...SG_CATS.flatMap((c, i) => (spec.includes(c) ? SG_SKILLS[i] : [])), ...all.filter((s) => spec.includes(s))];
  }
  const list = spec.split(/[·,]/).map((s) => s.trim()).filter((s) => all.includes(s));
  return list.length ? list : all;
}

// 범용 + 고른 유파 인법을 유파별로 묶어 표시 (유파마다 일반 → 비전 순). 하위유파를 고르면 상위유파 인법 중 비전인법은 제외
// 유파를 안 골랐거나 직접 입력이면 전체. 범위 밖이 된 기존 선택값은 유지
function sgRefreshPick(i, keep = npField(i, 'pick').value) {
  const pick = npField(i, 'pick'), school = form.elements.school.value;
  const up = Object.keys(SG_SCHOOLS).find((s) => school === s || school.startsWith(`${s} `));
  const groups = { 범용: [] }, label = { 범용: '범용' };
  for (const [k, v] of Object.entries(ninpo)) {
    const g = v.school || '기타';
    if (up && !(g === '범용' || g === school || g === '기타' || (g === up && !v.secret))) continue;
    if (!label[g]) {
      groups[g] = []; groups[`${g}\n비전`] = [];
      label[g] = sgSchoolName(g);
      label[`${g}\n비전`] = up ? '비전' : `${label[g]} 비전`;
    }
    (groups[v.secret ? `${g}\n비전` : g] ||= []).push(k);
  }
  pick.replaceChildren(new Option('-', ''), ...Object.entries(groups).filter(([, ks]) => ks.length)
    .map(([g, ks]) => h('optgroup', { label: label[g] ?? '범용 비전' }, ...ks.map((k) => new Option(k)))));
  if (keep in ninpo && ![...pick.options].some((o) => o.value === keep)) pick.add(new Option(`${keep} (다른 유파)`, keep));
  pick.add(new Option('직접 입력', SG_CUSTOM));
  pick.value = keep;
  sgSyncNinpoRow(i);
}

// 목록에서 고르면 값만 채우고 입력창은 숨김. '직접 입력'이면 모두 보임 (직전 값 유지)
function fillNinpo(i, key) {
  const a = ninpo[key], opts = a ? sgAllowed(a.skill) : [];
  if (key !== SG_CUSTOM) {
    npField(i, 'name').value = a ? a.name || key : '';
    npField(i, 'type').value = a?.type || '';
    npField(i, 'range').value = a?.range ?? '';
    npField(i, 'cost').value = a?.cost ?? '';
    npField(i, 'effect').value = a?.effect || '';
    npField(i, 'skill').value = opts.length === 1 ? opts[0] : a && !opts.length ? '없음' : '';
  }
  sgSyncNinpoRow(i);
  if (opts.length > 1 || key === SG_CUSTOM) npField(i, key === SG_CUSTOM ? 'name' : 'skill').focus();
  update();
}

function sgSyncNinpoRow(i) {
  const key = npField(i, 'pick').value, custom = key === SG_CUSTOM;
  for (const n of ['name', 'type', 'effect']) npField(i, n).hidden = !custom;
  npField(i, 'range').parentNode.hidden = !custom;
  const a = ninpo[key], skill = npField(i, 'skill');
  const opts = custom ? null : a ? sgAllowed(a.skill) : [];
  skill.hidden = !!opts && opts.length <= 1;
  for (const o of skill.options) o.hidden = !!opts && !!o.value && !opts.includes(o.value);
  for (const g of skill.querySelectorAll('optgroup')) g.hidden = [...g.children].every((o) => o.hidden);
}
const sgRefreshPicks = () => SG_NP_Y.slice(1).forEach((_, i) => sgRefreshPick(i + 1));

// 유파·하위유파를 한 드롭다운으로. 목록에 없으면 '직접 입력'
function schoolField() {
  const sel = h('select', { name: 'school' }, new Option('-', ''),
    ...Object.entries(SG_SCHOOLS).map(([s, subs]) => h('optgroup', { label: s },
      new Option(s), ...subs.map((sub) => new Option(sub, `${s} ${sub}`)))),
    new Option('직접 입력', SG_CUSTOM));
  const custom = input('school_custom', { placeholder: '유파 하위유파' });
  sel.addEventListener('input', () => { sgSyncSchool(); sgRefreshPicks(); if (sel.value === SG_CUSTOM) custom.focus(); });
  return h('div', { className: 'row' }, sel, custom);
}
function sgSyncSchool() {
  form.elements.school_custom.hidden = form.elements.school.value !== SG_CUSTOM;
}

// 예전 저장 파일(유파/하위유파 따로)을 드롭다운 값으로 옮김
function sgMigrateSchool(d) {
  const sel = form.elements.school;
  if (!('subschool' in d) && (!d.school || sel.value)) return;
  const v = sgRenameSchool([d.school, d.subschool].filter(Boolean).join(' '));
  sel.value = v;
  if (v && sel.value !== v) {
    sel.value = SG_CUSTOM;
    form.elements.school_custom.value = v;
  }
}

function sgBuild() {
  const names = Object.keys(ninpo);
  const fileIn = input('', { type: 'file', accept: '.json', multiple: true, hidden: true });
  fileIn.onchange = async () => {
    try {
      for (const f of fileIn.files) {
        const c = JSON.parse(await f.text());
        if (typeof c.ninpo !== 'object' || !c.ninpo) throw f.name;
        Object.assign(ninpo, c.ninpo);
      }
      localStorage.setItem(SG_CUSTOM_KEY, JSON.stringify({ ninpo }));
      location.reload();
    } catch (e) { alert(`형식이 올바르지 않습니다: ${e}\n템플릿을 참고해 주세요.`); }
    fileIn.value = '';
  };
  form.append(section('인법 데이터',
    h('div', { className: 'row' },
      h('label', { className: 'btn' }, fileIn, names.length ? '추가' : '불러오기'),
      names.length ? h('button', { type: 'button', onclick: () => {
        if (!confirm('불러온 인법 데이터를 삭제할까요?')) return;
        localStorage.removeItem(SG_CUSTOM_KEY);
        location.reload();
      } }, '삭제') : '',
      h('button', { type: 'button', onclick: () => download(SG_TEMPLATE, 'ninpo-template.json') }, '템플릿'),
      h('span', { className: 'hint' }, names.length ? `${names.length}개` : '없어도 직접 입력 가능'))));

  form.append(section('기본',
    field('이름', input('name')),
    ...SG_BASIC.map(([k, label]) => field(label, k === 'school' ? schoolField() : input(k))),
    field('숙적', input('rival')),
    field('배경', h('textarea', { name: 'background', rows: 3 }))));

  form.append(portraitSection('가로 3 : 세로 2 권장'));

  const grid = h('table', { className: 'skills' }, h('tr', {}, ...SG_CATS.map((c) => h('th', {}, c))));
  SG_SKILLS[0].forEach((_, i) => grid.append(h('tr', {}, ...SG_CATS.map((_, c) =>
    h('td', {}, h('label', { className: 'chip' }, input(`sk_${c}_${i}`, { type: 'checkbox' }), h('span', {}, SG_SKILLS[c][i])))))));
  const gapRow = h('div', { className: 'row worlds' }, ...SG_CATS.map((c, i) => chk(`gap_${i}`, `${SG_CATS[(i + 5) % 6]}-${c}`)));
  const manual = input('gap_manual', { type: 'checkbox' });
  const syncGap = () => (gapRow.hidden = !manual.checked);
  manual.addEventListener('input', syncGap);
  form.append(section('특기',
    field('습득 표시', h('div', { className: 'row' }, radio('skill_mark', 'circle', '동그라미', true), radio('skill_mark', 'fill', '색칠'))),
    grid,
    field('특기분야', h('div', { className: 'row' }, select('field', SG_CATS), h('label', { className: 'chip' }, manual, '갭 수동 설정'))),
    gapRow));

  form.append(section('생명력',
    field('잃은 칸', h('div', { className: 'row worlds' }, ...SG_CATS.map((c, i) => chk(`hp_${i}`, c))))));

  const npRow = (i) => {
    const pick = h('select', { name: `np${i}_pick` });
    pick.onchange = () => fillNinpo(i, pick.value);
    return h('div', { className: 'ab', 'data-n': i + 1 }, pick,
      sgSkillSelect(`np${i}_skill`, '지정특기', '자유', '없음'),
      input(`np${i}_name`, { placeholder: '인법명' }),
      select(`np${i}_type`, Object.keys(SG_NP_TYPES)),
      h('div', { className: 'row' }, input(`np${i}_range`, { placeholder: '간격' }), input(`np${i}_cost`, { placeholder: '코스트' })),
      h('textarea', { name: `np${i}_effect`, placeholder: '효과', rows: 2 }));
  };
  form.append(section('인법',
    field('접근전 공격', sgSkillSelect('np0_skill', '지정특기')),
    ...SG_NP_Y.slice(1).map((_, i) => npRow(i + 1))));

  form.append(section('오의', ...[0, 1].map((i) => h('div', { className: 'ab', 'data-n': i + 1 },
    input(`og${i}_name`, { placeholder: '오의명' }),
    select(`og${i}_type`, SG_OUGI_TYPES),
    sgSkillSelect(`og${i}_skill`, '지정특기'),
    h('div', { className: 'row' }, input(`og${i}_strong`, { placeholder: '강점' }), input(`og${i}_weak`, { placeholder: '약점' })),
    h('textarea', { name: `og${i}_effect`, placeholder: '효과', rows: 2 })))));

  form.append(section('닌자도구',
    ...SG_TOOLS.map(([k, label]) => field(label, stepper(k, 6))),
    ...[0, 1].map((i) => field(`특수닌구 ${i + 1}`, h('div', { className: 'row' },
      input(`sp${i}_name`, { placeholder: '이름' }), input(`sp${i}_effect`, { placeholder: '효과' }))))));

  form.append(section('인물칸', ...SG_PEOPLE_Y.map((_, i) => h('div', { className: 'row person' },
    input(`p${i}_name`, { placeholder: '이름' }),
    chk(`p${i}_home`, '거처'), chk(`p${i}_secret`, '비밀'), chk(`p${i}_ougi`, '오의'),
    input(`p${i}_emo`, { placeholder: '감정', className: 'emo' }),
    select(`p${i}_sign`, ['+', '-'])))));

  sgSyncGap = syncGap;
}
let sgSyncGap = () => {};

start({
  id: 'shinobigami',
  sheet: 'sheet.jpg',
  size: [2525, 1785],
  portrait: [90, 250, 615, 396],
  key: 'shinobigami-sheet',
  init() {
    try { ninpo = JSON.parse(localStorage.getItem(SG_CUSTOM_KEY))?.ninpo || {}; } catch { ninpo = {}; }
    for (const a of Object.values(ninpo)) if (a?.school) a.school = sgRenameSchool(a.school);
  },
  build: sgBuild,
  draw: sgDraw,
  afterWrite(d) {
    sgMigrateSchool(d); sgSyncSchool(); sgSyncGap();
    SG_NP_Y.slice(1).forEach((_, j) => {
      const i = j + 1, name = npField(i, 'name').value;
      sgRefreshPick(i, d[`np${i}_pick`] || (name ? (name in ninpo ? name : SG_CUSTOM) : ''));
    });
  },
  afterReset() { sgSyncSchool(); sgSyncGap(); SG_NP_Y.slice(1).forEach((_, j) => sgRefreshPick(j + 1, '')); },
});
