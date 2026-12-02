// 조어게인 대문 데이터 수집기
// 사람이 입력하는 데이터 없음. 전부 치지직/네이버 카페 공개 API에서 자동으로 가져옴.

export const CONFIG = {
  chzzkId: 'c9e23f9b2d858601ac5f20f46634cce2',
  cafeId: 31662361,
  cafeUrl: 'johagu',
  youtubeId: 'UC8UQ9kChbutfU0JRWci6Zsg', // @Johagu
  menus: { notice: 4, schedule: 16, diary: 5, fanart: 10 },
  owner: '조하구',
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
  return {
    start: new Date(start).toISOString().slice(0, 10),
    end: new Date(start + 6 * 864e5).toISOString().slice(0, 10),
    defaultTime,
    notes: notes.slice(0, 6),
    days: days.map((d) => {
      const raw = d.text;
      const off = /@휴방@/.test(raw) || /^-?\s*(휴방|휴)(\s|$|-|\()/.test(raw);
      const t = raw.match(timeRe);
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
        off, time: t ? t[0] : null, tags,
      };
    }),
  };
}

// ---------- 전체 수집 ----------
export async function buildGate() {
  const C = CONFIG;
  const [channel, live, videos, schedPosts, notices, diary, fanart, ytXml] = await Promise.all([
    safe(getJson(`https://api.chzzk.naver.com/service/v1/channels/${C.chzzkId}`)),
    safe(getJson(`https://api.chzzk.naver.com/polling/v2/channels/${C.chzzkId}/live-status`)),
    safe(getJson(`https://api.chzzk.naver.com/service/v1/channels/${C.chzzkId}/videos?sortType=LATEST&pagingType=PAGE&page=0&size=50`)),
    safe(board(C.menus.schedule, 4)),
    safe(board(C.menus.notice, 10)),
    safe(board(C.menus.diary, 30)),
    safe(board(C.menus.fanart, 24)),
    safe(fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${C.youtubeId}`).then((r) => (r.ok ? r.text() : null))),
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

  const art = (a) => ({ id: a.articleId, title: a.subject, writer: a.writerInfo?.nickName, at: a.writeDateTimestamp, comments: a.commentCount, img: a.representImage || null });
  out.notices = (notices || []).slice(0, 3).map(art);
  out.diary = (diary || []).filter((a) => a.writerInfo?.memberKey === C.ownerKey).slice(0, 5).map(art);
  out.fanart = (fanart || []).filter((a) => a.representImage && !/^AI\b|AI\)|\bai\b/i.test(a.subject)).slice(0, 11).map(art);
  // 카페 소식 왼쪽: 하구 글 (공지사항 2 + 방송 일정표 1 + 일기장 5), 세 게시판이 항상 다 들어가게
  const mineOf = (list) => (list || []).filter((a) => a.writerInfo?.memberKey === C.ownerKey);
  const pick = (list, n, menu) => mineOf(list).slice(0, n).map((a) => ({ id: a.articleId, title: a.subject, menu, at: a.writeDateTimestamp, comments: a.commentCount }));
  out.hagu = [...pick(notices, 2, '공지사항'), ...pick(schedPosts, 1, '방송 일정표'), ...pick(diary, 5, '일기장')];
  return out;
}
