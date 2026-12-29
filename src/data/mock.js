// 예시 데이터. 실제 개인정보는 넣지 않는다

export const ME = 'm1'
export const evaluators = ['m2', 'm3', 'm4'] // 본인 제외

export const members = [
  { id: 'm1', name: '멤버1', part: 'Product Design', role: '리쿠르팅 매니저', email: 'member1@example.com' },
  { id: 'm2', name: '멤버2', part: 'Product Design', role: '평가자', email: 'member2@example.com' },
  { id: 'm3', name: '멤버3', part: 'Product Design', role: '평가자', email: 'member3@example.com' },
  { id: 'm4', name: '멤버4', part: 'Product Design', role: '평가자', email: 'member4@example.com' },
  { id: 'm5', name: '멤버5', part: '마케팅', role: '평가자', email: 'member5@example.com' },
  { id: 'm6', name: '멤버6', part: 'HR', role: '평가자', email: 'member6@example.com' },
]

// 지난 학기는 조회 전용
export const SEMESTERS = ['26-1', '26-2', '27-1']
export const CURRENT_SEMESTER = '27-1'

const base = (i, name, part, extra = {}) => ({
  id: 'a' + i,
  name,
  part,
  studentId: '2026' + String(i).padStart(4, '0'),
  dept: ['컴퓨터학부', '글로벌미디어학부', '경영학부', '산업정보시스템공학과'][i % 4],
  semester: ['1학년 2학기', '2학년 1학기', '3학년 2학기', '4학년 1학기'][i % 4],
  birth: ['03년생', '04년생', '05년생', '02년생'][i % 4],
  appliedAt: '2026-09-0' + ((i % 8) + 1),
  ...extra,
})

// stage: 현재 전형, status: 전형별 심사 상태
export const applicants = [
  base(1, '지원자1', '디자인', {
    stage: '면접',
    status: { 서류: '합격', 과제: '합격', 면접: '진행 전' },
    interviewAt: '2026-12-10T14:00',
    interviewPlace: '동방',
  }),
  base(2, '지원자2', '디자인', {
    stage: '면접',
    status: { 서류: '합격', 과제: '합격', 면접: '진행 전' },
    interviewAt: '2026-12-10T14:30',
    interviewPlace: '동방',
  }),
  base(3, '지원자3', '마케팅', {
    stage: '면접',
    status: { 서류: '합격', 과제: '합격', 면접: '진행 전' },
    interviewAt: '2026-12-09T16:00',
    interviewPlace: '동방',
  }),
  base(4, '지원자4', '마케팅', {
    stage: '면접',
    status: { 서류: '합격', 과제: '합격', 면접: '진행 전' },
    interviewAt: '2026-12-11T10:00',
    interviewPlace: '동방',
  }),
  base(5, '지원자5', 'HR', {
    stage: '인큐베이팅',
    status: { 서류: '합격', 과제: '합격', 면접: '합격', 인큐베이팅: '인큐베이팅 중' },
    interviewAt: '2026-12-08T15:00',
    interviewPlace: '동방',
  }),
  base(6, '지원자6', 'PM', { stage: '면접', status: { 서류: '합격', 과제: '합격', 면접: '진행 전' } }),
  base(7, '지원자7', '디자인', { stage: '과제', status: { 서류: '합격', 과제: '제출 완료' } }),
  base(8, '지원자8', '마케팅', { stage: '과제', status: { 서류: '합격', 과제: '불합격' } }),
  base(9, '지원자9', 'HR', { stage: '과제', status: { 서류: '합격', 과제: '제출 대기' } }),
  base(10, '지원자10', '디자인', { stage: '서류', status: { 서류: '심사 중' } }),
  base(11, '지원자11', '디자인', { stage: '서류', status: { 서류: '심사 중' } }),
  base(12, '지원자12', '마케팅', { stage: '서류', status: { 서류: '불합격' } }),
  base(13, '지원자13', 'PM', { stage: '서류', status: { 서류: '심사 중' } }),
  base(14, '지원자14', 'HR', { stage: '서류', status: { 서류: '심사 중' } }),
  base(15, '지원자15', '디자인', { stage: '서류', status: { 서류: '심사 중' } }),
  base(16, '지원자16', 'PM', { stage: '서류', status: { 서류: '불합격' } }),
]

