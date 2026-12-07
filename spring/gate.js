// 조어게인 대문 · 봄판 「달의 봄」
// 틀과 기능은 겨울판 「달의 겨울」과 같다(데이터 구조와 상태 판단은 지금 대문의 것을 그대로 옮긴 것이다).
// 봄판에서 바뀐 것은 철에 따른 그림과 색이다: 내리는 눈 → 흩날리는 꽃잎, 쌓인 눈 → 얹힌 벚꽃, 눈 언덕 → 풀밭, 조랭이들의 겨울 놀이 → 봄 놀이.
(() => {
'use strict';

// ---------- 주소 (지금 대문과 같다) ----------
const CAFE = 'https://cafe.naver.com/johagu';
const CAFE_ID = 31662361;
const CHZZK = 'c9e23f9b2d858601ac5f20f46634cce2';
const YT_CH = 'https://www.youtube.com/@Johagu';
const SCHED_BOARD = `https://cafe.naver.com/f-e/cafes/${CAFE_ID}/menus/16`;
const FANART_BOARD = `https://cafe.naver.com/f-e/cafes/${CAFE_ID}/menus/10`;
const LINKS = [
  ['https://chzzk.naver.com/' + CHZZK, '치지직', '_blank', 'chzzk'],
  [YT_CH, '유튜브', '_blank', 'yt'],
  ['https://x.com/johagu0506', '트위터', '_blank', 'x'],
  ['https://fancim.me/celeb/profile.aspx?cu_id=RDMdEDPlp1zcJjJ9w5rqgw==', '팬심', '_blank', 'fan'],
  [SCHED_BOARD, '일정표', '_top', 'cal'],
];

// ---------- 날짜에 맞춰 바뀌는 것(상태 칸 아래 꼬리표, 하구 인사말). 빼거나 더하려면 이 목록만 고친다 ----------
// from~to: 기간 / md: 해마다 돌아오는 날 / on: 한 번뿐인 날 / post: 카페 공지 제목에 이 말이 있으면 그 글로 이어 준다
// countdown: 하루 전날에는 D-1 대신 자정까지 남은 시간을 세고, 그 옆에 이 말을 적는다
// 굿즈 판매는 여기 적지 않는다: 하구의 굿즈 공지를 서버가 읽어 주면(g.goods) 꼬리표와 굿즈 쪽이 저절로 생기고, 판매가 끝나면 사라진다
const EVENTS = [
  { id: 'bday', name: '조하구의 날', md: '05-06', post: /생일|조하구의 날/, hello: '오늘은 조하구의 날이에용!', countdown: '조하구의 날까지' },   // 생일. 어린이날 다음 날이라 "여린이 날 = 조하구의 날"
];

// ---------- 하구 그림. 상태마다 다른 표정을 넣는 자리다. 지금은 그림이 한 장뿐이라 모두 같다 ----------
const FACES = { live: 'assets/haku.png', soon: 'assets/haku.png', before: 'assets/haku.png', rest: 'assets/haku.png', justoff: 'assets/haku.png' };

// ---------- 하구 말풍선 (말투는 여기 한 군데에서만 쓴다) ----------
const HELLO = { morning: '좋은 아침이에용, 쭈랭이!', day: '어서 와용, 쭈랭이!', evening: '좋은 저녁이에용, 쭈랭이!', night: '밤이 깊었어용, 쭈랭이!' };
const DOWF = { 월: '월요일', 화: '화요일', 수: '수요일', 목: '목요일', 금: '금요일', 토: '토요일', 일: '일요일' };
const SAY = {
  live: () => '지금 방송 중이에용! 얼른 와용~',
  justoff: () => '어라, 방금 꺼졌어용. 잠깐만용!',
  today: (n) => (n.src?.kind === 'soon' ? '곧 킬게용~!' : `오늘 ${n.timeText.replace(/\s*\(오늘 공지\)/, '')}에 킬게용~`),
  soon: () => '곧 켜유~!',
  late: () => '조금만 기다려 주세용!',
  shaky: () => '오늘 방송은 공지를 봐 주세용!',
  off: (n) => `오늘은 휴방이에용. ${DOWF[n.dow]}에 만나용`,
  done: (n) => `오늘 방송 끝! ${DOWF[n.dow]}에 또 만나용`,
  rest: (n) => `${DOWF[n.dow]}에 만나용~`,
  none: (n, g, S) => (g?.empty ? '앗, 소식을 못 받아 왔어용' : S?.tcOff ? '오늘은 쉬어 가용. 다음 일정은 곧 올릴게용' : '다음 일정은 곧 올릴게용'),
};

// ---------- 작은 도구 (지금 대문과 같다) ----------
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KST = 9 * 3600e3;
const kDate = (ms) => new Date(ms + KST).toISOString().slice(0, 10);
const kp = (ms) => { const d = new Date(ms + KST); return { mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), w: '일월화수목금토'[d.getUTCDay()] }; };
const hm = (ms) => { const p = kp(ms); return `${p.h === 0 ? '밤' : p.h < 12 ? '오전' : '오후'} ${p.h % 12 || 12}:${String(p.mi).padStart(2, '0')}`; };
const md = (ms) => { const p = kp(ms); return `${p.mo}.${p.d}(${p.w})`; };   // 날짜는 어디서나 12.6(일) 한 가지로 적는다
const dur = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}시간 ${m}분` : `${m}분`; };
const ago = (ms, now) => { const m = Math.round((now - ms) / 6e4); if (m < 60) return `${Math.max(m, 1)}분 전`; const h = Math.round(m / 60); if (h < 24) return `${h}시간 전`; return `${Math.round(h / 24)}일 전`; };
const art = (id) => `${CAFE}/${id}`;

function parseHour(str) {
  const m = String(str || '').match(/(오전|오후|저녁|낮|밤|새벽)?\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분|\s*(반))?/);
  if (!m) return null;
  let h = +m[2]; const ap = m[1];
  if ((ap === '오후' || ap === '저녁' || ap === '밤') && h < 12) h += 12;
  else if (ap === '밤' && h === 12) h = 24; // 밤 12시 = 그날 밤 자정
  else if (ap === '새벽' && h < 7) h += 24; // 새벽 2시 = 그날 밤 넘어서
  else if (ap === '낮' && h <= 6) h += 12;
  else if (!ap && h >= 1 && h <= 11) h += 12;
  return { h, m: m[3] ? +m[3] : m[4] ? 30 : 0 };
}

// ---------- 상태 판단 (지금 대문과 같다) ----------
// 방송이 끊겼다 다시 켜진 경우: 30분 안에 끝난 다시보기가 바로 앞에 있으면 같은 방송으로 보고 처음 켠 시각을 씀
const liveStart = (g) => {
  let st = g.live?.openedAt; if (!st) return null;
  for (const v of g.vods || []) { const end = v.publishedAt, beg = end - v.duration * 1000; if (end <= st && st - end < 30 * 6e4) st = beg; }
  return st;
};
// 꺼진 지 15분 안: 끊긴 건지 끝난 건지 아직 모름
const justOff = (g, now) => !g.live?.on && g.live?.closedAt && now - g.live.closedAt < 15 * 6e4;
// 오늘 시작한 방송이 이미 끝났는지 (자정 넘겨 끝난 어제 방송은 해당 없음)
const doneToday = (g, now) => { const L = g.live || {}; const today = kDate(now); return !L.on && ((L.openedAt && L.closedAt && kDate(L.openedAt) === today) || !!(g.streamLog || {})[today]); };
function nextStream(g, now) {
  const today = kDate(now); const done = doneToday(g, now);
  // 오늘 하구가 공지사항·일기장에 쓴 방송 시간(서버가 읽어 준다). 그 값이 없는 옛 데이터에서는 예전처럼 공지 제목에서 찾는다
  const tc = g.todayCall && kDate(g.todayCall.postedAt) === today ? g.todayCall : null;
  const tn = !g.todayCall ? (g.notices || []).find((n) => kDate(n.at) === today && /\d\s*시/.test(n.title)) : null;
  const days = [];
  for (const s of [g.schedule?.current, g.schedule?.upcoming].filter(Boolean)) for (const d of s.days) days.push({ d, s });
  // 일정표로는 휴방이거나 없는 날인데 오늘 시간을 올렸으면(게릴라) 오늘 칸을 만들어 넣는다
  if (tc && (tc.kind === 'time' || tc.kind === 'soon') && !days.some((x) => x.d.date === today && !x.d.off)) days.unshift({ d: { date: today, dow: dowOf(today), title: '방송', off: false, tags: [] }, s: {} });
  for (const { d, s } of days) {
    if (d.date === today && done) continue;
    const sched = () => { const t = parseHour(d.time) || parseHour(s.defaultTime) || { h: 17, m: 0 }; return Date.parse(`${d.date}T00:00:00+09:00`) + (t.h * 60 + t.m) * 6e4; };
    if (d.date === today && tc) {
      if (tc.kind === 'off' || d.off) continue;
      if (tc.kind === 'shaky') return { ...d, at: tc.prevAt || sched(), shaky: true, timeText: '시간 미정', src: tc };
      if (tc.at > now - 3 * 3600e3) return { ...d, at: tc.at, timeText: tc.kind === 'soon' ? '곧 켜요' : hm(tc.at), src: tc };
      continue;
    }
    if (d.off) continue;
    const useNotice = d.date === today && tn; const nt = useNotice && parseHour(tn.title);
    const at = nt ? Date.parse(`${d.date}T00:00:00+09:00`) + (nt.h * 60 + nt.m) * 6e4 : sched();
    if (at > now - 3 * 3600e3) return { ...d, at, timeText: useNotice ? `${hm(at)} (오늘 공지)` : d.time || s.defaultTime || '오후 5시 언저리' };
  }
  return null;
}
const BIG = { today: '오늘 방송 있어요', soon: '곧 켜져요', late: '방송이 조금 늦어지고 있어요', shaky: '오늘 방송 시간이 바뀔 수 있어요', off: '오늘은 휴방이에요', done: '오늘 방송은 끝났어요', rest: '지금은 쉬는 중' };
// 위 판단을 한 번에 모은 것. key는 열 가지 상황, scene은 그림이 달라지는 다섯 가지
// late: 켠다던 시각에서 45분이 지났다 / shaky: 하구가 사정이 생겼다고 올려서 시간을 알 수 없다 / tcOff: 하구가 오늘 쉰다고 올렸다
function situation(g, now) {
  const today = kDate(now);
  if (g.live?.on) return { key: 'live', scene: 'live' };
  if (justOff(g, now)) return { key: 'justoff', scene: 'justoff' };
  const n = nextStream(g, now);
  const tcOff = g.todayCall?.kind === 'off' && kDate(g.todayCall.postedAt) === today;
  if (!n) return { key: 'none', scene: 'rest', n: null, tcOff };
  const todayDay = (g.schedule?.current?.days || []).find((d) => d.date === today);
  const isToday = n.date === today; const diff = Math.round((n.at - now) / 6e4);
  const dd = Math.round((Date.parse(n.date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5);
  // "곧 킬게용"이라고만 올린 날은 몇 분 뒤인지 알 수 없으니(서버는 10분 뒤로 어림한다) 숫자를 세지 않고 바로 '곧'으로 보여 준다
  const key = isToday ? (n.shaky ? 'shaky' : diff <= -45 ? 'late' : diff <= 0 || (n.src?.kind === 'soon' && diff <= 10) ? 'soon' : 'today')
    : todayDay?.off || tcOff ? 'off' : doneToday(g, now) ? 'done' : 'rest';
  // 늦어지는 중(late)에는 ON AIR 불을 켜 두지 않는다: 켜진 것처럼 보이면 안 되므로 방송 전과 같은 그림이다
  return { key, scene: key === 'soon' ? 'soon' : key === 'today' || key === 'shaky' || key === 'late' ? 'before' : 'rest', n, isToday, diff, dd, tcOff };
}

// ---------- 그리는 데 쓰는 것 ----------
const pad2 = (n) => String(n).padStart(2, '0');
const pd = (d) => { const [, m, dd] = d.split('-'); return `${+m}.${+dd}`; };
const dowOf = (d) => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()];
const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const at = (date, h, m = 0) => Date.parse(`${date}T${pad2(h)}:${pad2(m)}:00+09:00`);
const num = (n) => Number(n || 0).toLocaleString('ko-KR');
const set = (el, html) => { if (el.__h === html) return false; el.__h = html; el.innerHTML = html; return true; };
const chz = (g) => g?.config?.chzzkId || CHZZK;
const QS = new URLSearchParams(location.search);
const HAS_API = location.protocol !== 'file:';
const img = (u, alt = '', more = '') => `<img src="${esc(u)}" alt="${esc(alt)}" referrerpolicy="no-referrer" loading="lazy" decoding="async"${more}>`;

const I = {
  chzzk: '<svg viewBox="0 0 24 24"><path d="M5 4h14v4.200L11.200 16H19v4H5v-4.200L12.800 8H5z"/></svg>',
  yt: '<svg viewBox="0 0 24 24"><path d="M8.500 6.200v11.600a.9.9 0 0 0 1.400.8l9.300-5.800a.9.9 0 0 0 0-1.600L9.900 5.400a.9.9 0 0 0-1.400.8z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M4.500 4h4l3.700 5.300L16.700 4h2.600l-5.900 6.900 6.300 9.100h-4l-4-5.800-4.900 5.800H4.200l6.300-7.400z"/></svg>',
  fan: '<svg viewBox="0 0 24 24"><path d="M7 4h11v3.700h-6.800v3.200H17v3.500h-5.800V20H7z"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><path d="M7 3h2.200v2h5.600V3H17v2h1.500A1.500 1.500 0 0 1 20 6.500v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-12A1.500 1.500 0 0 1 5.500 5H7zM6.200 10v7.800h11.600V10zm2 2h2.200v2.200H8.200zm3.700 0h2.200v2.200h-2.200z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.9l11-6.800a1 1 0 0 0 0-1.800l-11-6.800a1 1 0 0 0-1.500.9z"/></svg>',
  go: '<svg viewBox="0 0 12 12"><path d="M4 1.500 8.500 6 4 10.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: 'M0-10C1-3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10z',
};

function rng(seed) { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }

// 칸 윗변에 얹는 벚꽃 (겨울판의 쌓인 눈 자리)
// 벚꽃 한 송이는 끝이 살짝 갈라진 꽃잎 다섯 장이다. PT는 꽃잎 한 장: 밑동이 원점이고 길이는 12.2
const PT = 'M0 0C-5.2-3-6.2-9-3-12.2L0-10.2 3-12.2C6.2-9 5.2-3 0 0z';
function blossom(x, y, R, rot, deep) {
  let p = '', st = '';
  for (let i = 0; i < 5; i++) { const a = (rot + i * 72).toFixed(0); p += `<path d="${PT}" transform="rotate(${a})"/>`; st += `<path class="st" d="M0-1.5V-4.8" transform="rotate(${a})"/>`; }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(R / 12.2).toFixed(3)})"><g class="pt${deep ? ' b' : ''}">${p}</g>${st}<circle r="1.9" class="ct"/></g>`;
}
const leaf = (x, y, len, rot) => { const a = (len * 0.3).toFixed(1), b = (len * 0.7).toFixed(1), h = (len * 0.34).toFixed(1); return `<path class="lf" d="M0 0C${a}-${h} ${b}-${h} ${len.toFixed(1)} 0C${b} ${h} ${a} ${h} 0 0z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"/>`; };
const loose = (x, y, R, rot) => `<path class="lp" d="${PT}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${(R / 12.2).toFixed(3)})"/>`;
// 너비 w 가운데 at(0~1)에 적은 자리마다 꽃 한 무더기를 놓는다. rich가 클수록 풍성하다(1: 한 송이, 2: 두 송이와 잎, 3: 세 송이와 잎 둘).
// 무더기는 칸의 안쪽으로 뻗는다. petals는 윗변에 내려앉은 꽃잎의 수. 자리와 모양은 seed로 정해져서 다시 그려도 같다
function bloomcap(w, seed, { at = [0.2], rich = 1, big = 7, petals = 0, left = 0 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < petals; i++) s += loose(w * (0.1 + 0.8 * (i + r()) / petals), -0.5 - r() * 1.5, 5.5 + r() * 2.5, (r() < 0.5 ? -1 : 1) * (55 + r() * 70));
  for (const t of at) {
    const x = w * t, R = big * (0.92 + r() * 0.16), d = t <= 0.5 ? 1 : -1; const turn = (deg) => (d > 0 ? deg : 180 - deg);
    if (rich >= 2) s += leaf(x - d * R * 0.3, -R * 0.2, R * 1.5, turn(196 + r() * 16));
    if (rich >= 3) s += leaf(x + d * R * 1.7, -R * 0.15, R * 1.5, turn(-14 - r() * 16));
    if (rich === 1) s += leaf(x + d * R * 0.5, -R * 0.2, R * 1.35, turn(-18 - r() * 14));
    if (rich >= 3) s += blossom(x + d * R * 2.45, -R * 0.12, R * 0.62, r() * 72, false);
    if (rich >= 2) s += blossom(x + d * R * 1.35, -R * 0.5, R * 0.8, r() * 72, true);
    s += blossom(x, -R * 0.28, R, r() * 72, false);
  }
  const up = Math.ceil(big * 2 + 6), h = up + 12;
  return `<svg class="cap" style="left:${left}px;top:${-up}px;width:${w}px;height:${h}px" viewBox="0 ${-up} ${w} ${h}" aria-hidden="true">${s}</svg>`;
}
// 하늘 위쪽에서 드리운 벚꽃 가지 (머리줄의 이름과 바로가기 단추 사이). 꽃은 위와 같은 모양이다
function bough() {
  const d = 'M8-8C24 14 52 22 84 26S132 38 150 56M50 20C54 34 64 44 76 50M100 29C112 20 124 16 138 15';
  let s = `<path class="bo" d="${d}"/><path class="bw" d="${d}"/>`;
  s += leaf(62, 23, 13, -52) + leaf(112, 31, 12, 62) + leaf(142, 48, 12, -22) + leaf(30, 13, 11, 76);
  for (const [x, y] of [[61, 38], [131, 45], [114, 19], [42, 16]]) s += `<circle class="bud" cx="${x}" cy="${y}" r="3.2"/>`;
  for (const [x, y, R, rot, deep] of [[26, 8, 6.5, 10, 0], [84, 26, 7, 40, 1], [120, 37, 6, 22, 1], [138, 15, 7.5, 0, 0], [76, 50, 8, 30, 0], [150, 56, 8.5, 12, 0]]) s += blossom(x, y, R, rot, !!deep);
  return s;
}
function cap(el, seed, o = {}) {
  if (!el) return;
  const inset = o.inset ?? 12; const w = Math.round(el.offsetWidth - inset * 2);
  if (w < 16 || el.__capw === w) return;
  el.__capw = w; el.querySelector(':scope > .cap')?.remove();
  el.insertAdjacentHTML('beforeend', bloomcap(w, seed, { ...o, left: inset - (o.border ?? 1.5) }));
}

