// 조어게인 대문 데이터 수집기
// 사람이 입력하는 데이터 없음. 전부 치지직/네이버 카페 공개 API에서 자동으로 가져옴.

export const CONFIG = {
  chzzkId: 'c9e23f9b2d858601ac5f20f46634cce2',
  cafeId: 31662361,
  cafeUrl: 'johagu',
  youtubeId: 'UC8UQ9kChbutfU0JRWci6Zsg', // @Johagu
  menus: { notice: 4, schedule: 16, diary: 5, fanart: 10 },
  owner: '조하구',
  // 하구 일정표를 예쁘게 만들어 자유 게시판에 올려 주는 분 (조하구를위대하게). 닉네임이 바뀌어도 그대로인 회원 고유값
  scheduleArtists: ['sHA7lIYDms8pEXbW-BNBDvYfDu_32epLyFMaMToplRo'],
  freeBoard: 1,
  ownerKey: 'QSoUUjWzR1nnJuuv9s4kj4VS3bfNmQp2SDAd6uUyTQk', // 조하구 회원 고유값 (닉네임 바뀌어도 그대로)
};

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  Accept: 'application/json',
  Referer: 'https://cafe.naver.com/',
};

const KST = 9 * 3600e3;
const kstDate = (ms) => new Date(ms + KST).toISOString().slice(0, 10);
// 치지직 날짜 문자열("2026-12-02 03:31:06")은 KST 기준
const chzzkMs = (s) => (s ? Date.parse(s.replace(' ', 'T') + '+09:00') : null);

async function getJson(url) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
const safe = (p) => p.catch((e) => { console.error('[gate]', e.message); return null; });

const board = (menuId, size) =>
  getJson(`https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/${CONFIG.cafeId}/menus/${menuId}/articles?page=1&pageSize=${size}&sortBy=TIME`)
    .then((j) => (j?.result?.articleList || []).filter((x) => x.type === 'ARTICLE').map((x) => x.item));

