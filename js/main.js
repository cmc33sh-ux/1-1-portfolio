// =========================================================
// 읽는 법
// const 이름 = 값;          → 다시 바꾸지 않는 값
// let 이름 = 값;            → 나중에 바꿀 값
// (재료) => { 할 일 }       → 화살표 함수
// 요소.addEventListener("이벤트", 함수) → 이벤트가 생기면 함수를 실행
//
// 전체 흐름: 이벤트 → 상태 변경 → 화면 변경
// =========================================================


// ---------- 1. 기준값: 바꿀 일이 있으면 여기만 고침 ----------

const GITHUB_ID = "cmc33sh-ux";
const HEADER_SCROLL = 60;       // 이만큼(px) 내려가면 메뉴 배경 변경
const TOP_BUTTON_SCROLL = 300;  // 이만큼(px) 내려가면 맨 위로 버튼 표시
const REVEAL_THRESHOLD = 0.2;   // 요소의 20%가 보이면 애니메이션 시작


// 저장소 이름 → 카드 그림 파일. 목록에 없는 새 저장소는 기본 그림을 사용함
const PROJECT_IMAGES = {
  "1-1-portfolio": "project-portfolio.svg",
  "mission1": "project-mission1.svg",
  "quiz-game": "project-quiz.svg",
  "mission3": "project-mission3.svg",
  "test1": "project-test1.svg",
};


// ---------- 2. HTML 요소 찾기 ----------
// querySelector("#menu") → id가 menu인 요소 하나를 찾음

const header = document.querySelector("#site-header");
const menu = document.querySelector("#menu");
const hamburger = document.querySelector("#hamburger");
const themeButton = document.querySelector("#theme-button");
const topButton = document.querySelector("#top-button");
const projectStatus = document.querySelector("#project-status");
const projectList = document.querySelector("#project-list");
const retryButton = document.querySelector("#retry-button");
const contactForm = document.querySelector("#contact-form");
const successMessage = document.querySelector("#success-message");


// ---------- 3. 다크모드 ----------
// 흐름: 버튼 click → theme 값 변경 → 화면 색 변경

// localStorage: 브라우저에 값을 저장하는 공간. 새로고침해도 남아 있음
// 저장된 값이 "dark"이면 dark, 아니면(처음 방문 포함) light
let theme = localStorage.getItem("theme") === "dark" ? "dark" : "light";

// theme 값을 보고 화면을 바꾸는 함수
const renderTheme = () => {
  // <html data-theme="dark">로 만듦 → CSS의 [data-theme="dark"] 변수가 적용됨
  document.documentElement.dataset.theme = theme;
  // 버튼에는 "누르면 바뀔 모드"를 적음
  themeButton.textContent = theme === "dark" ? "라이트 모드" : "다크 모드";
};

themeButton.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";  // 상태 변경
  localStorage.setItem("theme", theme);         // 저장
  renderTheme();                                // 화면 변경
});

renderTheme();  // 페이지를 열 때 저장된 테마를 한 번 적용


// ---------- 4. 햄버거 메뉴 ----------

// 메뉴가 열렸는지를 버튼 설명에도 반영하는 함수
const updateHamburger = () => {
  // contains: 클래스가 있으면 true, 없으면 false
  const isOpen = menu.classList.contains("active");
  hamburger.setAttribute("aria-expanded", isOpen);
  hamburger.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

hamburger.addEventListener("click", () => {
  // toggle: active가 없으면 붙이고, 있으면 뗌
  menu.classList.toggle("active");
  updateHamburger();
});

// querySelectorAll: 조건에 맞는 요소를 모두 찾음. forEach: 하나씩 꺼내 실행
// 메뉴 링크를 누르면 펼쳐진 메뉴를 닫음
document.querySelectorAll("#menu a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("active");
    updateHamburger();
  });
});


// ---------- 5. 스크롤: 메뉴 배경, 맨 위로 버튼 ----------

const handleScroll = () => {
  // window.scrollY: 맨 위에서 내려온 거리(px)
  // toggle의 두 번째 값이 true면 붙이고, false면 뗌
  header.classList.toggle("scrolled", window.scrollY >= HEADER_SCROLL);
  topButton.classList.toggle("visible", window.scrollY >= TOP_BUTTON_SCROLL);
};

window.addEventListener("scroll", handleScroll);
handleScroll();  // 중간 위치에서 새로고침한 경우를 위해 한 번 실행

topButton.addEventListener("click", () => {
  // 부드럽게 움직이는 것은 CSS의 scroll-behavior: smooth가 처리함
  window.scrollTo({ top: 0 });
});


// ---------- 6. 스크롤 애니메이션 ----------

// IntersectionObserver: 요소가 화면에 들어왔는지 지켜보는 브라우저 기능
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {              // 화면에 들어왔으면
        entry.target.classList.add("shown");   // 나타나게 하고
        observer.unobserve(entry.target);      // 그만 지켜봄(한 번만 실행)
      }
    });
  },
  { threshold: REVEAL_THRESHOLD }
);

// HTML에 data-reveal이라고 적은 요소를 모두 지켜봄
document.querySelectorAll("[data-reveal]").forEach((element) => {
  element.classList.add("reveal");
  observer.observe(element);
});


// ---------- 7. GitHub API로 프로젝트 카드 만들기 ----------
// 흐름: 페이지 열기 또는 재시도 click → projectState 변경 → 화면 변경

// status는 "loading", "success", "error" 중 하나
let projectState = { status: "loading", repos: [] };

// 받아 온 글자에 < 나 & 가 있어도 HTML 태그로 실행되지 않게 바꿈
const escapeHtml = (text) => {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
};