// 지원자별 면접 희망 시간
export const hopes = {
  a1: ['2026-12-29T14:00', '2026-12-30T16:00'],
  a3: ['2026-12-28T19:00', '2026-12-30T19:00'],
  a4: ['2026-12-30T10:00', '2026-12-31T15:00'],
  a6: ['2026-12-31T10:30', '2026-12-30T19:00'],
}

// 지난 학기 지원자
const past = (sem, i, part, status) => ({
  ...base(i, `지난 지원자${i}`, part),
  id: `${sem}-${i}`,
  studentId: `2025${String(i).padStart(4, '0')}`,
  status,
})
export const pastApplicants = {
  '26-1': [
    past('26-1', 1, '디자인', { 서류: '합격', 과제: '합격', 면접: '합격', 인큐베이팅: '멤버 등록 완료' }),
    past('26-1', 2, '마케팅', { 서류: '합격', 과제: '합격', 면접: '불합격' }),
    past('26-1', 3, 'HR', { 서류: '불합격' }),
  ],
  '26-2': [
    past('26-2', 1, 'PM', { 서류: '합격', 과제: '합격', 면접: '합격', 인큐베이팅: '멤버 등록 완료' }),
    past('26-2', 2, '디자인', { 서류: '합격', 과제: '합격', 면접: '합격', 인큐베이팅: '인큐베이팅 탈락' }),
    past('26-2', 3, '디자인', { 서류: '합격', 과제: '불합격' }),
    past('26-2', 4, '마케팅', { 서류: '불합격' }),
  ],
}

export const docQuestions = [
  { id: 'q1', title: '동아리와 해당 팀에 지원한 동기를 작성해주세요. (공백 포함 500자 내외)', max: 20 },
  { id: 'q2', title: '가장 기억에 남는 협업 경험을 말씀해주세요. (공백 포함 500자 내외)', max: 20 },
  {
    id: 'q3',
    title: '(선택) 지원자를 더 잘 알 수 있는 포트폴리오를 제출해주세요. (하나의 PDF 혹은 웹링크 첨부)',
    max: 0,
  },
]

export const docAnswer = {
  q1: '지원 동기 답변 예시입니다. 학교생활에서 겪은 불편을 계기로 서비스에 관심을 갖게 되었고, 직접 사용자에게 필요한 프로덕트를 만들어 보고 싶어 지원했습니다.\n디자인에 관심을 갖고 있었지만 실제 프로젝트 경험이 부족해, 다른 직군과 협업하며 실무에 가까운 경험을 쌓고 싶습니다.',
  q2: '협업 경험 답변 예시입니다. 팀원들과 기획을 함께 정하고 결과물을 완성해 나가면서 서로 다른 의견을 조율한 경험을 적었습니다.\n피드백을 주고받으며 완성도를 높였고, 이 과정에서 협업의 태도와 소통의 중요성을 배웠습니다.',
  q3: 'https://example.com/portfolio',
}
export const taskAnswer = {
  t1: '과제 제출물 예시입니다. 학식 메뉴 확인 서비스의 정보 구조를 다시 정리하고, 주요 화면 3개를 개선안으로 제출했습니다.\n기존 화면은 메뉴·가격·운영 시간이 한 화면에 섞여 있어, 사용 빈도 순으로 정보를 나누었습니다.',
  t2: 'https://example.com/task-prototype',
}
export const taskQuestions = [
  { id: 't1', title: '과제 설명: 자주 쓰는 학교 서비스 하나를 골라 정보 구조를 개선해 주세요.', max: 20 },
  { id: 't2', title: '과제 결과물 링크', max: 0 },
]

// 평가자별 서류 평가
export const docEvals = {
  a10: {
    m1: { scores: { q1: 15, q2: 15 }, notes: { q1: '', q2: '' }, summary: '', result: '서류 불합격', submitted: true },
    m2: {
      scores: { q1: 16, q2: 14 },
      notes: { q1: '동기가 구체적이에요.', q2: '' },
      summary: '협업 사례가 조금 더 구체적이면 좋겠어요.',
      result: '서류 불합격',
      submitted: true,
    },
  },
  a11: {
    m2: {
      scores: { q1: 18, q2: 17 },
      notes: {},
      summary: '문제 정의가 분명해요.',
      result: '서류 합격',
      submitted: true,
    },
  },
}