// 조랭이: 귀에 리본을 단 하늘색 토끼. 한쪽에만 있는 눈썹이 특징이다.
// 그림은 하구가 직접 그린 조랭이로 그 그림체를 학습시킨 뒤, 그 그림체로 새로 뽑은 것이다. 하구의 그림을 오려 붙인 것이 아니다(LICENSES.md).
// [그림 파일, 가로를 1로 볼 때의 세로]
const JR = {
  crown: ['jr-crown', 1.44],          // 화관을 쓰고 손을 흔든다
  glow: ['jr-glow', 1.096],           // 응원봉을 양손에 들고 웃는다
  nap: ['jr-nap', 0.5567],            // 엎드려 잔다
  pinwheel: ['jr-pinwheel', 1.0367],  // 바람개비를 들고 달린다
  water: ['jr-water', 0.9967],        // 머리에 새싹이 났다. 물뿌리개로 물을 준다
  tulip: ['jr-tulip', 1.52],          // 튤립 한 송이를 안았다
  butterfly: ['jr-butterfly', 1.424], // 앉아 있는데 머리에 나비가 앉았다
  glow2: ['jr-glow2', 1.248],         // 응원봉을 들고 한 발을 들었다
  bouquet: ['jr-bouquet', 0.9679],    // 양손에 꽃을 한 송이씩 들고 만세
  cheer: ['jr-cheer', 1.312],         // 두 팔을 번쩍 들고 웃는다
  petals: ['jr-petals', 0.93],        // 꽃잎이 날리는 가운데 두 팔을 벌렸다
  grassnap: ['jr-grassnap', 0.99],    // 머리에 꽃을 얹고 풀밭에 누워 잔다
  dango: ['jr-dango', 1.156],         // 앉아서 삼색 경단을 먹는다
  doze: ['jr-doze', 1.156],           // 앉아서 존다
};
// o.w 너비, o.x·o.y 놓을 자리, o.show 보이는 높이(그 아래는 잘린다: 무엇인가의 뒤에서 내다보는 조랭이), o.flip 좌우 뒤집기, o.hop 뛰는 높이, o.cls 덧붙일 이름.
// 너비를 주지 않으면 담긴 칸의 너비를 따른다
function joraeng(kind, o = {}) {
  const [file, r] = JR[kind], st = [];
  if (o.w) st.push(`width:${o.w}px`, `height:${o.show ?? +(o.w * r).toFixed(1)}px`, `--hop:${(o.hop ?? Math.max(3, o.w * 0.07)).toFixed(1)}px`);
  if (o.x != null) st.push(`left:${o.x}px`, `top:${o.y}px`);
  return `<span class="jri${o.show ? ' peek' : ''}${o.flip ? ' flip' : ''}${o.cls ? ' ' + o.cls : ''}"${st.length ? ` style="${st.join(';')}"` : ''} aria-hidden="true"><span class="jrb"><img src="assets/${file}.webp" alt="" draggable="false"></span></span>`;
}
// 카드 오른쪽 위의 조랭이. 평소(화관)와 방송 중(응원봉)에는 카드 뒤에서 내다보고, 쉬는 날에는 카드 위에 엎드려 잔다.
// 위로는 바로가기 단추의 그림자(64px까지)에 닿지 않고, 오른쪽으로는 카드의 둥근 모서리(786px부터)에 걸리지 않는 자리
const MASCOT = {
  normal: ['crown', { x: 692, y: 65, w: 90, show: 66, hop: 3 }],
  happy: ['glow', { x: 686, y: 65, w: 98, show: 67, hop: 3 }],
  sleep: ['nap', { x: 678, y: 73, w: 108 }],
};
// 풀밭의 조랭이들: [그림, 왼쪽, 위, 너비, 보이는 높이, 뒤집기]. 뛰어도 위의 꼬리표(508px까지)에 닿지 않는 높이다.
// 보이는 높이를 적은 것은 앞 언덕 뒤(깃발 옆)에 있고, 나머지는 맨 앞 풀밭에 있다.
// 평소에는 저마다 봄 놀이를 하고, 방송 중에는 다 같이 응원하고, 쉬는 날에는 낮잠을 자거나 경단을 먹는다
const HILL = {
  day: [['butterfly', 486, 505, 54, 77], ['pinwheel', 548, 514, 84], ['tulip', 642, 531, 46], ['water', 694, 513, 88]],
  live: [['glow2', 546, 524, 62], ['bouquet', 612, 525, 78], ['cheer', 694, 528, 56], ['petals', 750, 530, 76]],
  rest: [['grassnap', 562, 519, 84], ['dango', 662, 529, 62], ['doze', 740, 531, 60]],
};
// 풀밭에 놓는 소품. 평소: 물뿌리개 앞에서 자라는 새싹 세 포기 (물 주는 조랭이의 머리에 난 새싹과 같은 모양)
const sprout = (x, k) => `<g transform="translate(${x} 21) scale(${k})"><path class="so" d="M0 0V-8M0-8C-7-8-10-13-9-17-4-17 0-14 0-8zM0-8C1-13 5-16 10-15 10-11 6-8 0-8z"/><path class="ss" d="M0 0V-8"/><path class="sl" d="M0-8C-7-8-10-13-9-17-4-17 0-14 0-8zM0-8C1-13 5-16 10-15 10-11 6-8 0-8z"/></g>`;
const PROPS = {
  day: `<svg class="prop" style="left:784px;top:578px;width:44px;height:24px" viewBox="0 0 44 24" aria-hidden="true">${sprout(9, 0.95)}${sprout(22, 1.15)}${sprout(35, 0.85)}</svg>`,
  live: '', rest: '',
};

