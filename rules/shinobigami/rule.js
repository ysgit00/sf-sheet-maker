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
  ['merit', '공적', 4, 168, 700],
];
// 배경: 첫 줄은 라벨 오른쪽, 나머지 두 줄은 칸 전체
const SG_BACKGROUND = [[168, 700], [100, 700], [100, 700]];
const SG_NAME = [105, 200, 450, 42];

// 줄마다 너비가 다른 칸에 들어가도록 글자 크기를 줄여 가며 채운다
function slotText(s, slots, max = 28, min = 12) {
  if (!s) return;
  const rowH = SG_ROW[1] - SG_ROW[0];
  let size = max, lines;
  for (; size >= min; size--) {
    ctx.font = `${size}px ${FONT}`;
    lines = [];
    let line = '';
    for (const ch of s.replace(/\n/g, ' ')) {
      const [l, r] = slots[Math.min(lines.length, slots.length - 1)];
      if (line && ctx.measureText(line + ch).width > r - l) { lines.push(line); line = ''; }
      line += ch;
    }
    lines.push(line);
    if (lines.length <= slots.length) break;
  }
  ctx.textBaseline = 'middle';
  lines.slice(0, slots.length).forEach((l, i) => ctx.fillText(l, slots[i][0], SG_ROW[5 + i] + rowH / 2));
}

start({
  id: 'shinobigami',
  sheet: 'rules/shinobigami/sheet.jpg',
  size: [2525, 1785],
  portrait: [90, 250, 615, 396],
  key: 'shinobigami-sheet',
  build() {
    form.append(section('기본',
      field('이름', input('name')),
      ...SG_BASIC.map(([k, label]) => field(label, input(k))),
      field('배경', h('textarea', { name: 'background', rows: 3 }))));
    form.append(portraitSection('가로 3 : 세로 2 권장'));
  },
  draw(d) {
    const [x, y, w, hh] = SG_NAME;
    fitText(d.name, x, y, w, hh, 36, 14, false, true);
    for (const [k, , r, l, rr] of SG_BASIC) fitText(d[k], l, SG_ROW[r] + 4, rr - l, SG_ROW[r + 1] - SG_ROW[r] - 8, 28, 12);
    slotText(d.background, SG_BACKGROUND);
  },
});
