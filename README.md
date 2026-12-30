# 프로그래머 이성희 포트폴리오

코디세이 경남 본과정 AI/SW 도구학습 1-1 미션 "나를 소개하는 웹페이지 처음부터 만들기" 결과물임.
라이브러리 없이 HTML·CSS·JavaScript만 사용함.

## 배포 URL

https://cmc33sh-ux.github.io/1-1-portfolio/

## 스크린샷

| 구분 | 화면 |
|---|---|
| 데스크톱 | <img src="images/screenshot-desktop.png" alt="데스크톱 화면" width="600"> |
| 모바일 | <img src="images/screenshot-mobile.png" alt="모바일 화면" width="300"> |
| 다크모드 | <img src="images/screenshot-dark.png" alt="다크모드 화면" width="600"> |

## 사용 기술

| 기술 | 사용한 곳 |
|---|---|
| HTML5 | 시맨틱 태그(header, nav, main, section, article, footer) |
| CSS3 | 변수, Flexbox(메뉴), Grid(카드), 미디어쿼리(768px, 1024px) |
| JavaScript(ES6+) | 이벤트 처리, fetch + async/await, Intersection Observer, localStorage |
| GitHub REST API | 공개 저장소 목록 조회 |
| Google Fonts | Inter Tight, IBM Plex Sans KR, JetBrains Mono, Nanum Gothic Coding |

## 섹션

| 섹션 | 내용 |
|---|---|
| Hero | 인사말, 한 줄 소개, 프로젝트 보기 버튼 |
| About | 자기소개, 일러스트 카드 |
| Skills | 배운 기술 카드 |
| Projects | GitHub 저장소 카드 |
| Contact | 문의 폼. 입력 검증까지만 하며 실제로 전송하지 않음 |
| Footer | 저작권, GitHub 링크 |

## 기준값

| 항목 | 값 | 동작 |
|---|---|---|
| 메뉴 배경 변경 | 스크롤 60px 이상 | 메뉴에 배경색과 아래 선 표시 |
| 맨 위로 버튼 | 스크롤 300px 이상 | 오른쪽 아래에 버튼 표시 |
| 스크롤 애니메이션 | threshold 0.2 | 요소의 20%가 보이면 나타남 |

위 값은 `js/main.js` 맨 위에 상수로 모아 둠.

## 상태 흐름 (이벤트 → 상태 변경 → 화면 변경)

| 기능 | 이벤트 | 상태 | 화면 |
|---|---|---|---|
| 다크모드 | 버튼 click | `theme` | 전체 색, 버튼 글자 |
| 프로젝트 목록 | 페이지 열기, 재시도 click | `projectState` | 로딩, 카드, 에러, 빈 상태 |
| 폼 검증 | submit, input | `formErrors` | 입력칸 아래 에러 문구 |

## 폴더 구조

```text
1-1-portfolio/
├── index.html
├── css/style.css
├── js/main.js
├── images/          (profile.jpg, 일러스트·장식 SVG, 스크린샷)
└── README.md
```

## 실행 방법

VS Code에서 폴더를 열고 `index.html`을 Live Server로 실행함.

## 참고

GitHub API는 로그인 없이 시간당 60회까지 조회할 수 있음. 초과하면 403 응답이 오고 에러 문구와 재시도 버튼이 표시됨.