// ---------- 무대: 한 번만 만드는 것 ----------
const gate = $('gate');
function stage() {
  $('links').innerHTML = LINKS.map(([href, label, target, icon]) => `<a href="${href}" target="${target}" rel="noopener" title="${label}"><i>${I[icon]}</i>${label}</a>`).join('');
  $('yt-ch').href = YT_CH;
  // 별: 작은 점과 네 갈래 반짝임(하구 머리 장식의 별 모양)
  const r = rng(506); let s = '';
  for (let i = 0; i < 30; i++) { const z = 1.5 + r() * 2; s += `<i style="left:${(r() * 834).toFixed(0)}px;top:${(r() * 430).toFixed(0)}px;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;opacity:${(0.5 + r() * 0.5).toFixed(2)}"></i>`; }
  for (const [x, y, k, w] of [[20, 100, 1.0, 0], [232, 30, 0.6, -2.8], [436, 80, 0.8, -0.6], [822, 110, 0.7, -3.3], [826, 318, 0.5, -1.4]]) s += `<svg style="left:${x}px;top:${y}px;width:1px;height:1px;animation-delay:${w}s" viewBox="0 0 1 1"><path transform="scale(${k})" d="${I.star}"/></svg>`;
  $('stars').innerHTML = s;
  // 꽃잎: 바람을 타고 왼쪽 위에서 오른쪽 아래로 내려온다
  let f = '';
  for (let i = 0; i < 34; i++) { const z = 10 + r() * 9, d = 9 + r() * 9; f += `<i style="left:${(r() * 112 - 24).toFixed(1)}%;--z:${z.toFixed(1)}px;--d:${d.toFixed(1)}s;--w:${(-r() * d).toFixed(1)}s;--x:${(60 + r() * 170).toFixed(0)}px;--sw:${(8 + r() * 20).toFixed(0)}px;--r:${(300 + r() * 620).toFixed(0)}deg;--o:${(0.85 + r() * 0.15).toFixed(2)}"></i>`; }
  $('fall').innerHTML = f;
  $('bough').innerHTML = bough();
  // 풀밭의 들꽃과 풀포기. 옆으로 고르게 퍼지도록 칸을 나눠 그 안에서만 자리를 흔든다.
  // 조랭이들이 서는 오른쪽(470px부터)에서는 발밑(602px)보다 아래에만 심는다: 발에 걸치면 뿌리처럼 보인다
  const fr = rng(2027); let m = '';
  const kinds = [['#fff', '#ffd45e'], ['#ffc6d9', '#ee6c9a'], ['#fff', '#ffd45e'], ['#ffeaa6', '#ffad42']];
  const spot = (i, n, lo, hi) => { const x = (i + 0.15 + fr() * 0.7) * 834 / n; return [x, x < 470 ? lo + fr() * (hi - lo) : hi - 6 + fr() * 6]; };
  for (let i = 0; i < 13; i++) { const [x, y] = spot(i, 13, 108, 136); m += `<path class="tuft" d="M-4 0q1-6-1-9M0 0v-11M4 0q-1-6 2-8" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(0.8 + fr() * 0.5).toFixed(2)})"/>`; }
  for (let i = 0; i < 19; i++) {
    const R = 3.8 + fr() * 2.4, [c, k] = kinds[i % kinds.length], [x, y] = spot(i, 19, 104, 133); let pt = '';
    for (let a = 0; a < 5; a++) pt += `<ellipse cy="${(-R * 0.62).toFixed(1)}" rx="${(R * 0.42).toFixed(1)}" ry="${(R * 0.62).toFixed(1)}" transform="rotate(${a * 72})"/>`;
    m += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(fr() * 72).toFixed(0)})"><g fill="${c}">${pt}</g><circle r="${(R * 0.3).toFixed(1)}" fill="${k}"/></g>`;
  }
  $('meadow').innerHTML = m;
  // 조랭이들
  $('mascot').innerHTML = Object.entries(MASCOT).map(([f, [k, o]]) => joraeng(k, { ...o, cls: `f f-${f}` })).join('') + '<span class="zz">z Z</span>';
  // 쪽 이름표
  $('tabs').innerHTML = PAGES.map((p, i) => `<button type="button" role="tab" data-i="${i}">${p.dataset.tab}</button>`).join('');
}
function caps() {
  // 바로가기 단추: 하나 건너 하나씩 왼쪽·오른쪽 어깨에 한 송이
  [...$('links').children].forEach((a, i) => cap(a, 11 + i * 7, { at: [i % 2 ? 0.86 : 0.12], big: 6.5, inset: 7 }));
  cap($('card'), 77, { at: [0.5], rich: 3, big: 10.5, petals: 0, inset: 20, border: 2 });   // ON AIR 표지와 조랭이 사이
  cap($('onair'), 5, { at: [0.95], big: 6.5, inset: 10, border: 2 });
  [...$('tabs').children].forEach((b, i) => cap(b, 31 + i * 5, { at: [i % 2 ? 0.82 : 0.18], rich: i % 3 === 0 ? 2 : 1, big: 6.5, inset: 14 }));
  cap($('pcap'), 123, { at: [0.01, 0.99], rich: 3, big: 10, petals: 7, inset: 30, border: 0 });   // 큰 칸은 양쪽 모서리에 한 무더기씩, 윗변에는 내려앉은 꽃잎
}