// 저장소 1개를 카드 HTML 글자로 바꾸는 함수
const createProjectCard = (repo) => {
  // 구조분해 할당: repo.name, repo.description 등을 한 번에 꺼냄
  const { name, description, language, html_url } = repo;

  // 객체[이름]: 이름에 맞는 값을 꺼냄. 없으면 undefined라서 || 뒤의 기본 그림을 사용함
  const image = PROJECT_IMAGES[name] || "project-default.svg";

  // 템플릿 리터럴: 백틱(`) 안에서 ${값}으로 값을 끼워 넣음
  // A || B: A가 비어 있으면(null) B를 사용함
  return `
    <article class="card">
      <img class="card-image" src="images/${image}" alt="" width="320" height="200">
      <h3><a href="${escapeHtml(html_url)}" target="_blank" rel="noopener">${escapeHtml(name)}</a></h3>
      <p>${escapeHtml(description || "저장소 설명이 아직 없습니다.")}</p>
      <p class="project-language">${escapeHtml(language || "언어 정보 없음")}</p>
    </article>
  `;
};

// projectState를 보고 화면을 바꾸는 함수
const renderProjects = () => {
  const { status, repos } = projectState;

  // 먼저 이전 화면을 비움
  projectStatus.textContent = "";
  projectList.innerHTML = "";
  retryButton.classList.add("hidden");

  if (status === "loading") {
    projectStatus.textContent = "로딩 중...";
  } else if (status === "error") {
    projectStatus.textContent = "프로젝트를 불러올 수 없습니다";
    retryButton.classList.remove("hidden");
  } else if (repos.length === 0) {
    projectStatus.textContent = "표시할 프로젝트가 없습니다";
  } else {
    // map: 저장소 목록을 카드 목록으로 바꿈. join(""): 카드들을 글자 하나로 이어 붙임
    projectList.innerHTML = repos.map(createProjectCard).join("");
  }
};

// async: 안에서 await를 쓸 수 있는 함수. await: 결과가 올 때까지 기다림
const loadProjects = async () => {
  projectState = { status: "loading", repos: [] };
  renderProjects();

  // try 안에서 문제가 생기면 catch로 넘어감
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_ID}/repos?sort=updated&per_page=100`
    );

    // 403(시간당 60회 초과)이나 404도 fetch는 실패로 보지 않음 → 직접 에러로 만듦
    if (!response.ok) {
      throw new Error(`GitHub API 응답 코드: ${response.status}`);
    }

    const repos = await response.json();  // 응답을 JS 배열로 바꿈
    projectState = { status: "success", repos: repos };
  } catch (error) {
    console.error(error);  // 개발자 도구 Console에서 원인을 볼 수 있음
    projectState = { status: "error", repos: [] };
  }

  renderProjects();
};

retryButton.addEventListener("click", loadProjects);
loadProjects();


// ---------- 8. 문의 폼 검증 ----------
// 흐름: submit 또는 input → formErrors 변경 → 에러 문구 변경

const fieldNames = ["name", "email", "message"];

// 칸마다 에러 문구를 저장함. 빈 글자("")면 문제없음
let formErrors = { name: "", email: "", message: "" };

// 이메일 형식: "공백과 @가 아닌 글자" + @ + "글자" + . + "글자"
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 칸 하나를 검사해서 에러 문구를 돌려주는 함수
const validateField = (fieldName) => {
  // trim(): 앞뒤 공백 제거. 공백만 입력한 것도 빈칸으로 처리됨
  const value = document.querySelector(`#${fieldName}`).value.trim();

  if (value === "") {
    const emptyMessages = {
      name: "이름을 입력해 주세요.",
      email: "이메일을 입력해 주세요.",
      message: "메시지를 입력해 주세요.",
    };
    return emptyMessages[fieldName];
  }

  if (fieldName === "email" && !EMAIL_PATTERN.test(value)) {
    return "이메일 형식이 맞지 않습니다. 예: name@example.com";
  }

  return "";
};

// formErrors를 보고 입력칸 아래 문구와 테두리를 바꾸는 함수
const renderFormErrors = () => {
  fieldNames.forEach((fieldName) => {
    const field = document.querySelector(`#${fieldName}`);
    const errorMessage = document.querySelector(`#${fieldName}-error`);
    const hasError = formErrors[fieldName] !== "";

    errorMessage.textContent = formErrors[fieldName];
    field.classList.toggle("invalid", hasError);
    field.setAttribute("aria-invalid", hasError);
  });
};

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();  // 제출하면 페이지가 새로고침되는 기본 동작을 막음
  successMessage.textContent = "";

  // 세 칸을 모두 검사해서 상태를 바꿈
  formErrors = {
    name: validateField("name"),
    email: validateField("email"),
    message: validateField("message"),
  };
  renderFormErrors();

  // find: 조건에 맞는 첫 번째 값을 찾음. 없으면 undefined
  const firstErrorField = fieldNames.find((fieldName) => formErrors[fieldName] !== "");

  if (firstErrorField) {
    document.querySelector(`#${firstErrorField}`).focus();  // 고쳐야 할 첫 칸으로 이동
    return;  // 여기서 끝냄. 아래 성공 처리는 실행되지 않음
  }

  const name = document.querySelector("#name").value.trim();
  contactForm.reset();  // 입력칸 비우기
  successMessage.textContent = `${name}님, 입력 내용을 확인했습니다. 연습용 폼이라 실제로 전송되지는 않습니다.`;
});

// 입력하는 동안: 에러가 떠 있던 칸만 다시 검사해서 바로 지워 줌
fieldNames.forEach((fieldName) => {
  document.querySelector(`#${fieldName}`).addEventListener("input", () => {
    successMessage.textContent = "";

    if (formErrors[fieldName] !== "") {
      formErrors[fieldName] = validateField(fieldName);
      renderFormErrors();
    }
  });
});