export const docComments = {
  a10: { q1: [{ id: 'c1', author: 'm2', time: '3개월 전', text: '메모 내용 예시', replies: [] }] },
}

// 평가 설계
export const initialDesign = {
  version: 2,
  savedAt: '12월 8일(화) 21:10',
  target: {
    who: '문제를 스스로 정의하고, 개발자와 같은 언어로 이야기하려는 프로덕트 디자이너',
    skill: 'Figma 기반 UI 설계, 사용자 흐름 정리, 간단한 프로토타이핑',
    exp: '팀 프로젝트에서 디자인을 맡아 끝까지 출시하거나 발표해 본 경험',
    attitude: '피드백을 근거로 설계를 고치고, 결정의 이유를 글로 남기는 태도',
  },
  jd: {
    role: '유어슈 서비스(숨쉴때 등)의 화면 설계와 개선을 맡는 프로덕트 디자이너',
    activity: '주 1회 정기 회의, 스프린트 단위 디자인 리뷰, 개발 파트와 핸드오프',
    qualification: '숭실대학교 재학생 · 휴학생, 최소 1년 활동 가능',
    preferred: '디자인 시스템 운영 경험, 사용자 인터뷰 경험, 앱 출시 경험',
  },
  stages: { 서류: true, 과제: true, 면접: true, 인큐베이팅: true },
  items: {
    서류: [
      {
        id: 'i1',
        name: '문제 정의 경험',
        criteria: '지원서에서 문제를 스스로 발견하고 정의한 사례가 있는가',
        questions: ['어떤 근거로 그 문제가 중요하다고 판단했나요?'],
      },
      {
        id: 'i2',
        name: '협업·커뮤니케이션',
        criteria: '다른 직군과 의견을 조율한 구체적인 장면이 있는가',
        questions: ['개발자와 의견이 갈렸던 순간을 이야기해 주세요.'],
      },
      { id: 'i3', name: '활동 의지', criteria: '활동 기간과 우선순위를 현실적으로 설명하는가', questions: [] },
    ],
    과제: [
      {
        id: 'i4',
        name: '정보 구조',
        criteria: '정보를 나눈 기준이 사용자 맥락에 근거하는가',
        questions: ['다른 안을 검토했다면 왜 버렸나요?'],
      },
      { id: 'i5', name: '완성도', criteria: '핵심 화면의 상태(빈 화면·오류)까지 고려했는가', questions: [] },
      { id: 'i6', name: '설명력', criteria: '설계 의도를 글로 명확히 설명하는가', questions: [] },
    ],
    면접: [
      {
        id: 'i7',
        name: '오너십',
        criteria: '맡지 않은 일도 필요하면 스스로 시도하는가',
        questions: ['주어진 역할은 아니었지만 스스로 시도해본 경험이 있나요?'],
      },
      { id: 'i8', name: '집중력/몰입도', criteria: '한 문제를 끝까지 파고든 경험이 있는가', questions: [] },
      { id: 'i9', name: '성장가능성', criteria: '피드백을 받아들이고 개선한 흐름이 보이는가', questions: [] },
    ],
    인큐베이팅: [
      { id: 'i10', name: '참여도', criteria: '정기 회의와 리뷰에 꾸준히 참여했는가', questions: [] },
      { id: 'i11', name: '결과물', criteria: '인큐베이팅 과제를 기한 안에 완성했는가', questions: [] },
      { id: 'i12', name: '팀 적합도', criteria: '팀원과 원활하게 소통했는가', questions: [] },
    ],
  },
  scale: 5,
  requireSummary: true,
  recommendation: true,
}