// ---------- 방송 상태 칸 ----------
function lastRow(g, now) {
  const L = g.live || {}; const v = (g.vods || [])[0];
  const fresh = !L.on && L.openedAt && L.closedAt && (!v || L.closedAt > v.publishedAt); // 다시보기가 아직 안 올라온 방금 끝난 방송
  if (fresh) return { title: L.title, when: `${md(L.openedAt)} · ${dur((L.closedAt - L.openedAt) / 1000)}`, len: dur((L.closedAt - L.openedAt) / 1000), href: null, thumb: null };
  if (v) return { title: v.title, when: `${md(v.publishedAt - v.duration * 1000)} · ${dur(v.duration)}`, len: dur(v.duration), href: `https://chzzk.naver.com/video/${v.no}`, thumb: v.thumb };
  return null;
}
function renderStatus(g, now, S) {
  const L = g.live || {}; const liveUrl = 'https://chzzk.naver.com/live/' + chz(g);
  $('onair').href = liveUrl;
  $('onair-t').textContent = S.scene === 'live' || S.scene === 'soon' ? 'ON AIR' : 'OFF AIR';
  $('onair').setAttribute('aria-label', S.scene === 'live' ? '방송 중. 치지직 방송 보러 가기' : '치지직 방송 보러 가기');
  const card = $('card'), box = $('status');
  card.classList.toggle('live', S.key === 'live');
  if (S.key === 'live') {
    // 방송 중: 화면 미리보기가 깜빡이지 않게 틀은 한 번만 만들고 글자만 바꾼다
    if (box.__mode !== 'live') {
      box.__mode = 'live'; box.__h = null;
      box.innerHTML = `<div class="st-k"><b id="lv-len"></b></div>
        <a class="pv" id="pv" target="_blank" rel="noopener"><img id="pv-img" alt="지금 방송 화면" referrerpolicy="no-referrer" hidden><div class="wait" id="pv-wait"><div class="eq"><i></i><i></i><i></i><i></i><i></i></div><span id="pv-msg">방송 화면을 가져오는 중</span></div><span class="tag" id="pv-tag" hidden></span><span class="go">보러 가기 ${I.go}</span></a>
        <a class="st-t" id="lv-title" target="_blank" rel="noopener"></a>`;
    }
    const st = liveStart(g);
    $('pv').href = $('lv-title').href = liveUrl;
    $('lv-len').textContent = st ? `${dur((now - st) / 1000)}째` : '방송 중';
    $('lv-title').textContent = L.title || '방송 중'; $('lv-title').title = L.title || '';
    return;
  }
  box.__mode = 'idle';
  const last = lastRow(g, now);
  const lastHtml = !last ? '' : last.href
    ? `<a class="last" href="${last.href}" target="_blank" rel="noopener" title="${esc(last.title)}"><div class="th">${last.thumb ? img(last.thumb) : ''}<i>${I.play}</i></div><div class="tx"><b>지난 방송 · 다시보기</b><p>${esc(last.title)}</p><span>${last.when}</span></div></a>`
    : `<div class="last" title="${esc(last.title)}"><div class="th blank"><div class="nap">${joraeng('nap')}</div></div><div class="tx"><b>지난 방송</b><p>${esc(last.title)}</p><span>${last.when}</span></div></div>`;
  let h;
  if (S.key === 'justoff') {
    h = `<div class="st-k">방금 방송이 꺼졌어요</div>
      <div class="st-big text">잠깐 끊긴 걸까요,<br>끝난 걸까요?</div>
      <div class="st-when">${hm(L.closedAt)}에 꺼짐 · 곧 다시 켜질 수도 있어요</div>
      <a class="st-t" href="${liveUrl}" target="_blank" rel="noopener">${esc(L.title)}</a>
      <div class="st-grow"></div><div><a class="btn" href="${liveUrl}" target="_blank" rel="noopener">치지직 보러가기 ${I.go}</a></div>`;
  } else if (S.key === 'none') {
    h = g.empty
      ? `<div class="st-k">앗, 잠깐만요</div>
      <div class="st-big text">소식을 받아 오지<br>못했어요</div>
      <div class="st-m">잠시 뒤에 다시 받아 올게요</div>
      <div class="st-grow"></div><div class="st-btns"><a class="btn" href="${liveUrl}" target="_blank" rel="noopener">치지직 가기 ${I.go}</a><a class="btn soft" href="${CAFE}" target="_top">카페 가기</a></div>`
      : `<div class="st-k">${S.tcOff ? '오늘은 휴방이에요' : '지금은 쉬는 중'}</div>
      <div class="st-big text">다음 일정은<br>아직 안 나왔어요</div>
      <div class="st-m">새 일정표가 올라오면 여기에 바로 나와요</div>
      <div class="st-btns"><a class="btn soft" href="${SCHED_BOARD}" target="_top">일정표 게시판 가기 ${I.go}</a></div>
      <div class="st-grow"></div>${lastHtml}`;
  } else {
    const n = S.n; const tags = n.tags.filter((t) => !n.title.includes(t)).map((t) => `<span class="chip">${esc(t)}</span>`).join('');   // 제목에 이미 있는 말은 꼬리표로 또 달지 않는다
    // 시간을 하구가 올린 글에서 읽었으면 그 글로 가는 단추를 붙인다
    const where = n.src ? (n.src.board === '일기장' ? '일기장' : '공지') : '';
    let big, when;
    if (S.key === 'shaky') {
      big = '<div class="st-big mid">시간 미정</div>';
      when = `<a class="st-call" href="${art(n.src.id)}" target="_top" title="${esc(n.src.title)}"><b>하구 ${where}</b><span>${esc(n.src.title)}</span><i>${hm(n.src.postedAt)}</i>${I.go}</a>`;
    } else if (S.isToday) {
      big = S.key === 'late' ? '<div class="st-big mid">기다리는 중</div>'
        : S.key === 'soon' ? '<div class="st-big mid">곧 시작!</div>'
        : S.diff < 60 ? `<div class="st-big">${S.diff}분<small>뒤</small></div>`
        : `<div class="st-big">${Math.floor(S.diff / 60)}시간${S.diff % 60 ? ` ${S.diff % 60}분` : ''}<small>뒤</small></div>`;
      when = `오늘 · ${esc(n.timeText)}${n.src ? `<a class="st-src" href="${art(n.src.id)}" target="_top" title="${esc(n.src.title)}">하구 ${where} ${I.go}</a>` : ''}`;
    } else {
      big = S.dd > 0 ? `<div class="st-big">${S.dd === 1 ? '내일' : S.dd === 2 ? '모레' : `${S.dd}일 뒤`}<small>${kp(n.at).mo}.${kp(n.at).d} ${DOWF[n.dow]}</small></div>` : '<div class="st-big mid">곧 시작!</div>';
      when = esc(n.timeText);
    }
    h = `<div class="st-k">${BIG[S.key]}${S.isToday ? '' : ', 다음 방송은'}</div>${big}
      ${S.key === 'shaky' ? when : `<div class="st-when">${when}</div>`}
      <div class="st-t${S.key === 'shaky' ? ' two' : ''}" title="${esc(n.title)}">${esc(n.title)}</div><div class="st-tags">${tags}</div>
      <div class="st-grow"></div>${lastHtml}`;
  }
  set(box, h);
}

// ---------- 방송 화면 미리보기 ----------
// 그림은 <img>로만 쓴다. 치지직은 약 10초마다 새 그림을 만든다. 다 받은 뒤에 바꿔 끼워야 깜빡이지 않는다.
const PV = { tpl: null, demo: false, shown: null, fails: 0, timer: 0, seq: 0, inView: true };
function pvWait(msg) { const w = $('pv-wait'); if (!w) return; w.hidden = !msg; if (msg) { $('pv-msg').textContent = msg; $('pv-img').hidden = true; } }
function pvTick() {
  const im = $('pv-img'); if (!im) return;
  if (!PV.tpl) { PV.shown = null; return pvWait('지금 방송 중이에요'); }        // 연령 제한 방송 등: 그림 주소가 비어 있다
  if (document.hidden || !PV.inView) return;                                   // 안 보일 때는 받지 않는다
  const u = PV.tpl.includes('{type}') ? PV.tpl.replace('{type}', '480') + (PV.tpl.includes('?') ? '&' : '?') + 't=' + Math.floor(Date.now() / 1e4) : PV.tpl;
  if (u === PV.shown) return;
  const probe = new Image(); probe.referrerPolicy = 'no-referrer'; const seq = ++PV.seq;
  probe.onload = () => { if (seq !== PV.seq) return; PV.fails = 0; PV.shown = u; const el = $('pv-img'); if (!el) return; el.src = u; el.hidden = false; pvWait(''); };
  probe.onerror = () => { if (seq !== PV.seq) return; if (++PV.fails >= 3) { PV.shown = null; pvWait('방송 화면을 불러오지 못했어요'); } };
  probe.src = u;
}
function pvSync(g, S) {
  if (S.key !== 'live') { clearInterval(PV.timer); PV.timer = 0; PV.shown = null; PV.fails = 0; PV.seq++; return; }
  const tpl = g.live.image || (PV.demo ? (g.vods || [])[0]?.thumb : null) || null;
  if (tpl !== PV.tpl) { PV.tpl = tpl; PV.shown = null; PV.fails = 0; }
  const tag = $('pv-tag'); if (tag) { tag.hidden = !tpl; tag.textContent = g.live.image ? 'LIVE' : '예시 화면'; }
  if (PV.shown && $('pv-img') && $('pv-img').hidden) { $('pv-img').src = PV.shown; $('pv-img').hidden = false; pvWait(''); }
  if (!PV.timer) PV.timer = setInterval(pvTick, 10e3);
  pvTick();
}

// ---------- 말풍선, 조랭이, 날짜 띠 ----------
const daypart = (now) => { const h = kp(now).h; return h >= 5 && h < 11 ? 'morning' : h < 17 && h >= 11 ? 'day' : h >= 17 && h < 20 ? 'evening' : 'night'; };
let bubbleHold = 0, bubbleBase = '';
function bubble(html, hold = 0) {
  const b = $('bubble'); if (set(b, html)) { b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 260); }
  clearTimeout(bubbleHold); bubbleHold = hold ? setTimeout(() => { bubbleHold = 0; bubble(bubbleBase); }, hold) : 0;
}
function renderBubble(S, evs, sky, g) {
  const hello = (evs.find((e) => e.active && e.hello) || {}).hello || HELLO[sky];
  bubbleBase = `<small>${hello}</small><p>${esc(SAY[S.key](S.n, g, S))}</p>`;
  if (!bubbleHold) bubble(bubbleBase);
}
function eventList(now, g) {
  const today = kDate(now); const y = +today.slice(0, 4); const out = [];
  const gd = g?.goods;   // 굿즈 판매 기간: 누르면 굿즈 쪽으로 넘어간다
  for (const e of [...(gd?.start && gd?.end ? [{ id: 'goods', name: '굿즈 판매', short: '굿즈 판매', from: gd.start, to: gd.end, page: '굿즈' }] : []), ...EVENTS]) {
    let from, to;
    if (e.from) { from = e.from; to = e.to; }
    else if (e.md) { from = `${y}-${e.md}`; if (from < today) from = `${y + 1}-${e.md}`; to = from; }
    else from = to = e.on;
    if (to < today) continue;
    out.push({ ...e, from, to, active: from <= today, dday: Math.max(0, dayDiff(today, from)), left: dayDiff(today, to) });
  }
  return out.sort((a, b) => (a.active !== b.active ? (a.active ? -1 : 1) : a.from < b.from ? -1 : 1));
}
const eventPost = (e, g) => { if (!e.post) return null; const x = [...(g.notices || []), ...(g.noticeIndex || []), ...(g.hagu || [])].find((n) => e.post.test(n.title)); return x ? art(x.id) : null; };
let tickEve = 0;
function renderEvent(evs, g, now) {
  const el = $('event'); const e = evs.find((x) => x.active) || evs.find((x) => x.dday <= 21);
  clearInterval(tickEve); tickEve = 0;
  if (!e) { el.hidden = true; return; }
  let badge, text;
  if (e.active && e.from !== e.to) { badge = e.left ? `D-${e.left}` : '오늘까지'; text = `${esc(e.short || e.name)} 중 · ${pd(e.to)}까지`; }
  else if (e.active) { badge = '오늘'; text = esc(e.name); }
  else if (e.countdown && e.dday === 1) {                                          // 하루 전날: 자정까지 초를 센다
    const zero = at(e.from, 0); const off = now - Date.now();
    const left = () => { const s = Math.max(0, Math.floor((zero - (Date.now() + off)) / 1000)); return `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`; };
    badge = left(); text = esc(e.countdown);
    tickEve = setInterval(() => { const b = el.querySelector('b'); if (b) b.textContent = left(); }, 1000);
  } else { badge = `D-${e.dday}`; text = esc(e.name); }
  const href = e.page ? '#' + e.page : eventPost(e, g);
  el.hidden = false; el.dataset.page = e.page || '';
  if (href) { el.href = href; if (e.page) el.removeAttribute('target'); else el.target = '_top'; } else { el.removeAttribute('href'); el.removeAttribute('target'); }
  const html = `<b>${badge}</b><span>${text}</span>`;
  if (el.__t !== html) { el.__t = html; el.querySelector(':scope > .cap')?.remove(); el.__capw = 0; el.innerHTML = html; }
}

