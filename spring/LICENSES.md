# 쓴 글꼴, 그림과 라이선스 (봄판)

확인한 날: 글꼴 2026-12-06, 그림 2026-12-07. 글꼴은 저작권자가 올린 라이선스 원문을 직접 읽고 적었다. AI로 뽑은 그림(조랭이, 탭 아이콘)은 맨 아래에 따로 적었다. 글꼴과 모델은 겨울판(`gate-winter/`)과 같다.

## 글꼴

| 글꼴 | 어디에 쓰나 | 저작권 표시 | 라이선스 |
|---|---|---|---|
| **Bagel Fat One** (굵기 400) | 우리가 정한 큰 글자. 「조어게인」, ON AIR, 쪽 제목, 요일, "내일" 같은 큰 문구 | Copyright 2022 The Bagel Fat Project Authors (https://github.com/JAMO-TYPEFACE/BagelFat). 만든 이: Kyungwon Kim, JAMO | SIL Open Font License 1.1 |
| **Pretendard** (굵기 100~900) | 그 밖의 모든 글자. 방송 제목, 일정, 글 제목처럼 자동으로 들어오는 글 포함 | Copyright (c) 2021, Kil Hyung-jin (https://github.com/orioncactus/pretendard), with Reserved Font Name Pretendard. | SIL Open Font License 1.1 |

불러오는 주소 (`index.html`의 `<head>`)
- Bagel Fat One: `https://fonts.googleapis.com/css2?family=Bagel+Fat+One&display=swap` (구글 폰트)
- Pretendard: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css` (jsDelivr, 1.3.9판)

라이선스 원문
- Bagel Fat One: https://raw.githubusercontent.com/google/fonts/main/ofl/bagelfatone/OFL.txt
- Pretendard: https://raw.githubusercontent.com/orioncactus/pretendard/v1.3.9/LICENSE

글꼴을 못 불러오면 보는 사람 기기에 깔린 글꼴(맑은 고딕 등)로 보인다. 그 글꼴은 우리가 나눠 주는 것이 아니어서 따로 챙길 라이선스가 없다.

## SIL OFL 1.1 요약

- 된다: 개인·상업적 이용, 웹 글꼴로 불러 쓰기, 고치기, 다시 나눠 주기.
- 안 된다: 글꼴 파일만 따로 파는 것.
- 조건
  - 글꼴 파일을 직접 나눠 줄 때는 저작권 표시와 라이선스 원문을 같이 넣는다.
  - 고친 글꼴은 같은 라이선스로만 내놓을 수 있다.
  - Pretendard를 고친 글꼴에는 "Pretendard"라는 이름을 쓸 수 없다. (Bagel Fat One에는 이름 제한이 적혀 있지 않다.)

## 이 대문에서 지키는 방식

- 글꼴 파일을 고치지 않았고, 이 폴더에 넣지도 않았다. 위 두 주소에서 그대로 불러온다. 그래서 지금은 같이 넣어야 할 라이선스 파일이 없다.
- 나중에 글꼴 파일을 이 폴더에 넣어 직접 내보내게 바꾸면, 위 원문 두 개를 글꼴 파일 옆에 같이 넣는다.
- Bagel Fat One에는 한글이 자주 쓰는 글자만 들어 있다. 그래서 우리가 정한 문구에만 쓰고, 없는 글자는 Pretendard로 보인다.
- 글꼴을 바꾸거나 더할 때는 이 문서에 먼저 적는다. 눈누(noonnu.cc) 글꼴은 글꼴마다 조건이 달라서, 저작권자 원문을 확인한 것만 쓴다.

## 글꼴 말고 쓴 것

| 무엇 | 어디서 왔나 |
|---|---|
| 하구 그림 (`assets/haku.png`) | 지금 대문(johagu-gate)의 대표 그림에서 하구만 오려 냈다. 그림의 권리는 원래 그림의 것을 따른다. 겨울판과 같은 파일이다 |
| 조랭이, 탭 아이콘 (`assets/jr-*.webp`, `assets/favicon.png`) | 하구가 그린 조랭이로 그림체를 학습시킨 뒤, 그림 생성 AI로 새로 뽑고 손봤다. 아래 「AI로 뽑은 그림」에 적었다 |
| 지구, 깃발, 풀밭 언덕과 들꽃, 흩날리는 꽃잎, 칸에 얹힌 벚꽃, 벚꽃 가지, 새싹, 아이콘 | 이 대문을 만들면서 코드(SVG와 CSS)로 직접 그렸다. 바깥의 그림이나 아이콘 묶음은 쓰지 않았다 |
| 방송 화면, 다시보기·유튜브·팬아트 그림 | 치지직, 유튜브, 네이버 카페가 주는 주소를 그때그때 불러와 보여 주고, 누르면 그 글이나 영상으로 간다. 지금 대문과 같은 방식이고, 따로 저장해 두지 않는다 |
| 코드 | 데이터를 모으는 부분(`api/`)은 지금 대문의 것을 옮겼고, 나머지는 새로 썼다. 바깥 라이브러리는 쓰지 않았다 |
| 예시 데이터 (`sample-data.js`) | 겨울판의 실데이터 스냅샷(2026-12-04)에서 날짜만 20주 뒤(2027-04-23)로 옮긴 것이다. 미리보기에만 쓰고, 올리면 실제 소식으로 바뀐다 |

## AI로 뽑은 그림 (조랭이, 탭 아이콘)

만든 날: 봄 그림 2026-12-07, 겨울판에서 가져온 그림 2026-12-06 ~ 12-07. 확인한 날: 2026-12-07.

대상: `assets/jr-*.webp` 14장, `assets/favicon.png`.

- 봄에 새로 뽑은 것 9장: `jr-crown`, `jr-pinwheel`, `jr-water`, `jr-butterfly`, `jr-tulip`, `jr-bouquet`, `jr-petals`, `jr-grassnap`, `jr-dango`. 탭 아이콘은 `jr-crown`의 머리다.
- 겨울판에서 그대로 가져온 것 5장: `jr-glow`, `jr-glow2`, `jr-cheer`, `jr-nap`, `jr-doze` (철을 타지 않는 자세).

### 어떻게 만들었나

- 하구가 직접 그린 조랭이 그림 17장으로 그림체를 학습시킨 다음(로라), 그 그림체로 새 자세의 조랭이를 뽑았다. 하구의 그림을 오려 붙이거나 밑그림으로 깔고 덧그린 것이 아니다.
- 도구: 내 컴퓨터에서 돌린 ComfyUI. 기본 모델은 `waiIllustriousSDXL_v160`이다. 내려받거나 새로 설치한 것은 없다.
- 학습: 겨울판을 만들 때 한 번 했고(rank 16, 900걸음), 봄판은 그 로라를 그대로 썼다. 다시 학습하지 않았다.
- 뽑기: 로라 세기 1.0, 768×768, 24단계, cfg 5, euler_ancestral, 시드 41·42. 자세와 소품(화관, 바람개비, 물뿌리개, 나비, 튤립, 꽃, 꽃잎, 경단)은 글로만 적어 넣었다. 10가지 자세를 2장씩 20장 뽑아 9장을 골랐다.
- 뽑은 뒤 손본 것: 배경을 지우고 흰 테두리를 둘렀다. 눈썹이 빠진 4장(`jr-butterfly`, `jr-tulip`, `jr-petals`, `jr-grassnap`)에는 눈썹을 그려 넣었다. 폭 250~300px의 WebP로 줄였다.
- 그림마다의 설정과 손본 내용은 `gate-spring-art/joraeng/`에 있다(그 폴더의 `README.md`). 겨울판에서 가져온 5장과 학습에 쓴 그림은 `gate-winter-art/joraeng-new/`에 있다.
- 학습한 로라 파일(약 98MB)은 내 컴퓨터에만 있다. 이 대문에 들어 있지 않고, 나눠 주지 않는다.

### 올리기 전에 꼭 할 일

- **하구의 허락을 받는다.** 조랭이는 조하구와 팬카페의 캐릭터이고, 이 그림들은 하구의 그림을 학습 재료로 써서 하구의 그림체를 따라 뽑은 것이다. 대문을 실제로 올리기 전에 "하구의 그림으로 그림체를 학습시켜 AI로 뽑은 조랭이"라는 점을 하구에게 알리고 허락을 받는다. 허락이 없으면 이 그림들은 쓰지 않는다.
- 팬카페에 AI 그림에 대한 규칙이 있으면 그 규칙을 먼저 따른다.

### 모델 라이선스

읽은 곳(2026-12-06): Fair AI Public License 1.0-SD 원문 https://freedevproject.org/faipl-1.0-sd/ , Illustrious XL 모델 카드 https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0

- 기본 모델의 뿌리인 Illustrious XL(v0.1)은 Fair AI Public License 1.0-SD로 나왔다.
- 뽑은 그림: 라이선스 원문은 모델이 만든 결과물을 라이선스의 대상에서 빼고, 만든 사람들이 결과물에 권리를 주장하지 않는다고 적었다. 모델 카드도 결과물을 올리고 퍼뜨리는 것을 막지 않는다고 적었다. 두 곳 모두 그림에 출처를 적으라는 조건은 없고, 해롭거나 불법인 쓰임을 금지하는 조항이 있다. 모델 카드는 뽑을 때 쓴 설정을 공개해 달라고 부탁한다(조건은 아니다). 설정은 이 문서와 `gate-spring-art/joraeng/jobs/`, `gate-spring-art/joraeng/generated/meta-s.json`에 적어 두었다.
- 학습한 로라: 라이선스 원문은 학습을 모델을 고친 것으로 본다. 고친 것을 남에게 줄 때는 같은 라이선스로 주고 소스를 같이 줘야 한다. 모델 카드는 더 넓게, 파생 모델의 내용을 공개하고 파생물도 열어 두라고 적었다(나눠 줄 때만이라고 한정하지 않았다). 두 글이 딱 맞지는 않는다. 우리는 로라를 나눠 주지 않고, 무엇으로 어떻게 학습했는지를 겨울판 기록에 적어 두었다. 로라를 올리거나 남에게 주게 되면 원문을 다시 확인한다. 하구의 그림으로 학습한 것이라 그때는 하구의 허락도 따로 필요하다.
- 모델 카드는 닫아 둔 파생 모델로 돈을 버는 것을 말린다. 뽑은 그림에 대한 말은 아니다.
- **확인하지 못한 것**: 실제로 쓴 파일은 Illustrious를 바탕으로 한 파생 모델 WAI-illustrious-SDXL v16이다. 이 모델을 나눠 주는 곳(Civitai)의 글은 자동으로 열리지 않아서, 거기에 따로 걸린 조건(상업적 이용, 출처 표시, 파생 모델 등)을 읽지 못했다. 올리기 전에 사람이 직접 열어 확인한다.
- 법률 검토가 아니다. 읽은 글을 옮겨 적은 것이다.