// 면접 질문지
export const interviewSections = [
  {
    key: 'pre',
    name: '사전 안내 멘트',
    questions: [
      {
        id: 'p1',
        text: '소개 및 아이스브레이킹',
        script: true,
        body: '안녕하세요, 지원자님. 오늘 면접에 참여해 주셔서 감사합니다.\n저희는 오늘 면접을 함께 진행할 면접관입니다. 한 명씩 간단히 소개드리겠습니다.\n\n면접은 공통 질문, 파트 질문, 개인 질문 순서로 진행합니다. 답변을 기록하느라 화면을 볼 수 있으니 양해 부탁드립니다.\n편하게 말씀해 주시고, 생각할 시간이 필요하면 언제든 말씀해 주세요.',
      },
    ],
  },
  {
    key: 'intro',
    name: '인트로 필수 질문',
    questions: [{ id: 'in1', text: '간단한 지원 동기를 포함한 자기소개 부탁드립니다.', max: 0 }],
  },
  {
    key: 'culture',
    name: '컬처핏 질문',
    questions: [
      // on인 질문만 질문지에 들어간다
      {
        id: 'cf1',
        on: true,
        text: '동의하기 어렵거나 받아들이기 불편한 피드백을 받은 경험이 있나요?',
        max: 10,
        follow: ['- 그 피드백을 어떻게 받아들였나요?'],
        tags: ['성장가능성'],
      },
      {
        id: 'cf2',
        on: true,
        text: '주어진 역할은 아니었지만 스스로 필요하다고 판단해서 시도해본 경험이 있나요?',
        max: 10,
        follow: [
          '- 그 과정에서 어떤 어려움이 있었고, 끝까지 해결하기 위해 어떤 노력을 했나요?',
          '- 굳이 본인이 해야겠다고 생각한 이유는?',
        ],
        tags: ['오너십', '집중력/몰입도', '성장가능성'],
      },
      {
        id: 'cf3',
        on: false,
        text: '본인이 생각하는 성장하는 사람의 기준은 무엇인가요? 본인의 성장을 보여주는 사례를 설명해주세요.',
        max: 0,
        follow: [],
        tags: ['성장가능성'],
      },
      {
        id: 'cf4',
        on: false,
        text: '내가 하는 작업에 대해 잘 모르는 사람에게 진행과정을 설명해 본 경험이 있나요?',
        max: 0,
        follow: [],
        tags: ['커뮤니케이션'],
      },
    ],
  },
  {
    key: 'part',
    name: '파트 공통 질문',
    questions: [
      {
        id: 'pc1',
        text: '최근 인상 깊었던 서비스의 UX 개선 포인트를 하나 말해주세요.',
        max: 10,
        follow: ['- 개선 전후로 사용자 경험이 어떻게 달라질까요?', '- 그 개선을 검증하려면 무엇을 보면 될까요?'],
        tags: ['문제 정의 (우대)', '사용자 중심 사고 (우대)'],
      },
    ],
  },
  { key: 'personal', name: '지원자 개인 질문', questions: [] },
  {
    key: 'outro',
    name: '아웃트로 필수 질문',
    questions: [
      { id: 'o1', text: '합류 후 1년 이상 연속으로 활동할 수 있나요?', max: 0 },
      { id: 'o2', text: '이번 학기 활동 계획이 어떻게 되시나요?', max: 0 },
      { id: 'o3', text: '마지막으로 궁금한 점이나 하고 싶은 말이 있다면?', max: 0 },
    ],
  },
  {
    key: 'end',
    name: '면접 마무리 멘트',
    questions: [
      {
        id: 'e1',
        text: '면접 다음 프로세스 안내',
        script: true,
        body: '이것으로 면접을 마치겠습니다. 긴 시간 답변해 주셔서 감사합니다.\n\n면접 결과는 합격 여부와 관계없이 메일로 안내드리겠습니다.\n추가로 궁금한 점이 생기면 안내 메일로 편하게 문의해 주세요.',
      },
    ],
  },
]

export const initialScoring = { culture: 30, part: 30, personal: 40, pass: 70 }