// ---------- 일정표 글 파서 ----------
// 예) "26년 11월 30일 ~ 12월 6일 일정표"
//     "방송시간 : 오후 5시 언저리" / "30 월 노마드 드라이브(w.조바뮤키)" / "2 수 @휴방@"
export function parseSchedule(subject, body, writeTs) {
  const DAYS = '월화수목금토일';
  const m = subject.match(/(\d{2,4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*~\s*(?:(\d{1,2})\s*월\s*)?(\d{1,2})\s*일/);
  let start;
  if (m) {
    let y = +m[1]; if (y < 100) y += 2000;
    start = Date.UTC(y, +m[2] - 1, +m[3]);
  } else {
    // 제목에 날짜가 없으면 작성일 기준으로 그 주 월요일 (목요일 이후 작성이면 다음 주)
    const d = new Date(writeTs + KST); const dow = (d.getUTCDay() + 6) % 7;
    start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + (dow >= 4 ? 7 - dow : -dow));
  }
  const lines = String(body || '').split('\n').map((s) => s.trim()).filter(Boolean);
  let defaultTime = null; const days = []; const notes = []; let last = null; let open = 0;
  const paren = (s) => (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
  for (const line of lines) {
    const tm = line.match(/^방송\s*시간\s*[:：]\s*(.+)$/);
    if (tm) { defaultTime = tm[1].replace(/\s*방송$/, '').trim(); continue; }
    if (days.length < 7) {
      let dm = line.match(/^(\d{1,2})\s*([월화수목금토일])(?![가-힣])\s*[-:]?\s*(.*)$/);
      let dow, text;
      if (dm) { dow = DAYS.indexOf(dm[2]); text = dm[3]; }
      else {
        // 요일이 빠진 줄: "25 80억분의 1" -> 날짜 숫자가 다음 칸과 맞으면 인정
        const slot = days.length ? days[days.length - 1].dow + 1 : 0;
        const expect = new Date(start + slot * 864e5).getUTCDate();
        const n = line.match(/^(\d{1,2})\s+(.+)$/);
        if (n && +n[1] === expect) { dm = n; dow = slot; text = n[2]; }
      }
      if (dm) { last = { dow, text: text.trim() }; days.push(last); open = paren(text); continue; }
    }
    if (last && open > 0 && notes.length === 0) { last.text += ' ' + line; open += paren(line); continue; }
    notes.push(line); open = 0;
  }
  const timeRe = /(오전|오후|저녁|낮|밤|새벽)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/;
  // 일정 한 줄에 적힌 시각 가운데 방송 시각으로 볼 수 있는 것만 고른다. 아니면 그날은 기본 방송 시간을 쓴다.
  //   방송 시각: "저녁 7시 ReStory"(줄 맨 앞), "(낮 1시 언저리) 언저리에 켜서 ..."(맨 앞 괄호), "타로 보기 (w.조바득) - 오후 1시"(시각만 따로 적음)
  //   아님:     "마크 서버 참가(오후 8시 오픈~)" -> 서버가 열리는 시각이지 방송을 켜는 시각이 아니다
  const streamTime = (raw) => {
    const m = raw.match(timeRe); if (!m) return null;
    const head = raw.slice(0, m.index).replace(/[\s(（[\-:~]+$/, '');              // 시각 앞에 다른 글이 있는가
    const tail = raw.slice(m.index + m[0].length).match(/^[^)）\]]*/)[0].trim();   // 시각 바로 뒤, 괄호가 닫히기 전까지
    if (/^(에\s*)?(오픈|open|마감|종료|까지|집합)/i.test(tail)) return null;         // 다른 것이 열리거나 끝나는 시각
    if (!head) return m[0];                                                        // 줄 맨 앞에 적은 시각
    return !tail || /^(언저리|쯤|경|부터|이후|~|예정|시작|방송|뱅온|에\s*(켜|킴|켬|킬|시작|방송|만나))/.test(tail) ? m[0] : null;
  };
  return {
    start: new Date(start).toISOString().slice(0, 10),
    end: new Date(start + 6 * 864e5).toISOString().slice(0, 10),
    defaultTime,
    notes: notes.slice(0, 6),
    days: days.map((d) => {
      const raw = d.text;
      const off = /@휴방@/.test(raw) || /^-?\s*(휴방|휴)(\s|$|-|\()/.test(raw);
      const time = streamTime(raw);
      const tags = [];
      if (/\(w\.|w\.\s?[가-힣]|합방/i.test(raw)) tags.push('합방');
      if (/큔앙/.test(raw)) tags.push('큔앙');
      else if (/켠왕/.test(raw)) tags.push('켠왕');
      if (/쿡방/.test(raw)) tags.push('쿡방');
      if (/게릴라/.test(raw)) tags.push('게릴라?');
      return {
        date: new Date(start + d.dow * 864e5).toISOString().slice(0, 10),
        dow: DAYS[d.dow],
        title: raw.replace(/@휴방@/g, '휴방').replace(/^-\s*/, '').trim(),
        off, time, tags,
      };
    }),
  };
}

// ---------- 굿즈 ----------
// 하구가 쓴 공지 중 제목에 '굿즈'가 들어간 최신 글을 읽어서 판매 기간·구매처·이미지를 자동으로 뽑음.
// 판매 기간이 끝나면 goods = null 이 되어 대문에서 탭이 저절로 사라짐.
export function parseGoods(article, nowMs) {
  const html = String(article?.contentHtml || '');
  const lines = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|span)>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|\u200b/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const text = lines.join('\n');
  const sents = lines.flatMap((l) => l.split(/(?<=[.!?])\s+/)).map((s) => s.trim()).filter(Boolean); // 문장 단위
  const wy = new Date((article.writeDate || nowMs) + KST).getUTCFullYear();
  let start = null, end = null;
  let m = text.match(/(?:(\d{4})\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일[^~\n]{0,12}[~～\-–]\s*(?:(\d{4})\s*년\s*)?(?:(\d{1,2})\s*월\s*)?(\d{1,2})\s*일/);
  if (m) {
    const y1 = +(m[1] || wy), mo1 = +m[2], d1 = +m[3];
    const y2 = +(m[4] || y1), mo2 = +(m[5] || mo1), d2 = +m[6];
    start = Date.UTC(y1, mo1 - 1, d1); end = Date.UTC(y2 + (mo2 < mo1 && !m[4] ? 1 : 0), mo2 - 1, d2);
  } else if ((m = text.match(/(\d{1,2})\s*[.\/]\s*(\d{1,2})\s*[~～\-–]\s*(\d{1,2})\s*[.\/]\s*(\d{1,2})/))) {
    start = Date.UTC(wy, +m[1] - 1, +m[2]); end = Date.UTC(wy + (+m[3] < +m[1] ? 1 : 0), +m[3] - 1, +m[4]);
  }
  const iso = (t) => (t == null ? null : new Date(t).toISOString().slice(0, 10));
  const links = [...html.matchAll(/https?:\/\/[^"'\s<>]+/g)].map((x) => x[0].replace(/&amp;/g, '&'))
    .filter((u) => !/pstatic\.net|naver\.com\/(?:cafe|ca-fe)|cafe\.naver\.com|\.(?:png|jpe?g|gif|webp)(?:\?|$)/i.test(u));
  const shop = links.find((u) => /smartstore|shopping|brand\.naver|marpple|witchform|tumblbug|store|shop/i.test(u)) || links[0] || null;
  const images = [...new Set([...html.matchAll(/https?:\/\/[^"'\s<>]+/g)].map((x) => x[0].replace(/&amp;/g, '&').split('?')[0])
    .filter((u) => /pstatic\.net/.test(u) && /\.(?:png|jpe?g|gif|webp)$/i.test(u)))];
  const pick = (...res) => { for (const re of res) { const l = sents.find((x) => re.test(x) && x.length <= 90 && !/부탁/.test(x)); if (l) return l; } return null; };
  return {
    start: iso(start), end: iso(end), shop, images,
    perk: pick(/증정|특전|사은품|선착순|미공개/, /(구매|주문).*(드립니다|드려요)/), // 구매 특전 한 줄
    note: pick(/예약\s*판매/, /배송/), // 예약 판매·배송 안내 한 줄
  };
}

// ---------- 오늘 방송 시간 (하구가 공지사항·일기장에 쓴 글) ----------
// 2026.02~12 하구 글 1,505개로 규칙을 맞춤. 9~12월 실제 방송 43번 중 39번 시작 시각을 맞힘(나머지 4번은 예고 글 없는 게릴라).
const KNUM = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열한: 11, 열두: 12 };
function normTitle(t) {
  return String(t || '')
    .replace(/(\d{1,2})\s*ㅛ?ㅣ/g, '$1시') // 7ㅛㅣ -> 7시
    .replace(/([가-힣])[ㄱ-ㅎㅏ-ㅣ]+(?=[가-힣])/g, '$1') // 여ㅛ섯 -> 여섯
    .replace(/[ㄱ-ㅎㅏ-ㅣ]+/g, ' ')
    .replace(/(\d)\s*(붐|뷴|붕|뷸|분분분|분분)/g, '$1분');
}
// '6시', '여섯시', '5시 10분', '5시 3~40분', '12시 반' -> 그날 몇 분째인지
export function titleTime(title, postedMs) {
  const t = normTitle(title);
  const m = t.match(/(오전|오후|저녁|낮|밤|새벽)?\s*(\d{1,2}|열한|열두|다섯|여섯|일곱|여덟|아홉|열|한|두|세|네)\s*시(?!간)[.\s]*(?:(\d{1,2})\s*분|(\d)\s*~\s*\d0\s*분|(반))?/);
  if (!m) return null;
  let h = /\d/.test(m[2]) ? +m[2] : KNUM[m[2]]; const ap = m[1];
  if (h > 24) return null;
  const mi = m[3] ? +m[3] : m[4] ? +m[4] * 10 : m[5] ? 30 : 0;
  if ((ap === '오후' || ap === '저녁' || ap === '밤') && h < 12) h += 12;
  else if (ap === '낮' && h <= 6) h += 12;
  else if (!ap && h >= 1 && h <= 7) h += 12; // 1~7시는 오후
  else if (!ap && h >= 8 && h <= 11) { // 8~11시: 글 쓴 시각 이후 가장 가까운 쪽
    const posted = new Date(postedMs + KST); const pm = posted.getUTCHours() * 60 + posted.getUTCMinutes();
    if (h * 60 + mi < pm - 30) h += 12;
  }
  return h * 60 + mi;
}
const NEG_WORDS = /아까|어제|내일|숙소|도착|도탁|일정|기다리|잠들|잠드|잤|잔거|일어나|일어낫|유튜브|유튜부|영상|경기|올라가|미팅|병원|택배|배달/;
const POS_WORDS = /오늘|기상|기산|기성|기사앙|방송|방손|빙송|방롱|킬|킿|키께|키겟|키도록|킵|켜|오께|오겟|올게|올께|오것|만나|만낭|먼나|바용|바염|봐요|봅시다|보아|입니다|입미|이레용|번아|티겟/;
const SOON_WORDS = /곧\s*(바로)?\s*(방송|방손)?\s*(킵|킬|켜|키|캬|옵|와|만)|방송\s*on|지금\s*키|방송\s*켰|이미\s*켯|이미\s*켰/;
const AFTER_WORDS = /(\d{1,2})\s*분\s*(후|뒤|안에|내로)/; // '30분 후즘에 와볼게용', '10분안에 켜보도록'
const DELAY_WORDS = /(한|1)\s*시간\s*(만|정도)?\s*(미뤄|늦)/;
// 계획이 흔들리는 공지 (제목만으론 모를 때가 많아서 본문 앞부분까지 봄: '긴급공지', '방송공지...' 등)
const OFF_WORDS = /휴방|쉬어\s*가|쉬겠|쉴게|못\s*킬|못\s*켜|못\s*키|방송\s*정지/;
const SHAKY_WORDS = /긴급|급하게|늦어|늦을|늦게\s*켜|늦게\s*키|미뤄|미룰|지각|잠깐만|잠깐망|정전|블랙아웃|병원|보호자|상황\s*보고|다시\s*공지|어지럼|아파|아푸|변동|업무\s*전화|전화\s*통화|컴퓨터/;
function classifyPost(p) {
  const t = normTitle(p.title);
  if (/일정표|시간표/.test(t)) return null; // 주간 일정표 글은 일정 칸에서 따로 읽음
  if (/휴방\s*(아니|아닙|아님|아냐|아녜)/.test(t)) return { kind: 'unoff' }; // '휴방 아닙니다'
  if (/휴방/.test(t) || /쉬어\s*가/.test(t)) return { kind: 'off' };
  const af = t.match(AFTER_WORDS); if (af && /방송|켜|키|킬|와|올|오/.test(t)) return { kind: 'soon', inMin: +af[1] };
  if (DELAY_WORDS.test(t)) return { kind: 'delay', min: 60 };
  const min = titleTime(p.title, p.at);
  if (min != null) {
    if (p.board === '일기장' && (NEG_WORDS.test(t) || !POS_WORDS.test(t))) return null; // 일기장은 방송 얘기일 때만
    if (p.board === '공지' && /\d{1,2}\s*월\s*\d{1,2}\s*일/.test(t) && !/방송|오늘/.test(t)) {} // 날짜 제목 공지는 아래에서 본문으로 판단
    else return { kind: 'time', min };
  }
  if (SOON_WORDS.test(t)) return { kind: 'soon' };
  if (p.board !== '공지') return null; // 본문까지 읽는 건 공지사항만 (일기장은 잡담이 많음)
  const body = normTitle(String(p.summary || '').slice(0, 300));
  const all = t + ' ' + body;
  if (!/방송|켜|키|킬|휴방|오늘|긴급/.test(all)) return null; // 방송과 상관없는 공지(이벤트·모집 등)
  if (/방송|켜|킬|키/.test(body) && !NEG_WORDS.test(body)) { const bm = titleTime(body, p.at); if (bm != null) return { kind: 'time', min: bm }; } // 본문에 새 시간
  if (OFF_WORDS.test(all) && !/다음\s*주|내일/.test(all)) return { kind: 'off' };
  if (SHAKY_WORDS.test(all)) return { kind: 'shaky' };
  return null;
}
// 오늘 올라온 하구 글들을 시간순으로 읽어서 마지막 상태를 냄 (나중 글이 앞 글을 덮어씀)
export function todayCall(posts, todayStr) {
  const base = Date.parse(todayStr + 'T00:00:00+09:00');
  let call = null;
  for (const p of posts.filter((x) => kstDate(x.at) === todayStr).sort((a, b) => a.at - b.at)) {
    const c = classifyPost(p); if (!c) continue;
    const src = { id: p.id, title: p.title, board: p.board, postedAt: p.at };
    if (c.kind === 'time') call = { kind: 'time', at: base + c.min * 6e4, ...src };
    else if (c.kind === 'delay' && call?.at) call = { kind: 'time', at: call.at + c.min * 6e4, ...src };
    else if (c.kind === 'soon') call = { kind: 'soon', at: p.at + (c.inMin ?? 10) * 6e4, ...src };
    else if (c.kind === 'unoff') call = call?.kind === 'off' ? null : call;
    else if (c.kind === 'off') call = { kind: 'off', ...src };
    else if (c.kind === 'unoff') call = call?.kind === 'off' ? null : call;
    else if (c.kind === 'shaky') call = { kind: 'shaky', prevAt: call?.at || null, ...src };
  }
  return call;
}

// ---------- 예쁜 일정표 찾기 ----------
async function findPrettySchedule(C, wk) {
  const mmdd = (d) => d.slice(5, 7) + d.slice(8, 10);
  const want = mmdd(wk.start), wantEnd = mmdd(wk.end);
  const since = Date.parse(wk.start + 'T00:00:00+09:00') - 2 * 864e5; // 그 주 시작 이틀 전 글부터
  for (let page = 1; page <= 5; page++) {
    const list = await getJson(`https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/${C.cafeId}/menus/${C.freeBoard}/articles?page=${page}&pageSize=50&sortBy=TIME`).then((j) => (j?.result?.articleList || []).filter((x) => x.type === 'ARTICLE').map((x) => x.item));
    if (!list?.length) break;
    for (const a of list) {
      const byArtist = C.scheduleArtists.includes(a.writerInfo?.memberKey);
      if (!byArtist && !/이번\s*주\s*일정표/.test(a.subject || '')) continue;
      if (a.writerInfo?.memberKey === C.ownerKey) continue; // 하구 본인 글 제외
      if (a.writeDateTimestamp < since) continue;
      const body = await getJson(`https://apis.naver.com/cafe-web/cafe-articleapi/v2.1/cafes/${C.cafeId}/articles/${a.articleId}?useCafeId=true`).catch(() => null);
      const html = body?.result?.article?.contentHtml || '';
      let dec = html; try { dec = decodeURIComponent(decodeURIComponent(html.replace(/%(?![0-9A-Fa-f]{2})/g, '%25'))); } catch { try { dec = decodeURIComponent(html); } catch {} }
      const m = dec.match(/일정표[_\s-]*(\d{4})\s*~?\s*(\d{4})/);
      const ok = m ? m[1] === want && m[2] === wantEnd : byArtist && a.writeDateTimestamp >= since + 2 * 864e5; // 날짜 없는 이미지면 그 주에 올린 글만
      if (!ok) continue;
      const imgs = [...html.matchAll(/https?:\/\/[^"'\s<>]+/g)].map((x) => x[0].replace(/&amp;/g, '&').split('?')[0]).filter((u) => /pstatic\.net/.test(u) && /\.(png|jpe?g|gif|webp)$/i.test(u));
      return { id: a.articleId, title: a.subject, writer: a.writerInfo?.nickName, at: a.writeDateTimestamp, img: imgs[0] || a.representImage?.split('?')[0] || null };
    }
    if (list[list.length - 1].writeDateTimestamp < since) break; // 그 주보다 오래된 글까지 봤으면 그만
  }
  return null;
}

// ---------- 전체 수집 ----------
export async function buildGate() {
  const C = CONFIG;
  const [channel, live, videos, schedPosts, notices, diary, fanart, ytXml, liveDetail] = await Promise.all([
    safe(getJson(`https://api.chzzk.naver.com/service/v1/channels/${C.chzzkId}`)),
    safe(getJson(`https://api.chzzk.naver.com/polling/v2/channels/${C.chzzkId}/live-status`)),
    safe(getJson(`https://api.chzzk.naver.com/service/v1/channels/${C.chzzkId}/videos?sortType=LATEST&pagingType=PAGE&page=0&size=50`)),
    safe(board(C.menus.schedule, 16)),   // 달력에 그날 한 것을 적으려고 지난 일정표까지(넉 달쯤) 읽는다
    safe(board(C.menus.notice, 30)),   // 오늘 방송 시간과 굿즈 공지를 찾으려고 넉넉히 읽는다
    safe(board(C.menus.diary, 30)),
    safe(board(C.menus.fanart, 24)),
    safe(fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${C.youtubeId}`).then((r) => (r.ok ? r.text() : null))),
    // [겨울판 14번 시험] 방송 화면 그림 주소는 live-status에 없어서 live-detail에서 가져온다
    safe(getJson(`https://api.chzzk.naver.com/service/v3.2/channels/${C.chzzkId}/live-detail`)),
  ]);

  const now = Date.now();
  const today = kstDate(now);
  const out = { updatedAt: new Date(now).toISOString(), today, config: { cafeUrl: C.cafeUrl, chzzkId: C.chzzkId } };

  // 유튜브 최신 영상 (RSS, 쇼츠 제외) -> 추천영상 칸
  out.youtube = [...String(ytXml || '').matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
    const e = m[1]; const g = (re) => (e.match(re) || [])[1];
    return { id: g(/<yt:videoId>(.*?)<\/yt:videoId>/), title: (g(/<title>(.*?)<\/title>/) || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"), link: g(/<link rel="alternate" href="(.*?)"/), publishedAt: Date.parse(g(/<published>(.*?)<\/published>/)), views: +(g(/views="(\d+)"/) || 0) };
  }).filter((v) => v.id && !/\/shorts\//.test(v.link)).slice(0, 4);

  // 채널 / 팔로워
  const ch = channel?.content;
  if (ch) {
    const f = ch.followerCount;
    const step = f < 10000 ? 500 : 1000;
    out.channel = { name: ch.channelName, image: ch.channelImageUrl, followers: f, milestonePrev: Math.floor(f / step) * step, milestoneNext: (Math.floor(f / step) + 1) * step };
  }

  // 방송 상태
  const lv = live?.content;
  if (lv) {
    out.live = {
      on: lv.status === 'OPEN', title: lv.liveTitle, viewers: lv.concurrentUserCount,
      category: lv.liveCategoryValue, tags: lv.tags || [],
      openedAt: chzzkMs(lv.openDate), closedAt: chzzkMs(lv.closeDate),
      // [겨울판 14번 시험] 방송 중일 때만 값이 있다. 꺼져 있거나 연령 제한 방송이면 null. 주소 안의 {type}은 대문에서 144/270/360/480/720/1080 중 하나로 바꿔 쓴다
      image: (lv.status === 'OPEN' && liveDetail?.content?.liveImageUrl) || null,
    };
  }

  // 다시보기 + 방송 기록(잔디)
  const vids = (videos?.content?.data || []).filter((v) => v.videoType === 'REPLAY');
  out.vods = vids.slice(0, 3).map((v) => ({ no: v.videoNo, title: v.videoTitle, publishedAt: chzzkMs(v.publishDate), duration: v.duration, thumb: v.thumbnailImageUrl, views: v.readCount }));
  const log = {};
  for (const v of vids) {
    const startMs = chzzkMs(v.publishDate) - v.duration * 1000;
    const d = kstDate(startMs);
    const e = (log[d] ||= { hours: 0, no: v.videoNo, title: v.videoTitle });
    e.hours = Math.round((e.hours + v.duration / 3600) * 10) / 10;
  }
  out.streamLog = log;

  // 일정표: 오늘이 들어있는 주 + 다음 주(미리 올라온 경우)
  const parsed = (schedPosts || []).map((p) => ({ articleId: p.articleId, subject: p.subject, postedAt: p.writeDateTimestamp, ...parseSchedule(p.subject, p.summary, p.writeDateTimestamp) }));
  out.schedule = {
    current: parsed.find((s) => s.start <= today && today <= s.end) || null,
    upcoming: parsed.find((s) => s.start > today) || null,
    latest: parsed[0] || null,
  };
  // 날짜별로 일정표에 적혀 있던 내용. 달력이 "그날 한 것"으로 보여 준다.
  // (치지직 다시보기의 분류는 거의 다 talk이고 챕터도 없어서, 무슨 게임을 했는지는 일정표에서만 알 수 있다)
  // 같은 날이 두 글에 있으면 나중에 쓴 글이 이긴다. 쉬는 날은 넣지 않는다
  const dayPlan = {};
  for (const s of [...parsed].reverse()) for (const d of s.days) { if (d.off || !d.title) delete dayPlan[d.date]; else dayPlan[d.date] = d.title; }
  out.dayPlan = dayPlan;
  // 이번 주 '예쁜 일정표' (자유 게시판). 첨부 이미지 이름(하구일정표_1130~1206)으로 어느 주인지 맞춤
  const wk = out.schedule.current || out.schedule.latest;
  out.schedule.pretty = wk ? await safe(findPrettySchedule(C, wk)) : null;

  const art = (a) => ({ id: a.articleId, title: a.subject, writer: a.writerInfo?.nickName, at: a.writeDateTimestamp, comments: a.commentCount, img: a.representImage || null });
  out.notices = (notices || []).slice(0, 3).map(art);
  // 오늘 방송 시간: 공지사항 + 일기장의 하구 글
  const mineP = (list, board) => (list || []).filter((a) => a.writerInfo?.memberKey === C.ownerKey).map((a) => ({ id: a.articleId, title: a.subject, summary: a.summary || '', at: a.writeDateTimestamp, board }));
  out.todayCall = todayCall([...mineP(notices, '공지'), ...mineP(diary, '일기장')], today);
  // 날짜 꼬리표(굿즈 판매 등)가 이어 줄 공지를 찾는 데 쓴다. 최신 공지 세 개에서 밀려나도 찾을 수 있게 제목만 조금 더 준다
  out.noticeIndex = (notices || []).slice(0, 10).map((x) => ({ id: x.articleId, title: x.subject }));
  out.diary = (diary || []).filter((a) => a.writerInfo?.memberKey === C.ownerKey).slice(0, 5).map(art);
  out.fanart = (fanart || []).filter((a) => a.representImage && !/^AI\b|AI\)|\bai\b/i.test(a.subject)).slice(0, 11).map(art);
  // 굿즈 탭: 판매 중이거나 곧 시작하는 굿즈 공지가 있을 때만
  out.goods = null;
  const gPost = (notices || []).find((a) => a.writerInfo?.memberKey === C.ownerKey && /굿즈/.test(a.subject));
  if (gPost) {
    const body = await safe(getJson(`https://apis.naver.com/cafe-web/cafe-articleapi/v2.1/cafes/${C.cafeId}/articles/${gPost.articleId}?useCafeId=true`));
    const g = body?.result?.article ? parseGoods(body.result.article, now) : null;
    const endOk = g?.end ? today <= g.end : now - gPost.writeDateTimestamp < 21 * 864e5; // 기간을 못 읽으면 글 쓴 뒤 3주까지
    if (g && endOk) out.goods = { id: gPost.articleId, title: gPost.subject, poster: (g.images[0] || gPost.representImage || '').split('?')[0] || null, ...g };
  }
  // 카페 소식 왼쪽: 하구 글 (공지사항 2 + 방송 일정표 1 + 일기장 5), 세 게시판이 항상 다 들어가게
  const mineOf = (list) => (list || []).filter((a) => a.writerInfo?.memberKey === C.ownerKey);
  const pick = (list, n, menu) => mineOf(list).slice(0, n).map((a) => ({ id: a.articleId, title: a.subject, menu, at: a.writeDateTimestamp, comments: a.commentCount }));
  out.hagu = [...pick(notices, 2, '공지사항'), ...pick(schedPosts, 1, '방송 일정표'), ...pick(diary, 5, '일기장')];
  return out;
}
