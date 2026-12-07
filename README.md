# 트립베리 (Tripberry) — 사이트 인수인계 문서

> 해외 여행지 **안전 · 날씨 · 가이드**를 한곳에서 보여 주는 사이트  
> 주소: https://tripberry.kr (예전 주소 romingo.pages.dev 도 열림)  ·  저장소: https://github.com/bsowon88-design/romingo  
> 마지막 정리: 2026-11-26 · 예전 이름 "로밍고(romingo)" — 저장소·폴더·Cloudflare Pages 프로젝트 이름은 예전 이름 그대로예요. 도메인 tripberry.kr 은 가비아에서 사고(2026-11-26), 네임서버를 Cloudflare(ivy/noah.ns.cloudflare.com)로 옮겨 Pages 에 tripberry.kr·www.tripberry.kr 을 붙였어요. 주소를 또 바꾸려면 src/site.js 의 SITE_URL 한 줄만 고치면 돼요.

이 문서 하나로 사이트가 **무엇을 보여 주는지**, **어떻게 자동으로 돌아가는지**, **어떻게 고치는지**를 알 수 있게 정리했어요.  
비밀번호·인증키 값은 이 문서에 없어요. 어디서 새로 받아서 어디에 넣는지만 적었어요.

---

## ⛔ 12/7 운영 일시 중단 — 자동 작업 전부 끔 · 사이트 점검 화면

**왜**: GitHub 계정 전체 Actions 무료분이 12/7에 바닥남(romingo 12월 $1.58). 트립베리는 운영 보류라 자동 작업을 0으로.

**끈 것 (GitHub Actions, 파일은 그대로 · disable 만)**

| 작업 | 파일 | id |
|---|---|---|
| 재난 자료 자동 수집 | collect.yml | 428693194 |
| 페이스북 자동 게시 | facebook.yml | 431690715 |
| 인스타그램 자동 게시 | instagram.yml | 431655914 |
| 스레드 자동 게시 | threads.yml | 431517070 |
| 검색엔진 알림 IndexNow | indexnow.yml | 433875453 |

- 끄기: `gh api -X PUT repos/bsowon88-design/romingo/actions/workflows/<id>/disable`
- **다시 켜기**: `gh api -X PUT repos/bsowon88-design/romingo/actions/workflows/<id>/enable` (5개 모두). 화면으로는 https://github.com/bsowon88-design/romingo/actions 에서 작업 고르기 → 오른쪽 위 `Enable workflow`.
- 스레드 토큰(THREADS_TOKEN)은 실행할 때만 연장되므로, 오래 쉬었다 켜면 60일 기한이 지났을 수 있음 → 새로 만들어 넣기.

**사이트**: `functions/_middleware.js` 가 모든 주소(romingo.pages.dev 포함)에 '점검 중' 화면을 503 + noindex 로 보여 줌. **다시 열 때는 이 파일을 지우고 push**(빌드 1번).

## 목차