export const personalQuestions = {
  a1: [
    {
      id: 'pq1',
      text: '협업 중 역할 분담은 어떻게 정했나요?',
      max: 20,
      follow: ['- 본인이 맡은 역할과 그렇게 나눈 이유', '- 의견이 갈렸을 때 최종 결정은 누가 했나요?'],
      tags: ['사용자 중심 사고 (우대)'],
      from: '서류 2번 문항',
    },
    {
      id: 'pq2',
      text: '과제에서 정보 구조를 이렇게 나눈 기준을 설명해 주세요.',
      max: 20,
      follow: ['- 다른 안을 검토했다면 왜 버렸나요?'],
      tags: ['문제 정의 (우대)', '컴포넌트 개념 이해'],
      from: '과제',
    },
  ],
  a2: [
    { id: 'pq3', text: '서류 2번 문항: 협업 중 역할 분담은 어떻게 정했나요?', max: 20, follow: [], tags: [] },
    { id: 'pq4', text: '포트폴리오의 프로토타입 검증 방법을 설명해주세요.', max: 20, follow: [], tags: [] },
  ],
  a3: [
    { id: 'pq5', text: '서류 2번 문항: 협업 중 역할 분담은 어떻게 정했나요?', max: 20, follow: [], tags: [] },
    { id: 'pq6', text: '포트폴리오의 프로토타입 검증 방법을 설명해주세요.', max: 20, follow: [], tags: [] },
  ],
}

// 면접 기록 · 평가
export const interviewRecords = {
  a2: {
    ended: true,
    cur: 'cf2',
    seen: ['p1', 'in1', 'cf1'],
    askers: {
      p1: 'm1',
      in1: 'm1',
      cf1: 'm3',
      cf2: 'm2',
      pc1: 'm4',
      pq3: 'm2',
      pq4: 'm2',
      o1: 'm3',
      o2: 'm3',
      o3: 'm3',
      e1: 'm1',
    },
    comments: {
      cf2: [
        {
          id: 'ic0',
          author: 'm1',
          time: '면접 중',
          text: '- 팀 프로젝트에서 일정 관리 담당이 없어서 직접 주간 체크리스트를 만들어 공유함\n- 처음엔 팀원 반응이 미지근했지만, 마감 2주 전부터 다들 참고하기 시작\n- 이유: "누가 안 하면 결국 다 같이 늦어지니까"',
          replies: [],
        },
        {
          id: 'ic1',
          author: 'm2',
          time: '12월 9일 18:20',
          text: '실제로 체크리스트를 만들어 공유한 경험이라 주도성 근거는 충분해 보여요.',
          replies: [],
        },
        {
          id: 'ic2',
          author: 'm3',
          time: '2시간 전',
          text: '다만 팀원 반응을 어떻게 바꿨는지는 구체적이지 않았어요. 답변이 짧았던 점도 같이 봐야 할 것 같아요.',
          replies: [],
        },
      ],
    },
    evals: {
      m2: {
        scores: { cf2: 9 },
        total: 76,
        result: '합격',
        summary:
          '실행력은 분명하지만 팀원을 설득한 과정 설명이 짧았어요. 다음 단계에서 협업 사례를 더 들어보면 좋겠어요.',
        submitted: true,
      },
      m3: { scores: { cf2: 7 }, total: 64, result: '보류', summary: '주도성은 보이나 근거가 약해요.', submitted: true },
      m4: { scores: { cf2: 8 }, total: 70, result: '합격', summary: '컬처핏은 무난해요.', submitted: true },
    },
  },
  a3: {
    ended: false,
    cur: 'cf2',
    seen: ['p1', 'in1', 'cf1'],
    askers: { p1: 'm1', in1: 'm1', cf1: 'm3', cf2: 'm2' },
    comments: {
      cf2: [
        {
          id: 'ic0',
          author: 'm1',
          time: '면접 중',
          text: '- 팀 프로젝트에서 일정 관리 담당이 없어서 직접 주간 체크리스트를 만들어 공유함\n- 처음엔 팀원 반응이 미지근했지만, 마감 2주 전부터 다들 참고하기 시작\n- 이유: "누가 안 하면 결국 다 같이 늦어지니까"',
          replies: [],
        },
      ],
    },
    chat: [
      { id: 'ch1', author: 'm2', time: '14:02', text: '컬처핏 질문부터 시작할게요. 메모 같이 봐주세요.' },
      {
        id: 'ch2',
        author: 'm3',
        time: '14:05',
        text: '방금 답변 구체적이네요. 팀원 설득 과정을 한 번 더 물어보면 좋겠어요.',
      },
      { id: 'ch3', author: 'm1', time: '14:06', text: '네, 다음 질문에서 이어서 확인해볼게요.' },
    ],
    evals: {},
  },
}

