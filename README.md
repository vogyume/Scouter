# 스카우터 · 개선 시안 웹빌드

Figma 시안을 예시 데이터로 실제로 눌러 볼 수 있게 만든 퍼블리싱 결과물입니다. 서버 없이 브라우저에서만 동작하고, 입력한 내용은 브라우저(localStorage)에 저장됩니다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 정적 빌드 (아무 정적 호스팅에 올리면 됨, HashRouter 사용)
npm run lint     # 코드 검사 (oxlint)
npm run format   # 코드 정렬 (Prettier)
```

SNB 아래 [초기화]를 누르면 예시 데이터가 처음 상태로 돌아갑니다.

평소에는 볼 수 없는 상태는 주소 앞쪽에 `?view=`를 붙여 확인합니다. (예: `/?view=loading#/applicants`)

| 주소 | 보이는 것 |
|---|---|
| `/?view=loading#/…` | 불러오는 중에서 멈춤 |
| `/?view=slow#/…` | 화면에 들어갈 때마다 1.5초 동안 불러오는 중 |
| `/?view=empty#/…` | 아직 아무것도 등록하지 않은 상태. 바꾼 내용은 저장하지 않음 |

## 구조

| 경로 | 내용 |
|---|---|
| `src/api/` | 데이터를 읽고 바꾸는 유일한 통로. 서버를 붙일 때 고치는 곳 |
| `src/store/` | 전역 상태, 토스트. 화면은 `const { state, api, session, toast } = useStore()` 로 쓴다 |
| `src/lib/` | 화면과 관계없는 계산 규칙 (점수 합계, 심사 상태, 버튼 문구, 일정 겹침, 메일 변수, 날짜) |
| `src/constants/` | 전형, 파트, 심사 상태 같은 고정값 |
| `src/components/` | 여러 화면이 함께 쓰는 부품. 버튼, 선택 상자, 탭, 팝업 같은 기본 부품은 `ui/`에 하나씩 있다 |
| `src/pages/` | 화면. 큰 화면은 폴더로 두고(`index.jsx`) 그 화면에서만 쓰는 부품과 훅(`useMailDraft.js`, `useScheduleDraft.js`)을 함께 넣음 |
| `src/styles/` | 스타일. `index.css`가 정한 순서대로 불러오며, 순서를 바꾸면 화면이 달라진다. 간격·정렬처럼 한 가지만 하는 클래스는 `utilities.css`에 있다 |
| `src/data/mock.js` | 예시 데이터. `api/`에서만 읽는다. 실제 이름·학번은 쓰지 않음 |

새 화면은 `App.jsx`에 `lazy`로 추가한다. 화면별로 나눠 받으며, 받지 못하거나 그리다 실패하면 `ErrorBoundary`가 안내를 보여 준다. 화면 안에서는 `PageTitle`로 제목(`h1`)과 브라우저 탭 제목을 함께 넣는다. 시안에 제목이 없으면 `hidden`을 붙인다.

화면에서 데이터를 바꿀 때는 `state`를 직접 고치지 않고 `api`를 부른다.

```jsx
api.applicants.decide(id, '서류', true)
```

## API 연결

지금은 `api/`의 함수가 브라우저에 저장된 상태만 고친다. 함수 하나씩 아래처럼 바꾸면 된다.

```js
// 지금
remove: id =>
  update(state => {
    state.templates = state.templates.filter(t => t.id !== id)
  }),

// 연결 후 (http는 새로 만들 요청 함수)
remove: async id => {
  await http.delete(`/mail-templates/${id}`)
  update(state => {
    state.templates = state.templates.filter(t => t.id !== id)
  })
},
```

- **조회**: `api/initialState.js`의 값을 서버 조회 결과로 바꾼다. 모두 바꾸면 `api/storage.js`는 지운다.
- **불러오는 중**: 목록 네 곳과 서류 · 과제 평가, 면접 진행에 스켈레톤이 있다. `store/useLoading.js`를 조회 요청의 상태로 바꾸면 그대로 쓸 수 있고, `api/preview.js`는 지운다.
- **화면에서 더할 것**: 나머지 화면의 불러오는 중 표시와 실패 안내. 지금은 저장이 바로 끝난다고 보고 알림을 띄우므로, 요청으로 바꾼 함수는 화면에서 `await`한 뒤 알림을 띄워야 한다.
- **서버에서 정할 것**: 새 항목의 id, 작성 시각, 작성자. 권한(Admin · HM)도 서버에서 확인해야 한다. 화면의 권한 전환은 시안 확인용이다.