// ---------- 쪽 1: 오늘 ----------
function renderToday(g, now) {
  const p = kp(now); const today = kDate(now);
  $('today-date').textContent = `${p.mo}월 ${p.d}일 ${p.w}요일`;
  const tn = (g.notices || []).find((n) => kDate(n.at) === today);
  set($('tnote'), tn ? `<a class="tnote" href="${art(tn.id)}" target="_top" title="${esc(tn.title)}"><b>오늘의 공지</b><span>${esc(tn.title)}</span>${I.go.replace('<svg ', '<svg width="12" height="12" ')}</a>` : '');
  // 하구의 한마디: 일정표 글에 적힌 말
  const s = g.schedule?.current || g.schedule?.latest; const notes = (s?.notes || []).join(' ');
  $('memo').hidden = !!g.empty;
  set($('memo'), `<div class="av">${g.channel?.image ? img(g.channel.image, '조하구') : ''}</div><div><h3>하구의 한마디</h3><p>${notes ? esc(notes) : '일정표에 적힌 한마디가 여기에 나와요.'}</p></div>`);
  // 다가오는 방송: 방송 중(또는 방금 꺼짐)이면 그 방송을 시작한 날 기준. 자정을 넘겨도 다음 날 방송이 목록에서 안 빠지게 (지금 대문과 같다)
  const L = g.live || {};
  const base = L.on ? kDate(liveStart(g) || now) : justOff(g, now) && L.openedAt ? kDate(L.openedAt) : today;
  const list = [];
  for (const sc of [g.schedule?.current, g.schedule?.upcoming].filter(Boolean)) for (const d of sc.days) if (d.date > base && !d.off) list.push({ ...d, time: d.time || sc.defaultTime || '오후 5시 언저리' });
  const far = (d) => { const n = dayDiff(today, d.date); return n <= 0 ? '오늘' : n === 1 ? '내일' : n === 2 ? '모레' : `${n}일 뒤`; };
  const show = list.slice(0, 3);
  const solo = !show.length; $('tmid').classList.toggle('solo', solo);   // 남은 방송이 없으면 한 줄로 줄이고 지난 방송을 더 크게 보여 준다
  set($('upnext'), `<h3>다가오는 방송</h3>` + (solo
    ? `<p class="none">${g.empty ? '일정표를 받아 오지 못했어요.' : '이번 일정표의 방송은 여기까지예요. 새 일정표가 올라오면 바로 보여 드릴게요.'}</p><a class="btn soft" href="${SCHED_BOARD}" target="_top">일정표 게시판 ${I.go}</a>`
    : `<ul data-n="${show.length}">${show.map((d) => `<li title="${esc(d.title)}"><div class="dtile"><b>${d.dow}</b><span>${pd(d.date)}</span></div><div><span class="wn">${far(d)} · ${esc(d.time)}</span><p>${esc(d.title)}</p><div class="tg">${d.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div></div></li>`).join('')}</ul>`));
  // 지난 방송: 크게 한 장
  const last = lastRow(g, now); let lv;
  if (!last) lv = `<div class="box lastv"><h3>지난 방송</h3><div class="empty"><div><div class="nap">${joraeng('nap')}</div><p>${g.empty ? '지금은 소식을 받아 오지 못했어요.<br>잠시 뒤에 다시 받아 올게요.' : '다시보기가 올라오면 여기에 보여요.'}</p></div></div></div>`;
  else {
    const tag = last.href ? 'a' : 'div'; const nap = `<div class="nap">${joraeng('nap')}</div>`;
    lv = `<${tag} class="box lastv wide"${last.href ? ` href="${last.href}" target="_blank" rel="noopener"` : ''} title="${esc(last.title)}"><div class="th${last.thumb ? '' : ' blank'}">${last.thumb ? img(last.thumb.split('?')[0], '', ` data-alt="${esc(last.thumb)}"`) : nap}${last.href && last.thumb ? `<i>${I.play}</i>` : ''}</div><div class="ov"><h3>${last.href ? '지난 방송 · 다시보기' : '지난 방송'}</h3><p>${esc(last.title)}</p><span>${last.when}${last.href ? '' : ' · 다시보기는 곧 올라와요'}</span></div></${tag}>`;
  }
  set($('lastv'), lv);
}

// ---------- 쪽 2: 이번 주 일정 (판단은 지금 대문과 같다) ----------
function renderWeek(g, now) {
  const today = kDate(now); const S = g.schedule || {}; const s = S.current || S.latest;
  if (!s) {
    $('week-range').textContent = ''; set($('week-btn'), ''); set($('week-wait'), ''); $('week-foot').textContent = '';
    set($('week'), `<li class="empty" style="border:0;background:none;display:grid"><p>일정표를 불러오지 못했어요.<br><a href="${SCHED_BOARD}" target="_top">일정표 게시판 바로가기</a></p></li>`);
    return;
  }
  $('week-range').textContent = `${pd(s.start)} ~ ${pd(s.end)}`;
  // 조랭이가 만들어 올린 이번 주 일정표 그림이 있으면(서버가 찾아 준다) 그 글로 가는 단추를 하나 더 둔다
  set($('week-btn'), `${S.pretty ? `<a class="btn soft" href="${art(S.pretty.id)}" target="_top" title="${esc(S.pretty.writer || '')}님이 만든 이번 주 일정표">일정표 이미지 ${I.go}</a>` : ''}<a class="btn" href="${art(s.articleId)}" target="_top">공지 보기 ${I.go}</a>`);
  set($('week-wait'), !S.current ? `<div class="wait">이번 주 일정표가 아직 안 올라왔어요. 지난주 일정을 보여드릴게요!</div>` : '');
  const log = g.streamLog || {};
  const liveDay = g.live?.on ? kDate(liveStart(g) || now) : null; // 자정을 넘겨도 방송 시작한 날 칸에 LIVE
  const vod = (v) => `<a class="vod" href="https://chzzk.naver.com/video/${v.no}" target="_blank" rel="noopener">${I.play}다시보기</a>`;
  set($('week'), s.days.map((d) => {
    const isT = d.date === today, past = d.date < today && d.date !== liveDay, v = log[d.date];
    let r = d.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    if (d.date === liveDay) r += '<span class="chip live">LIVE</span>';
    else if (isT && !d.off && doneToday(g, now)) r += v ? vod(v) : '';
    else if (isT) r += d.off ? '<span class="zz2">zZ</span>' : g.live?.on ? '' : '<span class="chip today">TODAY</span>';
    else if (past && v) r += vod(v);
    else if (d.off) r += '<span class="zz2">zZ</span>';
    return `<li class="${d.off ? 'off' : ''} ${past ? 'past' : ''} ${isT ? 'today' : ''} ${d.date === liveDay ? 'live' : ''}">
      <div class="dd"><b>${d.dow}</b><span>${pd(d.date)}</span></div>
      <div><p class="ti" title="${esc(d.title)}">${esc(d.title)}</p>${!d.off && d.time ? `<p class="tm">${esc(d.time)}</p>` : ''}</div>
      <div class="dr">${r}</div></li>`;
  }).join(''));
  $('week-foot').textContent = `방송시간 ${s.defaultTime || '오후 5시 언저리'} · 방송 일정표를 기반으로 작성됩니다`;
}

// ---------- 쪽 3: 방송한 날 달력 ----------
const CAL = { month: null, sel: null, touched: false, data: null };
// 칸에는 그날 일정표에 적혀 있던 내용(무슨 게임을 했는지)을 괄호 안과 시각을 빼고 짧게 적는다. 방송 시간은 달력에서 보여 주지 않는다. 합방 상대(w.…)는 그 아래에 작게 적는다.
// 치지직 다시보기에는 게임 이름이 없어서(분류가 거의 다 talk) 일정표 글이 유일한 출처다. 일정표에 없던 날은 방송 제목을 흐리게 적는다. 공 모양 표시는 쓰지 않는다(예정과 LIVE는 날짜 옆 작은 글자)
const calShort = (t) => { const s = String(t || '').replace(/\s*[(（][^()（）]*[)）]\s*/g, ' ').replace(/\s*[(（\[].*$/, '').replace(/\s+-\s*(오전|오후|저녁|낮|밤|새벽|시간).*$/, '').replace(/\s{2,}/g, ' ').trim(); return s || String(t || '').trim(); };
// 합방 상대만은 괄호 안에 있어도 버리지 않고 칸 아래쪽에 작게 따로 적는다: "더빙겜 (w.조목유비)" -> 더빙겜 / w.조목유비
// 일정표에 적는 모양: (w.조바득) (W.조바득뮤) (w. 조바득) (w.청목, 유키)
const withWho = (t) => { const m = String(t || '').match(/[(（]\s*w(?:ith)?\s*[.．]\s*([^()（）]+?)\s*[)）]/i) || String(t || '').match(/(?:^|\s)w\s*[.．]\s*([^\s()（）][^()（）]*)$/i); return m ? m[1].trim() : ''; };
function renderCal(g, now) {
  const log = g.streamLog || {}; const today = kDate(now); const what = g.dayPlan || {};
  const lb = (t, sub) => { if (!t) return ''; const w = withWho(t); return `<span class="lb${sub ? ' sub' : ''}${w ? ' has-w' : ''}">${w ? `<span class="tt">${esc(calShort(t))}</span><em>w.${esc(w)}</em>` : esc(calShort(t))}</span>`; };
  const liveDay = g.live?.on ? kDate(liveStart(g) || now) : null;
  const plan = {};
  for (const s of [g.schedule?.current, g.schedule?.upcoming].filter(Boolean)) for (const d of s.days) if (!d.off && d.date >= today && !log[d.date] && d.date !== liveDay) plan[d.date] = d;
  if (doneToday(g, now)) delete plan[today];
  const months = [...new Set([...Object.keys(log), ...Object.keys(plan), today].map((d) => d.slice(0, 7)))].sort();
  if (!CAL.month || CAL.month < months[0] || CAL.month > months[months.length - 1]) CAL.month = today.slice(0, 7);
  CAL.data = { log, plan, today, liveDay, months, g, now };
  const [y, m] = CAL.month.split('-').map(Number);
  const inMonth = Object.keys(log).filter((d) => d.startsWith(CAL.month)).sort();
  if (!CAL.touched) CAL.sel = (liveDay && liveDay.startsWith(CAL.month) && liveDay) || inMonth[inMonth.length - 1] || Object.keys(plan).filter((d) => d.startsWith(CAL.month)).sort()[0] || null;
  $('cal-month').textContent = `${y}년 ${m}월`;
  $('cal-prev').disabled = CAL.month <= months[0]; $('cal-next').disabled = CAL.month >= months[months.length - 1];
  $('cal-sum').textContent = inMonth.length ? '' : '이 달에 남아 있는 기록이 없어요';
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate(); const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  let h = '';
  for (let i = 0; i < Math.ceil((lead + dim) / 7) * 7; i++) {
    const day = i - lead + 1;
    if (day < 1 || day > dim) { h += '<div class="x"></div>'; continue; }
    const date = `${CAL.month}-${pad2(day)}`; const v = log[date], pl = plan[date], lv = date === liveDay;
    const cls = `${date === today ? 't ' : ''}${date === CAL.sel ? 'sel ' : ''}`;
    const w = what[date];
    if (lv) h += `<button type="button" class="on lv ${cls}" data-d="${date}" title="${esc(w || g.live.title || '')} · 지금 방송 중"><span class="n">${day}<i>LIVE</i></span>${lb(w || g.live.title, !w)}</button>`;
    else if (v) h += `<button type="button" class="on ${cls}" data-d="${date}" title="${esc(w || v.title)}"><span class="n">${day}</span>${lb(w || v.title, !w)}</button>`;
    else if (pl) h += `<button type="button" class="on plan ${cls}" data-d="${date}" title="${esc(pl.title)} · 예정"><span class="n">${day}<i>예정</i></span>${lb(pl.title)}</button>`;
    else h += `<div class="${cls}"><span class="n">${day}</span></div>`;
  }
  set($('cal'), h);
  const d = CAL.sel; const v = d && log[d], pl = d && plan[d], w = d && what[d];
  // 아래 칸: 그날 한 것(일정표)을 크게, 방송 제목을 작게. 둘이 같거나 일정표에 없던 날은 한 줄
  const two = (a, b) => (a && b && a !== b ? `<div class="ci"><p title="${esc(a)}">${esc(a)}</p><small title="${esc(b)}">방송 제목 · ${esc(b)}</small></div>` : `<p title="${esc(a || b)}">${esc(a || b)}</p>`);
  set($('cal-info'), d && d === liveDay ? `<b>${pd(d)}(${dowOf(d)})</b>${two(w, g.live.title || '')}<span>지금 방송 중</span><a class="btn" href="https://chzzk.naver.com/live/${chz(g)}" target="_blank" rel="noopener">보러 가기 ${I.go}</a>`
    : v ? `<b>${pd(d)}(${dowOf(d)})</b>${two(w, v.title)}<a class="btn soft" href="https://chzzk.naver.com/video/${v.no}" target="_blank" rel="noopener">${I.play}다시보기</a>`
    : pl ? `<b>${pd(d)}(${dowOf(d)})</b><p title="${esc(pl.title)}">${esc(pl.title)}</p><span>예정</span>`
    : `<p style="font-weight:600;color:var(--sub)">방송한 날에는 그날 한 내용이 적혀요. 다시보기가 남아 있는 날만 나와요.</p>`);
}

// ---------- 쪽 4: 추천영상 ----------
// 조회수는 적지 않는다. 언제 올라온 영상인지만 적는다.
function renderYoutube(g, now) {
  const v = g.youtube || [];
  if (!v.length) { set($('yt'), `<div class="empty"><p>영상을 불러오지 못했어요.<br><a href="${YT_CH}" target="_blank" rel="noopener">조하구 유튜브 가기</a></p></div>`); return; }
  const top = v[0];
  const changed = set($('yt'), `<div class="screen" id="screen" data-id="${esc(top.id)}">${img(`https://i.ytimg.com/vi/${top.id}/maxresdefault.jpg`, top.title, ` data-min="120" data-alt="https://i.ytimg.com/vi/${top.id}/hqdefault.jpg"`)}<button class="play" type="button" aria-label="재생"><i>${I.play}</i></button><div class="capt">${esc(top.title)}</div></div>
    <div class="ylist">${v.slice(1, 4).map((x) => `<a href="https://www.youtube.com/watch?v=${x.id}" target="_blank" rel="noopener" title="${esc(x.title)}"><div class="th">${img(`https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`, x.title)}</div><p>${esc(x.title)}</p><span>${ago(x.publishedAt, now)}</span></a>`).join('')}</div>`);
  if (changed) $('screen').querySelector('.play').onclick = () => { const s = $('screen'); s.innerHTML = `<iframe src="https://www.youtube.com/embed/${s.dataset.id}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="추천영상"></iframe>`; };
}

// ---------- 쪽 5, 6: 하구 글과 팬아트 ----------
function renderNews(g, now) {
  const CH = { '공지사항': ['k-notice', '공지'], '방송 일정표': ['k-sched', '일정표'], '일기장': ['k-diary', '일기장'] };
  const posts = (g.hagu || []).slice(0, 8);
  set($('posts'), posts.length ? posts.map((x) => `<li><a href="${art(x.id)}" target="_top" title="${esc(x.title)}"><span class="chip ${(CH[x.menu] || ['k-diary'])[0]}">${esc((CH[x.menu] || [, x.menu])[1])}</span><div class="tt"><p>${esc(x.title)}</p><span>${ago(x.at, now)}</span></div></a></li>`).join('')
    : `<li class="empty" style="max-height:none;display:grid"><p>카페 글을 불러오지 못했어요.<br><a href="${CAFE}" target="_top">카페에서 보기</a></p></li>`);
  const fa = (g.fanart || []).slice(0, 8).map((f, i) => { const base = f.img.split('?')[0]; return `<a class="${i ? '' : 'big'}" href="${art(f.id)}" target="_top" title="${esc(f.title)} · ${esc(f.writer)}">${img(base + (i ? '?type=w300' : '?type=w740'), f.title, i ? '' : ` data-alt="${esc(base)}?type=w300"`)}<div class="cp"><p>${esc(f.title)}</p><span>${esc(f.writer)}</span></div></a>`; });
  if (fa.length) fa.push(`<a class="more" href="${FANART_BOARD}" target="_top"><span>팬아트<br>더보기</span>${I.go}</a>`);
  set($('fan'), fa.length ? fa.join('') : `<div class="empty" style="grid-column:1/-1;grid-row:1/-1"><p>팬아트를 불러오지 못했어요.<br><a href="${FANART_BOARD}" target="_top">팬아트 게시판 가기</a></p></div>`);
}

// ---------- 쪽 7: 굿즈 (판매 기간에만 생기는 쪽) ----------
// 하구의 굿즈 공지에서 서버가 읽어 준 것(g.goods: 기간, 구매처, 대표 그림, 특전, 안내 한 줄)을 그대로 보여 준다. 판매가 끝나면 쪽과 이름표가 함께 사라진다
const GOODS_RIDER = 'pinwheel';   // 판매 기간 눈금 위를 달리는 조랭이
let goodsWanted = QS.get('page') === '굿즈';
function renderGoods(g, now) {
  const pg = PAGES.find((p) => p.dataset.tab === '굿즈'); if (!pg) return;
  const x = g.goods; const today = kDate(now);
  const left = x?.end ? dayDiff(today, x.end) : null;
  if (!x || (left != null && left < 0)) { pg.dataset.off = '1'; set($('goods'), ''); return; }
  const was = !!pg.dataset.off; delete pg.dataset.off;
  const before = !!x.start && today < x.start;
  const badge = before ? `D-${dayDiff(today, x.start)}` : left === 0 ? '오늘' : left != null ? `D-${left}` : '판매';
  const head = before ? '판매 예정' : left === 0 ? '오늘 마감!' : '판매 중';
  const sub = before ? `${pd(x.start)}부터 판매해요` : left === 0 ? '오늘까지 주문할 수 있어요' : left != null ? `마감까지 ${left}일` : '';
  const range = x.start && x.end ? `${pd(x.start)}(${dowOf(x.start)}) ~ ${pd(x.end)}(${dowOf(x.end)})` : '';
  $('goods-range').textContent = x.start && x.end ? `${pd(x.start)} ~ ${pd(x.end)}` : '';
  // 판매 기간 가운데 지금 어디쯤인지 (첫날 0, 마지막 날 1)
  const total = x.start && x.end ? Math.max(1, dayDiff(x.start, x.end)) : 0;
  const pct = !total || before ? 0 : Math.min(1, Math.max(0, dayDiff(x.start, today) / total));
  const title = String(x.title || '').replace(/^[^가-힣A-Za-z0-9]+|[^가-힣A-Za-z0-9)!]+$/g, '').replace(/\s*(판매\s*)?(안내|공지)$/, '');
  const shop = /^https?:\/\//.test(x.shop || '') ? x.shop : null;
  const base = x.poster ? x.poster.split('?')[0] : null;
  const poster = base ? `<a class="gposter" href="${esc(shop || art(x.id))}" target="${shop ? '_blank' : '_top'}" rel="noopener" title="${esc(title)}">${img(base + '?type=w740', title, ` data-alt="${esc(base)}?type=w300"`)}</a>` : '';
  set($('goods'), `${poster}<div class="gside">
      <div class="box gper${before ? ' before' : left === 0 ? ' last' : ''}">
        <span class="gh">${head}</span><b class="gd">${badge}</b>
        ${range ? `<span class="gr">${range}</span>` : ''}
        ${total ? `<div class="gbar" style="--p:${pct.toFixed(3)}"><i></i><span class="grun">${joraeng(GOODS_RIDER)}</span></div>` : ''}
        ${sub ? `<span class="gs">${sub}</span>` : ''}
      </div>
      ${x.perk ? `<div class="box gperk"><h3>구매 특전</h3><p title="${esc(x.perk)}">${esc(x.perk)}</p></div>` : ''}
    </div>
    <div class="gfoot"><div class="gtx"><p class="gt" title="${esc(title)}">${esc(title)}</p>${x.note ? `<p class="gn" title="${esc(x.note)}">${esc(x.note)}</p>` : ''}</div>
      <div class="gbtns">${shop ? `<a class="btn big" href="${esc(shop)}" target="_blank" rel="noopener">구매하러 가기 ${I.go}</a>` : ''}<a class="btn soft big" href="${art(x.id)}" target="_top">공지 보기 ${I.go}</a></div></div>`);
  $('goods').classList.toggle('noposter', !poster);
  if (was && goodsWanted) { goodsWanted = false; cur = PAGES.indexOf(pg); }   // 주소에서 굿즈 쪽을 골랐으면 쪽이 생기는 대로 그리로 간다
}

// ---------- 넘겨 보기 ----------
// 꺼진 쪽(data-off: 판매가 끝난 굿즈)은 자리도 이름표도 없다. cur는 PAGES에서의 번호, 화면에서의 자리는 보이는 쪽들 가운데 몇 번째인지로 정한다
const PAGES = [...document.querySelectorAll('.page')];
const shown = () => PAGES.filter((p) => !p.dataset.off);
let cur = 0;
function go(i) {
  const vis = shown(); i = Math.max(0, Math.min(PAGES.length - 1, i));
  const p = PAGES[i].dataset.off ? vis.find((x) => PAGES.indexOf(x) > i) || vis[vis.length - 1] : PAGES[i];
  cur = PAGES.indexOf(p); const k = vis.indexOf(p);
  $('track').style.transform = `translateX(${-k * 100}%)`;
  [...$('tabs').children].forEach((b, n) => { b.hidden = !!PAGES[n].dataset.off; b.classList.toggle('on', n === cur); b.setAttribute('aria-selected', n === cur); });
  PAGES.forEach((x) => { x.inert = x !== p; });
  $('prev').disabled = k === 0; $('next').disabled = k === vis.length - 1;
  p.querySelectorAll('img[loading="lazy"]').forEach((im) => { im.loading = 'eager'; });
}
const move = (d) => { const vis = shown(); const p = vis[vis.indexOf(PAGES[cur]) + d]; if (p) go(PAGES.indexOf(p)); };
function pager() {
  $('tabs').onclick = (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
  $('prev').onclick = () => move(-1); $('next').onclick = () => move(1);
  document.addEventListener('keydown', (e) => { if (e.target.closest('input,textarea,iframe')) return; if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
  // 끌어서 넘기기. 누른 채 옆으로 10px 넘게 움직였을 때만 끌기로 본다 (그 전에는 링크 누르기를 방해하지 않는다)
  const panel = $('panel'), track = $('track'); let sx = 0, sy = 0, dx = 0, id = null, dragging = false;
  panel.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('iframe')) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; dragging = false; });
  panel.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    dx = e.clientX - sx;
    if (!dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - sy) * 1.3) { dragging = true; track.classList.add('drag'); try { panel.setPointerCapture(id); } catch {} }
    if (dragging) { const vis = shown(); const k = vis.indexOf(PAGES[cur]); const edge = (k === 0 && dx > 0) || (k === vis.length - 1 && dx < 0); track.style.transform = `translateX(calc(${-k * 100}% + ${(edge ? dx / 3 : dx) / (+getComputedStyle(document.documentElement).getPropertyValue('--s') || 1)}px))`; }
  });
  const end = (e) => {
    if (e.pointerId !== id) return; id = null;
    if (!dragging) return;
    track.classList.remove('drag'); dragging = false;
    const eat = (c) => { c.preventDefault(); c.stopPropagation(); };          // 끌고 난 직후의 누름은 삼킨다
    panel.addEventListener('click', eat, true); setTimeout(() => panel.removeEventListener('click', eat, true), 80);
    if (Math.abs(dx) > 70) move(dx < 0 ? 1 : -1); else go(cur);
  };
  panel.addEventListener('pointerup', end); panel.addEventListener('pointercancel', end);
  panel.addEventListener('dragstart', (e) => e.preventDefault());   // 글이나 그림 위에서 끌어도 브라우저의 "링크 끌어 옮기기"가 끼어들지 않게
  let wheelAt = 0;
  panel.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 24) return; e.preventDefault(); if (Date.now() - wheelAt > 600) { wheelAt = Date.now(); move(e.deltaX > 0 ? 1 : -1); } }, { passive: false });
}