// 메일 작성 화면의 받는사람(지원자)과 숨은참조(멤버)
export const defaultRecipients = { to: ['a1', 'a2'], bcc: ['m2', 'm3', 'm4', 'm5', 'm6'] }

export const mailTemplates = [
  {
    id: 'tp1',
    name: '[26-2] 면접 추가 질문',
    subject: '[유어슈] 면접 관련 추가 질문',
    body: '안녕하세요, {지원자} 님.\n바쁘신 와중에 면접에 참여해 주셔서 감사합니다.\n\n면접 내용을 검토하던 중, 일정과 관련해 몇 가지 더 여쭤보고 싶어 메일 드립니다.\n1. 합류하신다면 언제부터 참여할 수 있으신가요?\n2. 매주 정기 대면 회의에 참여할 수 있으신가요?\n\n편하게 답변해 주세요. 감사합니다.\n{리쿠르팅 매니저} 드림',
    updatedAt: '2026-12-02',
  },
  {
    id: 'tp2',
    name: '[26-2] 서류 합격 안내',
    subject: '[유어슈] {파트명} 서류 합격 안내',
    body: '안녕하세요, {지원자} 님.\n{파트명} 파트 서류 전형에 합격하셨습니다.\n과제 안내는 별도 메일로 전달드릴 예정입니다.\n\n{리쿠르팅 매니저} 드림',
    updatedAt: '2026-11-20',
  },
  {
    id: 'tp3',
    name: '[26-2] 면접 일정 안내',
    subject: '[유어슈] 면접 일정 안내',
    body: '안녕하세요, {지원자} 님.\n면접 일정을 안내드립니다.\n\n{리쿠르팅 매니저} 드림',
    updatedAt: '2026-11-28',
  },
  {
    id: 'tp4',
    name: '[27-1] 면접 안내',
    subject: '[{파트명}] 면접 안내 메일',
    body: '안녕하세요, {지원자} 님. 면접 일정을 안내드립니다.\n\n· 면접 일시  {면접 일시}\n· 면접 장소  {면접 장소}\n· 면접 담당자  {면접 담당자}\n· 안내 시작 시간  {안내 시작 시간}\n· 개인별 집합 시간  {집합 시간}\n· 회신 마감일  {회신 마감일}\n· 안내 링크  {안내 링크}\n· 준비물  {준비물}\n\n확인 부탁드립니다. 감사합니다.',
    updatedAt: '2026-12-15',
    vars: [
      { name: '면접 담당자', type: '사람', per: false },
      { name: '회신 마감일', type: '날짜', per: false },
      { name: '안내 링크', type: '링크', per: false },
      { name: '준비물', type: '텍스트', per: false },
      { name: '안내 시작 시간', type: '시간', per: false },
      { name: '집합 시간', type: '시간', per: true },
    ],
  },
]

export const sentMails = [
  {
    id: 's1',
    subject: '[유어슈] Product Design 서류 합격 안내',
    to: ['지원자1', '지원자2', '지원자3'],
    status: '발송',
    at: '2026-11-21 10:00',
    body: '서류 합격 안내 메일 본문 예시입니다.',
  },
  {
    id: 's2',
    subject: '[유어슈] 면접 일정 안내',
    to: ['지원자1', '지원자2'],
    status: '예약',
    at: '2026-12-19 09:00',
    body: '면접 일정 안내 메일 본문 예시입니다.',
  },
  {
    id: 's3',
    subject: '[유어슈] 마케팅 서류 합격 안내',
    to: ['지원자3'],
    status: '실패',
    at: '2026-11-21 10:00',
    body: '수신 주소 오류로 발송에 실패했어요.',
  },
  {
    id: 's4',
    subject: '[유어슈] 서류 결과 안내',
    to: ['지원자12', '지원자16'],
    status: '발송',
    at: '2026-11-21 10:05',
    body: '서류 결과 안내 메일 본문 예시입니다.',
  },
]