### 필요한 API

주소는 제안이며, 서버 설계에 맞춰 바꾸면 된다.

| 파일 | 하는 일 | 주소 |
|---|---|---|
| `session.js` | 로그인한 사람, 평가자, 학기 | `GET /me`, `GET /semesters` |
| `initialState.js` | 멤버, 이번 학기 지원자와 희망 시간 | `GET /members`, `GET /applicants` |
| `applicants.js` | 지난 학기 지원자 | `GET /applicants?semester=` |
| | 합격 · 불합격 결정, 취소 | `POST` · `DELETE /applicants/:id/stages/:stage/decision` |
| | 서류 문항 배점 | `PUT /forms/서류/scores` |
| `forms.js` | 지원서 · 과제 문항과 답변 | `GET /forms/:stage`, `GET /applicants/:id/answers/:stage` |
| `docEvals.js` | 서류 · 과제 내 평가 임시 저장, 제출, 다시 수정 | `/applicants/:id/evaluations/:stage/me` |
| `memos.js` | 답변 메모와 답글 | `/applicants/:id/answers/:stage/:questionId/memos` |
| `interviews.js` | 면접 시작, 질문 이동, 종료, 질문자, 메모, 평가 | `/applicants/:id/interview/…` |
| | 면접관 채팅 (실시간 연결 필요) | `/applicants/:id/interview/chat` |
| `questions.js` | 공통 질문, 영역별 배점, 합격 기준 | `/interview-questions` |
| | 지원자 개인 질문 | `/applicants/:id/questionnaire` |
| `schedules.js` | 면접 일정과 장소 저장 | `PUT /interview-schedules` |
| `mails.js` | 발송, 예약, 예약 취소, 다시 보내기 | `/mails` |
| | 메일 템플릿 | `/mail-templates` |
| `design.js` | 평가 설계 저장 | `PUT /evaluation-design` |

### 연결 전에 정할 것

- **입력할 때마다 저장되는 곳**: 평가 점수와 총평, 공통 질문, 개인 질문. 요청이 글자마다 나가지 않도록 잠시 모아 보내거나 [저장] · [제출]에서 한 번에 보내야 한다.
- **공통 질문 설계의 [저장]**: 지금은 알림만 띄운다. 값은 고치는 즉시 저장된다.
- **메일 작성의 기본 받는 사람**: 지금은 예시 값이 들어 있다. `api/mails.js`의 `getDefaultRecipients`에서 바꾼다.
- **아직 흉내만 내는 것**: 테스트 발송, 파일 첨부, 숨은참조, 글자 꾸미기.

## 화면 · 주요 흐름

| 화면 | 경로 | 흐름 |
|---|---|---|
| 평가 설계 | `/design` | 타겟 · JD · 전형 구성 · 전형별 평가항목/질문 · 평가표. 저장/되돌리기, 목차 스크롤 연동 |
| 지원자 | `/applicants?tab=서류` | 단계 탭, 이름 검색, 파트·상태 필터, 페이지네이션, 체크 후 메일 보내기, 행 클릭 → 평가 |
| 서류 · 과제 평가 | `/applicants/:id/eval/:stage` | 문항별 댓글, 내 평가 제출/수정, 다른 평가자 평가, 최종 결과 결정(합격 시 다음 전형으로 이동) |
| 질문지 설계 | `/applicants/:id/questionnaire` | 개인 질문 추가·배점(40점 초과 시 저장 불가)·요구조건 |
| 공통 질문 설계 | `/interview/common` | 면접 순서별 질문 편집, 배점 설정(총점 100 검증) |
| 면접 진행 · 평가 | `/applicants/:id/interview` | 질문지 목록(질문마다 질문자 표시), 질문자 할당, 메모와 채팅 → 면접 종료 → 내 평가/다른 평가자 평가/댓글 → 최종 결과. 질문지를 저장하기 전에는 질문지 설계로 보낸다 |
| 발송 | `/mail/sent` | 예약·발송·실패, 예약 취소, 다시 보내기, 메일 작성 진입 |
| 메일 작성 | `/mail/compose` | 템플릿 불러오기, 받는사람·숨은참조, 받는 사람별 미리보기, 변수 칩(`/` 입력), 변수 값 패널 |
| 템플릿 | `/mail/templates`, `/mail/templates/new` | 템플릿 목록·생성·수정(복사해서 시작, 변수 넣기·만들기) |
| 면접 일정 | `/schedules` | 월별 · 주별 달력, 일정 생성(`/schedules/new`: 자동 생성, 희망 시간, 겹침 확인) |