1. [한눈에 보기](#1-한눈에-보기)
2. [화면(페이지) 구성](#2-화면페이지-구성)
3. [필요한 계정과 키](#3-필요한-계정과-키)
4. [자동 수집 — 어떻게 돌아가나](#4-자동-수집--어떻게-돌아가나)
5. [파일 구조](#5-파일-구조)
6. [자주 하는 작업](#6-자주-하는-작업)
7. [처음부터 다시 세울 때 (사이트 이전)](#7-처음부터-다시-세울-때-사이트-이전)
8. [정한 규칙과 이유](#8-정한-규칙과-이유)
9. [출처 표시와 라이선스](#9-출처-표시와-라이선스)
10. [남은 일](#10-남은-일)
11. [문제가 생겼을 때](#11-문제가-생겼을-때)

---

## 1. 한눈에 보기

| 항목 | 내용 |
|---|---|
| 사이트 종류 | 정적 사이트 (서버·데이터베이스 없음) |
| 만든 도구 | [Astro](https://astro.build) 5 |
| 사이트 올리는 곳 | Cloudflare Pages (무료) |
| 코드 보관 | GitHub (무료) |
| 자동 수집 | GitHub Actions — 1시간마다 공식 자료를 받아 저장 (무료) |
| 운영비 | 0원 (도메인을 사면 도메인 값만) |
| 다루는 범위 | 나라 20곳, 도시 55곳, 여행가이드 22곳 |
| 회원가입·로그인 | 없음 ("나의 여행"은 방문자 브라우저에만 저장) |

**돌아가는 흐름**

```
공식 자료(USGS·GDACS·외교부·한국은행·공항·NASA·노르웨이 기상청·Unsplash)
        │  1시간마다
        ▼
GitHub Actions (scripts/collect.mjs)
        │  바뀐 게 있으면 저장소에 저장
        ├─ src/data/archive/*.json  ──▶  Cloudflare가 사이트를 다시 만듦
        └─ live/*.json (운항·예보)   ──▶  사이트를 다시 만들지 않고 화면이 바로 불러옴
```

---

## 2. 화면(페이지) 구성

**맨 위 메뉴**: 인기 도시 · 나라별 · 날씨 · 안전 정보 · 환율 + (오른쪽) 검색 · 나의 여행 · 공유하기  
폰에서는 두 줄이에요. 윗줄에 로고와 버튼, 아랫줄에 메뉴 5개. 로고를 누르면 홈으로 가요.

| 주소 | 페이지 | 내용 |
|---|---|---|
| `/` | 홈 | 검색창, 재난 소식, 사진 슬라이드, 인기 여행지, 이번 주 인기 도시, 도구(나의 여행·비교·지도), 여행가이드, 외교부 소식 |
| `/popular/` | 인기 도시 | 인천·김포·김해·제주 출발 국제선 편수 순위 (앞으로 7일, 지난주와 비교) |
| `/country/` | 나라별 | 나라 카드 + 외교부 여행경보 단계 필터 |
| `/country/나라/` | 나라 모아보기 | 여행가이드 → 재난·외교부 요약 → 시차·환율·전압 → 이번 달 날씨 → 공휴일·연휴 → 안전 소식 → 긴급 연락처 |
| `/country/나라/guide/` · `safety/` · `weather/` · `info/` | 나라 탭 | 여행가이드 / 안전(외교부 경보, 도시별 안전, 지진·재난) / 날씨 / 환율·긴급 |
| `/guide/도시/` | 여행가이드 | 관광지 사진 → 공식 홍보영상 → 날씨 예보(9일) → 도시 안전 현황 → 숙소 위치 → 공항 이동 → 교통 → 일정 → 돈·인터넷 → 주의할 점 |
| `/weather/도시/` · `/weather/도시/달/` | 날씨 | 9일 예보 + 월별 평균 기온·비, 여행하기 좋은 달, 옷차림 |
| `/safety/` | 안전 정보 | 외교부 여행경보 단계별 나라, 경보 조정 소식, 재난 경보, 실시간 지진 |
| `/map/` | 안전 지도 | 최근 30일 지진·재난 경보를 지도에 표시, 나라 색 = 외교부 단계 |
| `/compare/` | 여행지 비교 | 두 도시의 날씨·비행시간·시차·안전·환율·오늘 운항 |
| `/my/` | 나의 여행 | 도시·날짜 저장 → D-day, 안전, 기간 날씨, 환율, 운항, 현지 공휴일 (검색엔진 제외) |
| `/rates/` | 환율 | 한국은행 환율 + 계산기 |
| `/quakes/` · `/disasters/` · `/quake/번호/` | 지진·재난 | 목록과 큰 지진 상세 |
| `/about/` · `/privacy/` · `/credits/` | 소개 · 개인정보 · 사진 출처 | |
| `/sitemap.xml` · `/robots.txt` | 검색엔진용 | 자동 생성 |

**표시 규칙**
- 재난 배지: **평온 · 주의 · 경보** (자연재난 기준). "안전"이라는 말은 일부러 쓰지 않아요.
- 도시 안전: 도시 반경 300km 안 최근 30일 지진(규모 4.5 이상), 근처 태풍(800km)·홍수(300km)·화산(150km) 경보
- 외교부 경보는 나라 단위 자료라서 "일부 지역 3단계"처럼 보여 주고 지역 확인을 안내해요.

---

### 국내여행 (2026-11-26 1차)

| 주소 | 내용 |
|---|---|
| `/domestic/` | 국내 첫 화면 — 이번 주말 축제, 16개 시도 주말 날씨, 지역별 여행, 계절 추천, 다가오는 축제 |
| `/domestic/festival/` | 전국 축제 달력 — 이번 주말·지금·달별 + 지역으로 좁히기 (화면에서 바로 거름) |
| `/domestic/festival/아이디/` | 축제 상세 (기간·장소·요금·소개·근처 가볼 곳·날씨) |
| `/domestic/지역/` | 시도 페이지 (seoul, gyeonggi, gangwon …) — 9일 예보, 축제, 가볼 만한 곳(종류·시군 고르기) |
| `/domestic/place/아이디/` | 관광지 상세 |

- 자료: 한국관광공사 TourAPI (`scripts/tour.mjs`). 축제 6시간마다, 관광지 하루 한 번, **상세 설명은 하루 최대 500회 호출로 며칠에 걸쳐 조금씩** (`archive/kr-detail.json`).
- 관광지 1만 5천여 곳 중 사이트에 싣는 곳은 `src/data/kr-pick.js` 가 고름 — 분류별 점수 + 이름(유네스코·국립공원·출렁다리 등), 시·군마다 최대 13곳, 같은 종류는 먼저 4곳까지. 약 2천 곳.
- 소개 글을 아직 못 받은 상세 페이지는 검색엔진에 싣지 않음(noindex, 사이트맵에서도 뺌). 받으면 자동으로 실림.
- **인기 순위**: 한국관광공사 '관광지별 연관 관광지 정보'(TarRlteTarService1, 티맵 이동 자료, 같은 DATA_GO_KR_KEY — 2026-11-26 활용신청) 를 `scripts/rlte.mjs` 가 하루 한 번(최대 700회) 받아 시·군·구마다 많이 찾는 곳 순위를 `archive/kr-popular.json` 에 모음. 한 달에 한 번 새로 셈. 순위에 든 곳은 고를 때 점수를 더 받음.
- 2026년 광주·전남이 합쳐져 지역 코드 12 '전남광주통합특별시' 하나로 옴 → 화면에서는 '전남·광주'.
- 시도별 날씨는 `src/data/kr-regions.js` 의 기준 지점(강원=강릉, 경북=경주, 경남=통영 등)으로 노르웨이 기상청 예보를 받음.

## 3. 필요한 계정과 키

| 서비스 | 용도 | 받는 곳 | 넣는 곳 |
|---|---|---|---|
| GitHub | 코드 보관 + 자동 수집 | github.com | — |
| Cloudflare | 사이트 올리기 | dash.cloudflare.com → Workers & Pages | 키 없음 |
| 공공데이터포털 | 외교부 여행경보 · 인천공항 · 한국공항공사 | data.go.kr (회원가입 → 활용신청) | GitHub Secret `DATA_GO_KR_KEY` |
| 한국은행 ECOS | 환율 | ecos.bok.or.kr (인증키 신청) | GitHub Secret `ECOS_KEY` |
| Unsplash | 나라·도시·관광지 사진 | unsplash.com/developers (앱 만들기 → Access Key) | GitHub Secret `UNSPLASH_KEY` |

**공공데이터포털에서 활용신청해야 하는 API (모두 같은 키 하나로 씀)**
- 외교부_국가·지역별 여행경보 (TravelAlarmService2)
- 외교부_국가별 여행경보 조정 이력 (CountryHistoryService2)
- 인천국제공항공사_항공기 운항 현황 상세 조회 (출발편)
- 한국공항공사_실시간 항공기 운항정보 조회_GW (김포·김해·제주 출발)

**키 넣는 법 (GitHub Secrets)**  
저장소 → Settings → Secrets and variables → Actions → **New repository secret** → 이름(`DATA_GO_KR_KEY` 등)과 값 입력 → Add secret

> ⚠️ 키는 GitHub Secrets에만 넣어요. 코드, 채팅, 캡처에 키가 보이면 그 키는 버리고 새로 받으세요.  
> Cloudflare에는 비밀 키를 넣지 않아요.

**키가 필요 없는 자료**: USGS 지진, GDACS 재난, NASA POWER 기후, 노르웨이 기상청 예보, 유튜브 퍼가기

---

## 4. 자동 수집 — 어떻게 돌아가나

설정 파일: `.github/workflows/collect.yml` — **매시 7분**에 실행 (수동 실행도 가능)

| 자료 | 출처 | 주기 | 저장 파일 | 담당 코드 |
|---|---|---|---|---|
| 지진 (규모 5 이상 보관) | 미국 지질조사국 USGS | 매시 | `src/data/archive/quakes.json` | `collect.mjs` |
| 재난 경보 (태풍·홍수·화산 등) | 국제재난경보 GDACS | 매시 | `archive/disasters.json` | `collect.mjs` |
| 외교부 여행경보 · 조정 소식 | 공공데이터포털 | 매시 | `archive/alarms.json`, `adjusts.json` | `mofa.mjs` |
| 환율 | 한국은행 ECOS | 매시 | `archive/rates.json` | `ecos.mjs` |
| 월별 기후 (10년 평균) | NASA POWER | 없는 도시만 1번 | `archive/climate.json` | `climate.mjs` |
| 인기 도시 (D-3 ~ D+6 출발편) | 인천국제공항공사 + 한국공항공사 | 하루 1번 | `archive/popular.json` | `icn.mjs` |
| 대표 사진 | Unsplash | 매시 20장씩 (없는 것만) | `archive/photos.json` | `photos.mjs` |
| 오늘 운항 현황 (편수·결항·지연) | 인천국제공항공사 + 한국공항공사 | 매시 | `live/flights.json` | `icn.mjs` |
| 9일 날씨 예보 | 노르웨이 기상청 MET Norway | 3시간마다 | `live/forecast.json` | `forecast.mjs` |
| 현지 공휴일 | `date-holidays` 패키지 (바깥 연결 없음) | 사이트 만들 때 계산 | — | `src/data/holidays.js` |

**두 종류의 저장**
- `src/data/archive/` 가 바뀌면 커밋 → **Cloudflare가 사이트를 다시 만들어요** (1~2분).
- `live/` 만 바뀌면 커밋 메시지에 `[skip ci]` → **사이트는 다시 안 만들고**, 화면이 `raw.githubusercontent.com` 에서 바로 불러와요. (Cloudflare 무료 빌드 횟수 절약)

**자료를 못 받으면**
- 지난 자료(보관함)로 그대로 보여 주고, 화면에 "⏳ 자료 확인 중 · 지난 자료로 보여 줘요"가 떠요.
- 운항·예보를 못 받으면 그 칸만 "확인 중"으로 보여요.

**수동 실행**: 저장소 → Actions → 재난 자료 자동 수집 → **Run workflow**  
실행 기록: Actions → 맨 위 실행 → collect → 공식 데이터 모으기

---

## 5. 파일 구조

```
romingo/
├─ .github/workflows/collect.yml   자동 수집 설정 (매시 7분)
├─ astro.config.mjs                Astro 설정
├─ package.json                    사용하는 패키지
├─ live/                           자주 바뀌는 자료 (운항·예보) — 봇이 씀
├─ public/                         그대로 올라가는 파일
│  ├─ og.png                       카톡·SNS 공유 그림 (1200×630)
│  ├─ logo-512.png, apple-touch-icon.png, favicon-*.png
│  └─ flags/                       국기 (빌드 때 자동 복사, 저장소에 없음)
├─ scripts/                        자동 수집 코드 (GitHub Actions에서 실행)
│  ├─ collect.mjs                  전체 순서
│  ├─ mofa.mjs  ecos.mjs  climate.mjs  icn.mjs  forecast.mjs  photos.mjs
│  └─ flags.mjs                    국기 그림 복사
└─ src/
   ├─ site.js                      사이트 이름·문구·주소 (SITE_URL)
   ├─ layouts/Base.astro           모든 페이지 공통 (머리글·메뉴·검색·바닥글·공유)
   ├─ components/                  화면 조각
   │  ├─ CountryShell.astro        나라 페이지 머리 + 탭
   │  ├─ CitySafety.astro          도시 안전 현황
   │  ├─ Forecast.astro            9일 예보
   │  ├─ CityVideo.astro           공식 홍보영상
   │  ├─ HolidayBox.astro          공휴일·연휴
   │  ├─ Updated.astro             갱신 시각 표시
   │  └─ (CountryCard, HeroSlider, PhotoSlider, Icon, Flag …)
   ├─ data/                        자료와 계산
   │  ├─ countries.js              나라 20곳 (시차·통화·전압·긴급번호·비행시간 등)
   │  ├─ cities.js                 도시 55곳 (좌표 포함)
   │  ├─ guides.js                 여행가이드 22곳 내용
   │  ├─ videos.js                 도시별 공식 홍보영상 (유튜브 ID)
   │  ├─ photo-pick.js             자동 사진이 마음에 안 들 때 바꾸기
   │  ├─ airports.js               공항 코드 → 도시
   │  ├─ load.js                   보관함 + 실시간 자료 합치기, 나라 상태
   │  ├─ near.js                   도시 기준 안전 (거리 계산)
   │  ├─ weather.js                여행 점수·비·옷차림 규칙
   │  ├─ holidays.js               공휴일·연휴 (이름 한국어 변환표 포함)
   │  ├─ popular.js · tripdata.js · mapdata.js · search.js · photos.js · place.js · normalize.js
   │  └─ archive/*.json            봇이 채우는 실제 자료 — 손으로 고치지 말 것
   ├─ scripts/live.ts              화면에서 운항·예보 불러오기
   └─ pages/                       주소별 페이지 (2번 표 참고)
```

---

## 6. 자주 하는 작업

모든 작업은 파일을 고친 뒤 **올리기**로 끝나요.

```
git pull
git add -A
git commit -m "무엇을 바꿨는지"
git push
```
1~2분 뒤 사이트에 반영돼요.

### 여행가이드 추가
1. 도시가 `src/data/cities.js` 에 없으면 추가: `{ slug: 'nagoya', photoQ: 'Nagoya Castle', ko: '나고야', country: 'japan', lat: 35.18, lon: 136.91 }`
2. 공항 코드가 `src/data/airports.js` 에 도시로 연결돼 있는지 확인 (예: `NGO: ['nagoya', '나고야', 'jp']`)
3. `src/data/guides.js` 에 다른 가이드와 같은 모양으로 추가 (spots 5개의 `q` 는 사진 검색어, 영어)
4. 올리면 사진·기후는 자동 수집이 채워요. 빨리 채우려면 Run workflow 몇 번.
- 가격·시간표처럼 자주 바뀌는 건 넣지 않아요. 고친 날짜(`updated`)를 바꿔 주세요.

### 공식 홍보영상 추가·교체
`src/data/videos.js` 에 `도시slug: { id: '유튜브ID', by: '출처 이름' }`  
- 관광청·시청 **공식 채널** 영상만 넣어요.
- 퍼가기 허용 확인: `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=유튜브ID&format=json` 이 열리면 OK
- 영상이 지워지면 화면에서 자동으로 숨겨져요.

### 대표 사진 바꾸기
`src/data/photo-pick.js` 에 `'city:osaka': 1` (두 번째 후보) 또는 Unsplash 사진 id를 적고, `src/data/archive/photos.json` 에서 그 항목을 지운 뒤 올리고 Run workflow.

### 나라 추가
`src/data/countries.js` 에 다른 나라와 같은 모양으로 추가 (`iso2`, `iso3`, `keys`(지진 지명 영어), `tz`, `cur`(ECOS 통화코드) 등), 도시도 `cities.js` 에 추가.

### 키 바꾸기
GitHub → Settings → Secrets and variables → Actions → 해당 이름 옆 연필 → 새 값 → Update

### 도메인 연결 (아직 안 함)
1. 도메인 구입 (예: 가비아)
2. Cloudflare → Pages 프로젝트 → **Custom domains** → 도메인 추가 → 안내대로 네임서버 변경
3. `src/site.js` 의 `SITE_URL` 을 새 주소로 바꾸고 올리기 (사이트맵·공유 그림 주소가 따라 바뀜)
4. 구글 서치콘솔·네이버 서치어드바이저에 등록 → `https://새주소/sitemap.xml` 제출
5. 카카오 공유 미리보기 초기화: https://developers.kakao.com/tool/debugger/sharing

---

## 7. 처음부터 다시 세울 때 (사이트 이전)

1. **GitHub**: 저장소를 새 주인 계정으로 넘기기 (Settings → Danger Zone → Transfer) 또는 복사
2. **GitHub Secrets** 3개 다시 넣기: `DATA_GO_KR_KEY`, `ECOS_KEY`, `UNSPLASH_KEY` (새 주인이 직접 받은 키)
3. **Actions 권한**: Settings → Actions → General → Workflow permissions → **Read and write** 선택
4. **Cloudflare Pages**: Workers & Pages → Create → Pages → GitHub 연결 → 저장소 선택
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
5. 저장소 주소가 바뀌면 `src/site.js` 의 `LIVE_BASE` (raw.githubusercontent.com 주소)와 `scripts/forecast.mjs` 의 User-Agent 주소를 새 주소로 바꾸기
6. Actions → Run workflow 한 번 → 사이트 확인

**내 컴퓨터에서 미리 보기** (선택): Node.js 22 설치 → 폴더에서 `npm install` → `npm run dev` → http://localhost:4321

---

## 8. 정한 규칙과 이유

- **자동으로 돌아가는 것만 넣는다.** 비자·입국 서류, 물가, 사기 유형, 현지 법률은 공식 자동 자료가 없어 사람이 계속 고쳐야 하고, 틀리면 신뢰를 잃어서 뺐어요.
- **추천하지 않고 보여 준다.** 인기 도시는 실제 출발편 수로만 정해요.
- **재난 배지에 "안전"이라는 말을 쓰지 않는다.** 재난이 없다고 치안까지 안전한 건 아니라서 "평온"을 써요.
- **"지금 가도 괜찮을까?" 같은 문구는 쓰지 않는다.** AI가 쓴 느낌이 나서요. 대표 문구는 "해외 여행지 안전 · 날씨 · 가이드".
- **날씨 예보는 9일.** 무료이면서 광고가 붙은 사이트에서도 쓸 수 있는 노르웨이 기상청 기준이에요. 그 뒤는 월별 평균.
- **비행시간(비교 화면)은 직선거리로 어림.** 화면에 그렇게 적어 뒀어요.
- **영상은 썸네일만 먼저 보여 주고 누르면 재생.** 페이지가 무거워지지 않게요. 새 창 없이 그 자리에서 재생돼요.
- **지도는 사이트를 만들 때 그림(SVG)으로 그린다.** 바깥 지도 서비스 사용료·약관 걱정이 없어요.
- **나의 여행은 로그인 없이 브라우저에만 저장.** 개인정보를 받지 않아요.
- **중국 춘절·국경절, 베트남 뗏**은 실제 연휴가 공식 공휴일보다 길어서 따로 안내 문구를 붙였어요.
- **문체 기준 (2026-11-26, 사이트·자동 게시·블로그 공통, 친근함 40% · 전문성 60%)**
  - 큰 제목·메인 문구는 명사로 끝맺기 (예 "국내·해외 여행 안전 · 날씨 · 가이드").
  - 도시 소개(가이드 intro)는 첫 문장을 명사로 끊고(예 "천 년 넘는 역사를 지닌 베트남의 수도."), 둘째 문장만 서술형. "~습니다. ~습니다."처럼 같은 끝맺음을 연달아 쓰지 않기.
  - 관광지·축제·도시 소개 = 합니다체 / 교통·숙소·꿀팁 = 해요체 / 안전·재난·입국 규정·주의사항 = 합니다체(명령은 "~하세요") / 사이트 안내·데이터 출처 = 합니다체 / 로딩·수집·상태·빈 화면 = 명사형("환율 자료 수집 중", "최근 한 달간 큰 변동 없음") / 버튼·메뉴 = 짧은 명사.
  - 이동 시간은 "~분쯤 걸려요", 거리와 소요 시간은 구분해서 씀.
  - 쓰지 않는 말: "~예요" 반복, "~정도예요", "~인 편이에요", "~인 거예요", "~한답니다", "~해 보세요!", "써요(→이용해요)", "닿아요(→도착해요)", "붙어요(→연결돼요)", "들어가요(→이용해요)", "줘요", "꽤", "잦습니다(→사례가 자주 발생합니다·~에 유의해야 합니다)", "무난해요", "숙소 값이 착해요(→숙박비가 저렴해요)", "다양한 매력을 선사합니다·특별한 경험을 제공합니다" 같은 추상 표현, "~하는 분"으로 끝나는 말.
  - 그대로 써도 되는 말: 있어요, 편해요, 많아요, 좋아요, 필요해요, 걸려요, 도착해요, 붐벼요, 확인하세요, 챙기세요.
  - 수치·소요 시간·갱신 주기·경보 단계·출처는 문체를 고칠 때도 바꾸지 않음. 새 가이드·자동 문구·AI 프롬프트에도 같은 기준을 적용.

---

### 대화방·작업자 운영 방식 (2026-11-30 정함)
- 사장님은 트립베리 **메인 대화**하고만 이야기한다. 다른 방으로 전달문을 옮겨 붙이지 않는다.
- 일 나누기는 메인의 Claude가 직접 한다. 기본은 Agent 도구의 백그라운드 작업자(개발·홍보·점검), 오래 걸리는 일은 1회용 예약 작업(`create_trigger` 의 `run_once_at`)으로 새 클라우드 대화에 맡긴다. 결과는 메인이 받아 사장님께 짧게 보고한다.
- 작업자 지시문에 반드시 넣을 것: 먼저 읽을 문서(트립베리 스킬 규칙, 이 README '정한 규칙', 문체 기준) / 맡은 파일 범위(다른 파일은 건드리지 않음) / 확인 안 된 정보·숫자·키·비밀번호 금지 / `src/data/archive/*.json` 등 봇 자료 덮어쓰기 금지 / 올리기 전 `git pull`, 데이터만 바꾸면 `[skip ci]` / 사장님께 직접 메시지 금지(결과는 메인에 돌려줌).
- 충돌 방지: 같은 파일을 고치는 일은 동시에 돌리지 않는다(코드 묶음은 작업자 1명이 순서대로). 읽기만 하는 점검은 따로 돌려도 된다.
- 작업자는 꼭 필요한 만큼만 돌린다(사용량).
- 다른 방에서 진행 중인 일은 그 방이 끝낸 뒤부터 이 방식으로 바꾼다.
- 기존 6개 방(디자인·콘텐츠·방문·홍보·기능 오류·수익제휴)의 역할은 작업자 종류로 이어간다: 디자인=화면·스타일(같은 파일 범위는 한 번에 1명) / 콘텐츠=가이드·사진·글 / 방문=읽기 전용 점검(동시 가능) / 홍보=블로그·커뮤니티 초안 / 기능 오류=원인 찾기·수정 / 수익제휴=제휴 링크·광고 문구(광고 표시·대가성 문구·rel="sponsored nofollow noopener" 유지).

### 네이버 블로그 초안 기준 (2026-11-30, AI 브리핑 인용 목표)
- 목표는 클릭보다 'AI 브리핑에 인용되는 글'. 네이버 인용 기준 5가지: 직접 경험한 지식, 일관된 주제, 진정성, 읽기 쉬운 구조, 최신성.
- 제목은 검색어를 맨 앞에: "다낭 12월 날씨 · 옷차림 (12/1 기준)". 첫 줄에 인사 없이 바로 답(숫자 + 기준일).
- 우리 자료로 직접 확인한 문장 최소 1개(오늘 직항 편수, 이번 주 예보, 외교부 경보 단계, 환율 기준일 등). 날짜는 제목·첫 줄·표에 넣고, 내용이 바뀌면 새 글 대신 같은 글을 고침.
- 본문 순서: 첫 줄 답 → 여행지 소개 → 본론(날씨·안전·입국·환율·축제 중 주제) → 트립베리 요약 → 주의할 점 2~3개 → 짧은 끝 소개(해당 페이지 링크 + tripberry.kr). 소제목 4~6개, 1,200~2,000자, 한 문단 3줄 이내.
- 이미지 글마다 최소 4장: `npx vite-node scripts/blogcards.mjs <도시 slug> <월> <출력 폴더>` 로 썸네일·날씨·안전·입국/환율 카드 4장 생성(`src/pins/blogcards.js`, pins.js 의 resvg 재사용). 본문에 [이미지 1·2·3·4] 위치 표시. 사진은 기존 규칙(Unsplash 출처 표시, 공공누리 출처 표시·편집 금지).
- 하지 않을 것: 지식인 자문자답·여러 아이디, 출처 없는 숫자, 외부 GPTS·강의, 채널 더 늘리기.

## 9. 출처 표시와 라이선스

| 자료 | 출처·라이선스 | 표시 위치 |
|---|---|---|
| 지진 | 미국 지질조사국(USGS), 공공 | 바닥글, 지도 |
| 재난 경보 | GDACS | 바닥글, 지도 |
| 여행경보 | 외교부 (공공데이터포털) | 안전 페이지 |
| 환율 | 한국은행 ECOS | 환율 칸 |
| 출발편 | 인천국제공항공사 · 한국공항공사 (공공데이터포털) | 인기 도시 페이지 |
| 월별 기후 | NASA POWER | 날씨 페이지 |
| 날씨 예보 | 노르웨이 기상청 MET Norway, **CC BY 4.0** (출처 표시 필수) | 예보 칸, 바닥글 |
| 사진 | Unsplash (사진마다 작가·Unsplash 표시 필수, 다운로드 기록 전송) | 사진 위, `/credits/` |
| 홍보영상 | 각 관광청 유튜브 공식 퍼가기 | 영상 아래 |
| 지도 모양 | Natural Earth (퍼블릭 도메인) / world-atlas | 지도 아래 |
| 국기 | flag-icons (MIT) | — |
| 아이콘 | Lucide (ISC) | — |
| 공휴일 | date-holidays (ISC) | — |
| 글꼴 | Pretendard (OFL) | — |

---

## 10. 남은 일

- [ ] 도메인 구입·연결 (6번 참고)
- [ ] 구글 서치콘솔 · 네이버 서치어드바이저 등록, 사이트맵 제출
- [ ] 구글 애드센스 신청 (도메인 연결 후)
- [ ] 제휴 링크 (여행자보험 · eSIM · 투어) — 방문자가 생긴 뒤
- [ ] 홍보영상 없는 가이드: 홍콩 · 푸꾸옥 · 칭다오 · 웨이하이 · 상하이 · 하노이 · 호치민 · 오키나와 · 베이징

---

## 11. 문제가 생겼을 때

| 증상 | 확인할 곳 |
|---|---|
| 사이트가 안 바뀜 | Cloudflare → Pages → 프로젝트 → Deployments 에서 빌드 실패 여부 |
| 자료가 오래됨 / "확인 중"이 계속 뜸 | GitHub → Actions → 최근 실행이 빨간 X 인지, 로그의 "실패" 줄 |
| 외교부·공항 자료만 안 들어옴 | 공공데이터포털 활용신청 만료(보통 2년) 또는 키 변경 → 연장하고 Secret 확인 |
| 환율만 안 들어옴 | ECOS 키 확인 |
| 사진이 안 늘어남 | Unsplash 키 확인 (무료 앱은 1시간 50번 제한, 한 번에 20장) |
| 운항·예보 칸이 "확인 중" | 저장소의 `live/` 폴더 파일이 최근에 바뀌었는지 |
| Actions 가 저장을 못 함 | Settings → Actions → General → Workflow permissions → Read and write |