// ---------- 데이터 ----------
const EMPTY = () => ({ empty: true, updatedAt: new Date().toISOString(), schedule: {}, live: {}, notices: [], hagu: [], fanart: [], youtube: [], diary: [], streamLog: {} });
const CHANNEL = /^[0-9a-f]{32}$/.test(QS.get('channel') || '') ? QS.get('channel') : null;   // 시험용: 지금 방송 중인 다른 채널
let G = null, SAMPLE = false, VIEW = null;
const NOW = () => (SAMPLE && G ? Date.parse(G.updatedAt) : Date.now());

// ---------- 시안 미리보기: 상황을 바꿔 보는 스위치 (대문 바깥) ----------
const DEMO = { mode: QS.get('mode') || 'real', sky: QS.get('sky') || 'auto', day: QS.get('day') || 'auto', long: QS.get('long') === '1', goods: QS.get('goods') || 'auto', pretty: QS.get('pretty') === '1' };
const LONG_TITLE = '꽃 피는 날 달에서 조랭이들이랑 같이 하는 아주아주 긴 제목의 방송 (w.게스트 세 명) 그리고 뒤풀이 저챗까지 풀코스로';
// 굿즈와 예쁜 일정표는 상황과 따로 켜고 끈다 (판매 전·마지막 날·끝남, 일정표 이미지 있음)
function demoView(g0, now0) {
  let [g, now] = demoMode(g0, now0);
  if ((DEMO.goods === 'auto' && !DEMO.pretty) || g.empty) return [g, now];
  if (g === g0) g = JSON.parse(JSON.stringify(g0));
  const t = kDate(now); const sc = g.schedule?.current || g.schedule?.latest;
  const base = g.goods || { id: sc?.articleId || 1, title: '굿즈 판매 안내', poster: null, shop: null, images: [], perk: null, note: null };
  if (DEMO.goods === 'none') g.goods = null;
  if (DEMO.goods === 'on') g.goods = { ...base, start: addDays(t, -3), end: addDays(t, 13) };
  if (DEMO.goods === 'before') g.goods = { ...base, start: addDays(t, 3), end: addDays(t, 10) };
  if (DEMO.goods === 'last') g.goods = { ...base, start: addDays(t, -16), end: t };
  if (DEMO.pretty && g.schedule?.current && !g.schedule.pretty) g.schedule.pretty = { id: g.schedule.current.articleId, title: '이번 주 일정표', writer: '조랭이', at: now, img: null };
  return [g, now];
}
function demoMode(g0, now0) {
  PV.demo = false;
  if (DEMO.mode === 'real') return [g0, now0];
  if (DEMO.mode === 'error') return [EMPTY(), now0];
  const g = JSON.parse(JSON.stringify(g0)); let now = now0;
  g.live = g.live || {}; g.schedule = g.schedule || {}; g.streamLog = g.streamLog || {}; g.todayCall = null;
  const S = g.schedule; const sched = S.current || S.upcoming || S.latest;
  if (DEMO.mode === 'live') { PV.demo = !g.live.image; Object.assign(g.live, { on: true, openedAt: now - 83 * 6e4, closedAt: null, title: '마크 하코런 켠왕 (진짜 진짜 진짜)', category: 'Minecraft' }); return [g, now]; }
  if (DEMO.mode === 'justoff') { Object.assign(g.live, { on: false, image: null, openedAt: now - 190 * 6e4, closedAt: now - 4 * 6e4 }); return [g, now]; }
  if (DEMO.mode === 'nosched') { const last = S.latest || sched; if (last) now = at(addDays(last.end, 1), 13); S.current = null; S.upcoming = null; S.latest = last || null; Object.assign(g.live, { on: false, image: null }); return [g, now]; }
  // 나머지는 "방송이 잡혀 있는 날"을 하나 골라 그날의 시각으로 옮긴다. 방송 끝·쉬는 중·휴방은 그 뒤에 방송이 하나 더 있는 날이어야 보여 줄 수 있다
  const open = (sched?.days || []).filter((x) => !x.off); const t0 = kDate(now); const needNext = ['done', 'rest', 'off', 'c-off'].includes(DEMO.mode);
  const d = open.find((x, k) => x.date >= t0 && (!needNext || open[k + 1])) || (needNext ? open[Math.max(0, open.length - 2)] : open.find((x) => x.date >= t0) || open[0]);
  if (!d) return [g, now];
  S.current = sched; if (S.upcoming === sched) S.upcoming = null;
  delete g.streamLog[d.date];
  const t = parseHour(d.time) || parseHour(sched.defaultTime) || { h: 17, m: 0 }; const start = at(d.date, 0) + (t.h * 60 + t.m) * 6e4;
  Object.assign(g.live, { on: false, image: null, openedAt: start - 45 * 3600e3, closedAt: start - 40 * 3600e3 });
  g.notices = (g.notices || []).filter((n) => !(kDate(n.at) === d.date && /\d\s*시/.test(n.title)));
  if (DEMO.mode === 'off') { S.current = { ...sched, days: sched.days.map((x) => (x.date === d.date ? { ...x, off: true, title: '휴방', tags: [] } : x)) }; now = at(d.date, 13); }
  if (DEMO.mode === 'today') now = start - 160 * 6e4;
  if (DEMO.mode === 'soon') now = start + 4 * 6e4;
  if (DEMO.mode === 'done') { g.live.openedAt = start + 5 * 6e4; g.live.closedAt = start + 5.5 * 3600e3; now = g.live.closedAt + 40 * 6e4; }
  if (DEMO.mode === 'rest') now = start + 4.5 * 3600e3;
  // 하구가 오늘 공지사항·일기장에 올린 글(서버의 todayCall)에 따라 달라지는 상황들. 글 제목은 시험용으로 지어낸 것이다
  const call = (o) => { g.todayCall = { id: sched.articleId, board: '공지', title: '', postedAt: at(d.date, 16, 50), ...o }; };
  if (DEMO.mode === 'c-notice') { call({ kind: 'time', at: at(d.date, 18), title: '오늘 방송은 6시~~!' }); now = at(d.date, 16, 55); }
  if (DEMO.mode === 'c-diary') { call({ kind: 'time', at: at(d.date, 18), title: '오늘방송더 6시입이걋', board: '일기장' }); now = at(d.date, 16, 55); }
  if (DEMO.mode === 'c-soon') { call({ kind: 'soon', at: at(d.date, 18, 12), postedAt: at(d.date, 18, 2), title: '곧 방송킬게용 ㅇㅅㅇ' }); now = at(d.date, 18, 4); }
  if (DEMO.mode === 'c-delay') { call({ kind: 'time', at: at(d.date, 19), postedAt: at(d.date, 17, 56), title: '방송시간 한시간만 미뤄두 될까용 ㅠㅠ…' }); now = at(d.date, 18); }
  if (DEMO.mode === 'c-late') { call({ kind: 'time', at: at(d.date, 18), title: '오늘 방송은 6시~~!' }); now = at(d.date, 19, 5); }
  if (DEMO.mode === 'c-shaky') { call({ kind: 'shaky', prevAt: at(d.date, 18), postedAt: at(d.date, 17, 54), title: '긴급공지' }); now = at(d.date, 18, 30); }
  if (DEMO.mode === 'c-off') { call({ kind: 'off', postedAt: at(d.date, 12), title: '오늘 방송은 좀 쉬어가도록 할게요' }); now = at(d.date, 15); }
  if (DEMO.mode === 'c-guer') { S.current = { ...sched, days: sched.days.map((x) => (x.date === d.date ? { ...x, off: true, title: '휴방', tags: [] } : x)) }; call({ kind: 'time', at: at(d.date, 21), postedAt: at(d.date, 19), title: '심심해서 9시에 게릴라 킬게용', board: '일기장' }); now = at(d.date, 19, 10); }
  return [g, now];
}
function lengthen(g) {
  if (g.live) g.live.title = LONG_TITLE;
  for (const s of [g.schedule?.current, g.schedule?.upcoming, g.schedule?.latest].filter(Boolean)) for (const d of s.days) if (!d.off) d.title = LONG_TITLE;
  for (const k of ['vods', 'youtube', 'hagu', 'fanart', 'diary', 'notices']) for (const x of g[k] || []) x.title = LONG_TITLE;
  if (g.todayCall) g.todayCall.title = LONG_TITLE;
  if (g.goods) Object.assign(g.goods, { title: LONG_TITLE, perk: g.goods.perk && LONG_TITLE + ' ' + LONG_TITLE, note: g.goods.note && LONG_TITLE + ' ' + LONG_TITLE });
}
const DEMO_DAYS = { before: ['2027-04-25', 15, 0], eve: ['2027-05-05', 15, 0], bday: ['2027-05-06', 15, 0] };
const DEMO_SKY = { morning: 8, day: 14, evening: 18, night: 23 };
function demoPanel() {
  const el = $('demo'); if (QS.get('demo') === '0') return;
  if (location.protocol === 'https:' && !QS.has('preview')) return;
  const G1 = [['real', '실제'], ['live', '방송 중'], ['justoff', '방금 꺼짐'], ['today', '오늘 방송 전'], ['soon', '곧 켜짐'], ['done', '오늘 방송 끝'], ['off', '휴방'], ['rest', '쉬는 중'], ['nosched', '일정표 없음'], ['error', '데이터 못 받음']];
  const G1b = [['c-notice', '공지에 "6시"'], ['c-diary', '일기장에 "6시"'], ['c-soon', '"곧 킬게용"'], ['c-delay', '한 시간 미룸'], ['c-late', '시간 지나도 안 켜짐'], ['c-shaky', '긴급공지'], ['c-off', '오늘 쉰다는 글'], ['c-guer', '휴방 날 게릴라']];
  const G4 = [['auto', '실제'], ['on', '판매 중'], ['before', '판매 전'], ['last', '마지막 날'], ['none', '없음']];
  const G2 = [['auto', '지금'], ['morning', '아침'], ['day', '낮'], ['evening', '저녁'], ['night', '밤']];
  const G3 = [['auto', '오늘'], ['before', '4월 25일'], ['eve', '5월 5일'], ['bday', '5월 6일 조하구의 날']];
  const row = (k, list) => `<div class="g">${list.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  el.innerHTML = `<button type="button" class="tg" data-k="min">시안 미리보기 접기/펴기</button><h4>상황</h4>${row('mode', G1)}<h4>하구가 오늘 올린 글</h4>${row('mode', G1b)}<h4>굿즈</h4>${row('goods', G4)}<h4>시간대 (하늘빛과 인사말)</h4>${row('sky', G2)}<h4>날짜 (인사말과 꼬리표)</h4>${row('day', G3)}<h4>그 밖에</h4><div class="g"><button type="button" data-k="long" data-v="1">긴 제목</button><button type="button" data-k="pretty" data-v="1">일정표 이미지 있음</button>${HAS_API ? '<button type="button" data-k="other">지금 방송 중인 다른 채널로</button>' : ''}${CHANNEL ? '<button type="button" data-k="mine">조하구 채널로</button>' : ''}</div><p id="demo-note"></p>`;
  el.hidden = false; if (innerWidth < 1120) el.classList.add('min');
  const mark = () => el.querySelectorAll('button[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.k === 'long' ? DEMO.long : b.dataset.k === 'pretty' ? DEMO.pretty : DEMO[b.dataset.k] === b.dataset.v));
  mark();
  el.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
    if (k === 'min') return el.classList.toggle('min');
    if (k === 'mine') { QS.delete('channel'); location.search = QS.toString(); return; }
    if (k === 'other') {
      try { const list = await (await fetch('/api/lives')).json(); if (!list.length) throw 0; QS.set('channel', list[0].id); QS.set('mode', 'real'); location.search = QS.toString(); }
      catch { $('demo-note').textContent = '방송 중인 채널 목록을 받지 못했어요.'; }
      return;
    }
    if (k === 'long') DEMO.long = !DEMO.long; else if (k === 'pretty') DEMO.pretty = !DEMO.pretty; else DEMO[k] = b.dataset.v;
    CAL.touched = false; CAL.month = null; mark(); render();
  };
}

// ---------- 그리기 ----------
function render() {
  if (!G) return;
  let [g, now] = demoView(G, NOW());
  if (DEMO.long) { g = JSON.parse(JSON.stringify(g)); lengthen(g); }
  const S = situation(g, now);
  const sky = DEMO.sky !== 'auto' ? DEMO.sky : daypart(now);
  const evNow = DEMO_DAYS[DEMO.day] ? at(...DEMO_DAYS[DEMO.day]) : now;
  const evs = eventList(evNow, g);
  gate.dataset.scene = S.scene; gate.dataset.state = S.key; gate.dataset.sky = sky;
  const face = S.scene === 'live' ? 'happy' : S.scene === 'rest' ? 'sleep' : 'normal';
  $('mascot').dataset.face = face;
  const set = S.scene === 'live' ? 'live' : S.scene === 'rest' ? 'rest' : 'day';
  if ($('minis').dataset.set !== set) { $('minis').dataset.set = set; $('minis').innerHTML = PROPS[set] + HILL[set].map(([k, x, y, w, show, flip]) => joraeng(k, { x, y, w, show: show || undefined, flip })).join(''); }
  if ($('haku-img').getAttribute('src') !== FACES[S.scene]) $('haku-img').src = FACES[S.scene];
  renderStatus(g, now, S); renderBubble(S, evs, sky, g); renderEvent(evs, g, evNow);
  renderToday(g, now); renderWeek(g, now); renderCal(g, now); renderNews(g, now); renderGoods(g, now);
  // 맨 위 '일정표' 바로가기: 이번 주 예쁜 일정표가 올라와 있으면 그 글로, 없으면 일정표 게시판으로
  const sl = $('links').querySelector('a[title="일정표"]'); if (sl) sl.href = g.schedule?.pretty ? art(g.schedule.pretty.id) : SCHED_BOARD;
  if (!$('screen') || !$('screen').querySelector('iframe')) renderYoutube(g, now);
  $('stamp').textContent = `${SAMPLE ? '예시 데이터 · ' : ''}${md(Date.parse(g.updatedAt))} ${hm(Date.parse(g.updatedAt))} 기준`;
  pvSync(g, S);
  go(cur); caps();   // 쪽이 생기거나 사라지면 이름표 너비가 바뀌므로, 얹힌 꽃은 그 뒤에 다시 잰다
  VIEW = { g, now };
  const note = $('demo-note'); if (note) note.textContent = `${SAMPLE ? (HAS_API ? '예시 데이터' : '예시 데이터 (파일을 바로 열면 실제 소식을 못 받아 와요. 서버를 켜고 http://localhost:8790 으로 열면 실제 데이터)') : CHANNEL ? '방송 상태만 다른 채널의 것' : '실제 데이터'} · 상황 ${S.key}`;
}
async function load() {
  try {
    if (!HAS_API || QS.get('data') === 'sample') throw 0;
    const r = await fetch('/api/gate' + (CHANNEL ? '?channel=' + CHANNEL : ''), { cache: 'no-store' });
    if (!r.ok) throw 0;
    const j = await r.json(); if (!j || j.error) throw 0;
    G = j; SAMPLE = false;
  } catch {
    if (!G) { if (location.protocol !== 'https:' && window.SAMPLE_GATE) { G = window.SAMPLE_GATE; SAMPLE = true; } else G = EMPTY(); }
  }
  render();
}

// ---------- 누르면 반응하는 것 ----------
function wire() {
  let li = 0;
  $('haku').onclick = () => { const d = VIEW?.g?.diary || []; if (!d.length) return; const x = d[li++ % d.length]; bubble(`<small>하구 일기장 · ${ago(x.at, VIEW.now)}</small><p>${esc(x.title)}</p>`, 5200); };
  $('event').onclick = (e) => { const t = $('event').dataset.page; if (!t) return; e.preventDefault(); const i = PAGES.findIndex((p) => p.dataset.tab === t); if (i >= 0) go(i); };
  $('cal').onclick = (e) => { const b = e.target.closest('button[data-d]'); if (!b || !VIEW) return; CAL.sel = b.dataset.d; CAL.touched = true; renderCal(VIEW.g, VIEW.now); };
  const step = (n) => () => { const ms = CAL.data?.months || []; const i = ms.indexOf(CAL.month) + n; if (ms[i]) { CAL.month = ms[i]; CAL.touched = false; renderCal(VIEW.g, VIEW.now); } };
  $('cal-prev').onclick = step(-1); $('cal-next').onclick = step(1);
  // 그림을 못 받으면: 더 작은 크기 → 이미지 중계 → 숨김. 유튜브는 큰 그림이 없으면 작은 회색 그림(120px)을 주므로 그것도 바꾼다
  document.addEventListener('error', (e) => {
    const im = e.target; if (!(im instanceof HTMLImageElement) || im.id === 'pv-img') return;
    if (im.dataset.alt) { const a = im.dataset.alt; delete im.dataset.alt; im.src = a; return; }
    if (!im.dataset.p && HAS_API && /^https:\/\/[^/]*(pstatic\.net|ytimg\.com)\//.test(im.src)) { im.dataset.p = 1; im.src = '/api/img?u=' + encodeURIComponent(im.src); return; }
    im.classList.add('broken');
  }, true);
  document.addEventListener('load', (e) => { const im = e.target; if (im instanceof HTMLImageElement && im.dataset.min && im.dataset.alt && im.naturalWidth <= +im.dataset.min) { const a = im.dataset.alt; delete im.dataset.alt; im.src = a; } }, true);
  // 마우스를 따라 하늘과 언덕, 하구가 움직인다
  let raf = 0;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gate.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || raf) return;
      raf = requestAnimationFrame(() => { raf = 0; const r = gate.getBoundingClientRect(); const y = (e.clientY - r.top) / r.height * 1483; if (y > 640) return; gate.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); gate.style.setProperty('--py', (y / 320 - 1).toFixed(3)); });
    });
    gate.addEventListener('pointerleave', () => { gate.style.setProperty('--px', 0); gate.style.setProperty('--py', 0); });
  }
  // 안 보일 때는 움직임을 멈추고 방송 화면도 받지 않는다
  let heroIn = true;
  const still = () => gate.classList.toggle('still', document.hidden || !heroIn);
  document.addEventListener('visibilitychange', () => { still(); if (!document.hidden) pvTick(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([x]) => { heroIn = x.isIntersecting; still(); }).observe($('fall'));
    new IntersectionObserver(([x]) => { PV.inView = x.isIntersecting; if (PV.inView) pvTick(); }).observe($('card'));
  }
  const fit = () => document.documentElement.style.setProperty('--s', Math.min(1, document.documentElement.clientWidth / 834).toFixed(4));
  addEventListener('resize', fit); fit();
}

stage(); pager(); wire(); demoPanel();
const first = PAGES.findIndex((p) => p.dataset.tab === QS.get('page')); go(first > 0 ? first : +QS.get('page') || 0);
load();
setInterval(load, 60e3);
setInterval(render, 20e3);
document.fonts?.ready.then(() => { caps(); });
addEventListener('load', () => setTimeout(() => document.querySelectorAll('img[loading="lazy"]').forEach((im) => { im.loading = 'eager'; }), 1500));
})();
