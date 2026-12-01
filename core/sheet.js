// 모든 룰이 공유하는 코어. 룰 스크립트(rules/<id>/rule.js)가 마지막에 start({...}) 를 호출한다.
// file:// 로 열어도 동작하도록 ES 모듈 대신 일반 <script> 의 전역 스코프를 공유한다.
const FONT = "'Nanum Myeongjo', serif";
const RULES = [
  ['insane', '인세인'],
  ['shinobigami', '시노비가미'],
];

const $ = (s) => document.querySelector(s);
const canvas = $('#c'), ctx = canvas.getContext('2d');
const form = $('#f');
const bg = new Image();
const portrait = new Image();
let R; // 현재 룰
let portraitData = '';

function text(s, x, y, size = 26) {
  ctx.font = `${size}px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapLines(s, w) {
  const out = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const ch of para) {
      if (line && ctx.measureText(line + ch).width > w) { out.push(line); line = ''; }
      line += ch;
    }
    out.push(line);
  }
  return out;
}

// 세 줄 이상이면 줄 간격을 좁혀 글씨를 덜 줄임
const lhf = (lines) => (lines.length > 2 ? 1 : 1.15);

function fitText(s, x, y, w, h, max = 20, min = 9, top = false, center = false, font = `{}px ${FONT}`) {
  if (!s) return;
  let size = max, lines;
  for (; size >= min; size--) {
    ctx.font = font.replace('{}', size);
    lines = wrapLines(s, w);
    if (lines.length * size * lhf(lines) <= h) break;
  }
  const lh = size * lhf(lines);
  if (!top) y += Math.max(0, (h - lines.length * lh) / 2);
  ctx.textBaseline = 'top';
  ctx.textAlign = center ? 'center' : 'left';
  lines.forEach((l, i) => ctx.fillText(l, center ? x + w / 2 : x, y + i * lh + size * 0.1));
  ctx.textAlign = 'left';
}

// 시트 인쇄가 비치도록 곱하기로 칠함
function shade(x, y, w, h, color) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function ellipse(x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  ctx.stroke();
}

function check(x, y) {
  ctx.beginPath();
  ctx.moveTo(x - 9, y);
  ctx.lineTo(x - 2, y + 8);
  ctx.lineTo(x + 11, y - 12);
  ctx.stroke();
}

// 웹폰트는 글자 범위별로 나눠 받으므로, 캔버스에 쓸 글자를 미리 로드한 뒤 다시 그린다
const loadedChars = new Set();
function ensureFont(d) {
  const strs = [...Object.values(d), ...(R.fontText?.() || [])];
  const chars = [...new Set(strs.filter((v) => typeof v === 'string' && !v.startsWith('data:')).join(''))]
    .filter((ch) => !loadedChars.has(ch));
  if (!chars.length || !document.fonts) return;
  chars.forEach((ch) => loadedChars.add(ch));
  const s = chars.join('');
  Promise.all((R.fonts || [`20px ${FONT}`, `bold 20px ${FONT}`]).map((f) => document.fonts.load(f, s))).then(draw, () => {});
}

function draw() {
  const d = read();
  const [W, H] = R.size;
  ensureFont(d);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  if (bg.naturalWidth) { ctx.drawImage(bg, 0, 0, W, H); R.drawBackground?.(d); }
  if (d.portrait && portrait.naturalWidth) {
    const [x, y, w, h] = R.portrait, s = Math.min(w / portrait.width, h / portrait.height);
    const pw = portrait.width * s, ph = portrait.height * s;
    ctx.drawImage(portrait, x + (w - pw) / 2, y + (h - ph) / 2, pw, ph);
  }
  ctx.fillStyle = ctx.strokeStyle = '#000';
  ctx.lineWidth = 2.5;
  R.draw(d);
}

const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const k in attrs) k in el ? (el[k] = attrs[k]) : el.setAttribute(k, attrs[k]);
  el.append(...kids);
  return el;
};
const input = (name, attrs = {}) => h('input', { name, ...attrs });
const select = (name, opts) => h('select', { name }, ...['', ...opts].map((o) => new Option(o || '-', o)));
const radio = (name, value, label, checked) => {
  const el = input(name, { type: 'radio', value });
  el.defaultChecked = !!checked;
  return h('label', { className: 'chip' }, el, label);
};
// 선택된 것을 다시 누르면 해제되는 radio. input 은 pointer-events: none 이라 label 에서 누르기 전 상태를 기록
const toggleRadio = (name, value, label) => {
  const l = radio(name, value, label), el = l.firstChild;
  l.onpointerdown = () => (el.was = el.checked);
  el.onclick = () => {
    if (el.was) { el.checked = false; update(); }
    el.was = false;
  };
  return l;
};
// 인물란 감정 +/−. 값은 '+' / '-'
const signField = (name) => h('div', { className: 'sign' }, toggleRadio(name, '+', '+'), toggleRadio(name, '-', '−'));
const stepper = (name, max) => {
  const el = input(name, { type: 'number', min: 0, max });
  const step = (d) => { el.value = Math.min(max, Math.max(0, (+el.value || 0) + d)) || ''; update(); };
  return h('div', { className: 'stepper' },
    h('button', { type: 'button', onclick: () => step(-1) }, '−'), el,
    h('button', { type: 'button', onclick: () => step(1) }, '+'));
};
const chk = (name, label) => h('label', { className: 'chip' }, input(name, { type: 'checkbox' }), label);
const field = (label, el) => h('label', { className: 'f' }, h('span', {}, label), el);
const section = (title, ...kids) => h('section', {}, h('h2', {}, title), ...kids);

// 분야별 optgroup 으로 묶은 특기 select. opt·group 으로 option·optgroup 속성을 바꿀 수 있음
const skillSelect = (name, cats, skills, empty = '-', extra = [], opt = (s) => new Option(s), group = (c) => ({ label: c })) =>
  h('select', { name }, new Option(empty, ''), ...extra.map((o) => new Option(o)),
    ...cats.map((c, i) => h('optgroup', group(c), ...skills[i].map(opt))));

// 지정특기 select 에 고를 수 있는 특기(opts)만 보임. null 이면 전부, 하나 이하면 select 를 숨김
function limitSkills(sel, opts) {
  sel.hidden = !!opts && opts.length <= 1;
  for (const o of sel.options) o.hidden = !!opts && !!o.value && !opts.includes(o.value);
  for (const g of sel.querySelectorAll('optgroup')) g.hidden = [...g.children].every((o) => o.hidden);
}

const loadJSON = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
};

// 룰 데이터(JSON) 불러오기·삭제·템플릿 버튼. merge(json, 파일명) 는 형식이 틀리면 throw, result() 를 저장.
// accept 를 걸면 일부 인앱 브라우저에서 선택 창이 안 뜨므로 제한하지 않음
function dataButtons({ key, label, confirmMsg, template, templateName, merge, result }) {
  const fileIn = input('', { type: 'file', multiple: true, hidden: true });
  fileIn.onchange = async () => {
    try {
      for (const f of fileIn.files) merge(JSON.parse(await f.text()), f.name);
      localStorage.setItem(key, JSON.stringify(result()));
      location.reload();
    } catch (e) { alert(`형식이 올바르지 않습니다: ${e}\n템플릿을 참고해 주세요.`); }
    fileIn.value = '';
  };
  return {
    upload: h('label', { className: 'btn' }, fileIn, label),
    clear: h('button', { type: 'button', onclick: () => {
      if (!confirm(confirmMsg)) return;
      localStorage.removeItem(key);
      location.reload();
    } }, '삭제'),
    template: h('button', { type: 'button', onclick: () => download(template, templateName) }, '템플릿'),
  };
}

function portraitSection(hint) {
  const portraitIn = input('', { type: 'file', accept: 'image/*', hidden: true });
  portraitIn.onchange = () => loadPortrait(portraitIn.files[0]);
  return section('이미지', h('div', { className: 'row' },
    h('label', { className: 'btn' }, portraitIn, '파일 선택'),
    h('button', { type: 'button', id: 'portrait-del', hidden: true, onclick: () => setPortrait('') }, '삭제'),
    hint ? h('span', { className: 'hint' }, hint) : ''));
}

function read() {
  const d = { portrait: portraitData };
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'radio') d[el.name] = form.elements[el.name].value;
    else d[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  }
  return d;
}

function write(d) {
  for (const el of form.elements) {
    if (!el.name || !(el.name in d)) continue;
    if (el.type === 'radio') el.checked = String(d[el.name]) === el.value;
    else if (el.type === 'checkbox') el.checked = !!d[el.name];
    else el.value = d[el.name];
  }
  R.afterWrite?.(d);
  setPortrait(d.portrait || '');
}

function update() {
  localStorage.setItem(R.key, JSON.stringify(read()));
  draw();
}

function setPortrait(src) {
  portraitData = src;
  portrait.src = src;
  $('#portrait-del').hidden = !src;
  update();
}

// 저장 용량을 줄이기 위해 칸 크기에 맞게 축소해서 보관
function loadPortrait(file) {
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, (R.portrait[2] * 1.5) / img.width, (R.portrait[3] * 1.5) / img.height);
    const c = h('canvas', { width: img.width * s, height: img.height * s });
    const cx = c.getContext('2d');
    cx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    // 투명 픽셀이 있으면 PNG 로 보관 (JPEG 는 투명 부분이 검게 됨)
    const alpha = cx.getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v < 255);
    setPortrait(alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85));
  };
  img.src = URL.createObjectURL(file);
}

function download(data, filename) {
  const a = h('a', {
    href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })),
    download: filename,
  });
  a.click();
  URL.revokeObjectURL(a.href);
}

// rule: { id, sheet, size: [W, H], portrait: [x, y, w, h], key, build(), draw(d),
//   drawBackground?(d), afterWrite?(d), afterReset?(), fontText?(), fonts?, init?() }
function start(rule) {
  R = rule;
  [canvas.width, canvas.height] = R.size;

  $('#export').onclick = () => {
    const d = { rule: R.id, ...read() };
    download(d, `${d.name || 'character'}.json`);
  };
  $('#import').onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    let d;
    try { d = JSON.parse(await f.text()); } catch { return alert('시트 파일(JSON)이 아닙니다.'); }
    // rule 필드가 없는 파일은 룰 구분 이전에 저장된 인세인 시트
    const other = RULES.find(([id]) => id === (d.rule || 'insane'));
    if (other && other[0] !== R.id && !confirm(`${other[1]} 시트입니다. 그래도 불러올까요?`)) return;
    write(d);
  };
  $('#reset').onclick = () => {
    if (!confirm('모든 입력을 지울까요?')) return;
    form.reset();
    R.afterReset?.();
    setPortrait('');
  };
  $('#print').onclick = () => window.print();

  R.init?.();
  R.build();
  form.oninput = update;
  bg.onload = portrait.onload = draw;
  bg.src = R.sheet;
  const saved = localStorage.getItem(R.key);
  if (saved) write(JSON.parse(saved));
  else { R.afterReset?.(); draw(); }
}
