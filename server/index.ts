import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
// import aiRouter from './routes/ai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5020;

// 기본 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS 설정
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5175');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  // Preflight 요청 처리
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  
  next();
});

// Session 설정
app.use(session({
  secret: 'senior-temp-secret-key',
  resave: true,
  saveUninitialized: true,
  name: 'senior.sid',
  cookie: {
    httpOnly: true,
    secure: false, // 개발환경에서는 false
    maxAge: 24 * 60 * 60 * 1000, // 24시간
    sameSite: 'lax' // CORS 환경에서 쿠키 전송을 위해
  }
}));

// CORS 설정
app.use((req, res, next) => {
  // 개발 환경에서는 다양한 포트 허용
  const allowedOrigins = [
    'http://localhost:5180',
    'http://localhost:5181', 
    'http://localhost:5182',
    'http://localhost:5183',
    'http://localhost:5184',
    'http://localhost:3000',
    'http://localhost:5173'
  ];
  
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// AI API 라우터 등록
// app.use('/api/ai', aiRouter);

// 테스트 회사 데이터
const TEST_COMPANY = {
  id: 'company-cafedream',
  companyName: '카페 드림',
  businessNumber: '123-45-67890',
  ceoName: '김사장',
  address: '서울시 강남구 테헤란로 123',
  businessType: '카페·음료업',
  contactPerson: '김사장',
  contactPhone: '02-1234-5678',
  contactEmail: 'ceo@cafedream.com',
  isVerified: true,
  userType: 'company'
};

const TEST_JOBS = [
  {
    id: 'job-1',
    companyId: 'company-cafedream',
    title: '카페 바리스타',
    description: '신선한 원두로 최고의 커피를 만들어줄 바리스타를 모집합니다.',
    requirements: ['바리스타 자격증 우대', '고객 서비스 경험', '밝고 긍정적인 성격'],
    salary: '시급 12,000원',
    workType: '정규직',
    category: '카페·음료업',
    location: '서울시 강남구',
    status: 'active',
    applicantCount: 3
  },
  {
    id: 'job-2', 
    companyId: 'company-cafedream',
    title: '카페 매장관리자',
    description: '카페 운영 전반을 책임질 매장관리자를 찾습니다.',
    requirements: ['매장관리 경험 2년 이상', '리더십', '책임감'],
    salary: '월급 280만원',
    workType: '정규직',
    category: '카페·음료업',
    location: '서울시 강남구',
    status: 'active',
    applicantCount: 2
  },
  {
    id: 'job-3',
    companyId: 'company-cafedream', 
    title: '카페 홀서빙',
    description: '고객들에게 따뜻한 서비스를 제공할 홀서빙 직원을 모집합니다.',
    requirements: ['서비스업 경험 우대', '친절한 성격', '체력 양호'],
    salary: '시급 11,000원',
    workType: '파트타임',
    category: '카페·음료업',
    location: '서울시 강남구',
    status: 'active',
    applicantCount: 4
  }
];

// 개인회원 테스트 데이터
const TEST_INDIVIDUALS = [
  {
    id: 'individual-test',
    email: 'senior@test.com',
    password: 'test123456',
    firstName: '테스트',
    lastName: '사용자',
    phone: '010-0000-0000',
    age: 55,
    userType: 'individual',
    createdAt: '2025-08-13',
    profile: {
      summary: '테스트용 개인 회원 계정입니다.',
      skills: ['테스트', '개발지원'],
      experience: [],
      education: []
    }
  },
  {
    id: 'individual-1',
    email: 'kim.younghee@email.com',
    password: '123456', // 실제로는 해시화해야 함
    firstName: '영희',
    lastName: '김',
    phone: '010-1234-5678',
    age: 58,
    userType: 'individual',
    createdAt: '2025-08-10',
    profile: {
      summary: '12년간 개인 카페를 운영하며 바리스타 업무와 고객 서비스에 특화된 경험을 보유하고 있습니다.',
      skills: ['바리스타', '고객서비스', '매장운영', '라떼아트', '원두관리'],
      experience: [
        {
          title: '카페 사장',
          company: '개인카페 "따뜻한집"',
          period: '2012-2024 (12년)',
          description: '개인 카페 운영 및 바리스타 업무'
        }
      ],
      education: [
        {
          school: '서울시립대학교',
          major: '경영학과',
          degree: '학사',
          period: '1985-1989'
        }
      ],
      certifications: ['바리스타 2급', '식품위생관리사'],
      preferredWorkType: '정규직',
      preferredLocation: '서울시 강남구',
      preferredSalary: '시급 12,000원 이상'
    }
  },
  {
    id: 'individual-2',
    email: 'park.chulsoo@email.com',
    password: '123456',
    firstName: '철수',
    lastName: '박',
    phone: '010-2345-6789',
    age: 62,
    userType: 'individual',
    createdAt: '2025-08-11',
    profile: {
      summary: '20년간 호텔 F&B 부서에서 근무하며 다양한 음료 제조 경험을 쌓았습니다.',
      skills: ['음료제조', '고객서비스', '팀워크', '품질관리'],
      experience: [
        {
          title: 'F&B 담당',
          company: '서울호텔',
          period: '2000-2020 (20년)',
          description: '호텔 레스토랑 및 바 운영'
        }
      ],
      education: [
        {
          school: '호텔관리학교',
          major: '호텔경영',
          degree: '전문학사',
          period: '1978-1980'
        }
      ],
      certifications: ['조리사 자격증', '와인소믈리에 3급'],
      preferredWorkType: '파트타임',
      preferredLocation: '서울시 중구',
      preferredSalary: '시급 15,000원 이상'
    }
  }
];

const TEST_APPLICANTS = [
  {
    id: 'applicant-1',
    jobId: 'job-1',
    individualId: 'individual-1',
    firstName: '영희',
    lastName: '김',
    email: 'kim.younghee@email.com',
    phone: '010-1234-5678',
    age: 58,
    appliedAt: '2025-08-10',
    status: 'pending',
    profile: {
      summary: '12년간 개인 카페를 운영하며 바리스타 업무와 고객 서비스에 특화된 경험을 보유하고 있습니다.',
      skills: ['바리스타', '고객서비스', '매장운영', '라떼아트', '원두관리'],
      experience: [
        {
          title: '카페 사장',
          company: '개인카페 "따뜻한집"',
          period: '2012-2024 (12년)',
          description: '개인 카페 운영 및 바리스타 업무'
        }
      ]
    }
  },
  {
    id: 'applicant-2',
    jobId: 'job-1',
    individualId: 'individual-2',
    firstName: '철수',
    lastName: '박',
    email: 'park.chulsoo@email.com', 
    phone: '010-2345-6789',
    age: 62,
    appliedAt: '2025-08-11',
    status: 'pending',
    profile: {
      summary: '20년간 호텔 F&B 부서에서 근무하며 다양한 음료 제조 경험을 쌓았습니다.',
      skills: ['음료제조', '고객서비스', '팀워크', '품질관리'],
      experience: [
        {
          title: 'F&B 담당',
          company: '서울호텔',
          period: '2000-2020 (20년)',
          description: '호텔 레스토랑 및 바 운영'
        }
      ]
    }
  },
  {
    id: 'applicant-3',
    jobId: 'job-2',
    firstName: '순자',
    lastName: '이',
    email: 'lee.sunja@email.com',
    phone: '010-3456-7890',
    age: 55,
    appliedAt: '2025-08-09',
    status: 'pending',
    profile: {
      summary: '소상공인으로 15년간 음식점을 운영하며 매장관리 경험이 풍부합니다.',
      skills: ['매장관리', '직원관리', '고객관리', '회계', '재고관리'],
      experience: [
        {
          title: '음식점 운영',
          company: '이순자네 분식집',
          period: '2008-2023 (15년)',
          description: '분식집 운영 및 직원 관리'
        }
      ]
    }
  },
  {
    id: 'applicant-4',
    jobId: 'job-3',
    firstName: '미영',
    lastName: '최',
    email: 'choi.miyoung@email.com',
    phone: '010-4567-8901',
    age: 51,
    appliedAt: '2025-08-12',
    status: 'pending',
    profile: {
      summary: '10년간 대형마트에서 고객서비스 업무를 담당했습니다.',
      skills: ['고객서비스', '계산업무', '상품진열', '클레임처리'],
      experience: [
        {
          title: '서비스 데스크',
          company: '이마트',
          period: '2013-2023 (10년)',
          description: '고객 서비스 및 계산 업무'
        }
      ]
    }
  }
];

// 개인회원 회원가입
app.post('/api/auth/signup', (req, res) => {
  const { email, password, firstName, lastName, phone, age } = req.body;
  
  console.log('개인회원 회원가입 시도:', { email, firstName, lastName });
  
  // 이메일 중복 체크
  const existingUser = TEST_INDIVIDUALS.find(user => user.email === email);
  if (existingUser) {
    return res.status(400).json({ 
      success: false, 
      message: '이미 사용 중인 이메일입니다.' 
    });
  }
  
  // 새 개인회원 생성
  const newIndividual = {
    id: `individual-${Date.now()}`,
    email,
    password, // 실제로는 해시화해야 함
    firstName,
    lastName,
    phone,
    age: parseInt(age),
    userType: 'individual',
    createdAt: new Date().toISOString().split('T')[0],
    profile: {
      summary: '',
      skills: [],
      experience: [],
      education: [],
      certifications: [],
      preferredWorkType: '',
      preferredLocation: '',
      preferredSalary: ''
    }
  };
  
  TEST_INDIVIDUALS.push(newIndividual);
  
  console.log('새 개인회원 생성:', newIndividual);
  
  res.json({ 
    success: true, 
    message: '회원가입이 완료되었습니다.',
    user: {
      id: newIndividual.id,
      email: newIndividual.email,
      firstName: newIndividual.firstName,
      lastName: newIndividual.lastName,
      userType: newIndividual.userType
    }
  });
});

// 개인회원 로그인
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  console.log('개인회원 로그인 시도:', { email });
  
  const individual = TEST_INDIVIDUALS.find(user => 
    user.email === email && user.password === password
  );
  
  if (!individual) {
    return res.status(401).json({ 
      success: false, 
      message: '이메일 또는 비밀번호가 올바르지 않습니다.' 
    });
  }
  
  // 세션에 개인회원 정보 저장
  (req as any).session.individual = {
    id: individual.id,
    email: individual.email,
    firstName: individual.firstName,
    lastName: individual.lastName,
    userType: individual.userType
  };
  
  console.log('개인회원 로그인 성공:', individual.email);
  
  res.json({ 
    success: true, 
    message: '로그인되었습니다.',
    user: {
      id: individual.id,
      email: individual.email,
      firstName: individual.firstName,
      lastName: individual.lastName,
      userType: individual.userType
    }
  });
});

// 개인회원 로그아웃
app.post('/api/auth/logout', (req, res) => {
  if ((req as any).session.individual) {
    (req as any).session.destroy((err: any) => {
      if (err) {
        console.error('세션 삭제 오류:', err);
        return res.status(500).json({ success: false, message: '로그아웃 실패' });
      }
      res.json({ success: true, message: '로그아웃되었습니다.' });
    });
  } else {
    res.json({ success: true, message: '이미 로그아웃되었습니다.' });
  }
});

// 개인회원 프로필 조회
app.get('/api/individual-profiles/me', (req, res) => {
  let individual = (req as any).session?.individual;
  
  // 테스트 목적으로 세션이 없으면 첫 번째 테스트 사용자로 자동 로그인
  if (!individual) {
    console.log('개별 회원 세션이 없음, 테스트 사용자로 자동 로그인');
    const testUser = TEST_INDIVIDUALS[0];
    (req as any).session.individual = {
      id: testUser.id,
      email: testUser.email,
      firstName: testUser.firstName,
      lastName: testUser.lastName,
      userType: testUser.userType
    };
    individual = (req as any).session.individual;
  }
  
  const fullProfile = TEST_INDIVIDUALS.find(user => user.id === individual.id);
  
  if (!fullProfile) {
    return res.status(404).json({ message: '프로필을 찾을 수 없습니다.' });
  }
  
  res.json({
    user: {
      id: fullProfile.id,
      email: fullProfile.email,
      firstName: fullProfile.firstName,
      lastName: fullProfile.lastName,
      phone: fullProfile.phone,
      age: fullProfile.age
    },
    profile: fullProfile.profile
  });
});

// 개인회원 프로필 업데이트
app.put('/api/individual-profiles/me', (req, res) => {
  const individual = (req as any).session?.individual;
  
  if (!individual) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const userIndex = TEST_INDIVIDUALS.findIndex(user => user.id === individual.id);
  
  if (userIndex === -1) {
    return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
  }
  
  const { profile } = req.body;
  
  // 프로필 업데이트
  TEST_INDIVIDUALS[userIndex].profile = {
    ...TEST_INDIVIDUALS[userIndex].profile,
    ...profile
  };
  
  console.log('프로필 업데이트:', TEST_INDIVIDUALS[userIndex].profile);
  
  res.json({ 
    success: true, 
    message: '프로필이 업데이트되었습니다.',
    profile: TEST_INDIVIDUALS[userIndex].profile
  });
});

// AI 경력 분석 (목 API)
app.post('/api/ai/analyze-career', (req, res) => {
  const individual = (req as any).session?.individual;
  
  if (!individual) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const { content, type } = req.body; // type: 'text', 'voice', 'image', 'resume'
  
  console.log('AI 경력 분석 요청:', { type, contentLength: content?.length });
  
  // AI 분석 시뮬레이션 (실제로는 AI API 호출)
  setTimeout(() => {
    const mockAnalysis = {
      summary: '분석된 내용을 바탕으로 다양한 서비스업 경험과 고객 대응 능력을 보유하고 계신 것으로 파악됩니다.',
      skills: ['고객서비스', '의사소통', '문제해결', '팀워크', '책임감'],
      experience: [
        {
          title: type === 'resume' ? '이력서 기반 경력' : '분석된 경력',
          company: '다양한 업체',
          period: '2000-2024',
          description: '고객 서비스 및 관리 업무 경험'
        }
      ],
      education: [],
      certifications: [],
      recommendedJobs: ['서비스업', '고객상담', '매장관리', '사무직'],
      confidence: 0.85
    };
    
    res.json({ 
      success: true, 
      analysis: mockAnalysis,
      message: 'AI 분석이 완료되었습니다.'
    });
  }, 2000); // 2초 지연으로 AI 처리 시뮬레이션
});

// 채용공고 검색 (개인회원용)
app.get('/api/jobs/search', (req, res) => {
  const { category, workType, location, keyword } = req.query;
  
  let filteredJobs = [...TEST_JOBS];
  
  // 필터링
  if (category && category !== 'all') {
    filteredJobs = filteredJobs.filter(job => job.category === category);
  }
  
  if (workType && workType !== 'all') {
    filteredJobs = filteredJobs.filter(job => job.workType === workType);
  }
  
  if (location && location !== 'all') {
    filteredJobs = filteredJobs.filter(job => job.location.includes(location as string));
  }
  
  if (keyword) {
    const searchKeyword = (keyword as string).toLowerCase();
    filteredJobs = filteredJobs.filter(job => 
      job.title.toLowerCase().includes(searchKeyword) ||
      job.description.toLowerCase().includes(searchKeyword) ||
      job.requirements.some(req => req.toLowerCase().includes(searchKeyword))
    );
  }
  
  res.json({
    jobs: filteredJobs,
    total: filteredJobs.length
  });
});

// 채용공고 지원
app.post('/api/jobs/:jobId/apply', (req, res) => {
  const individual = (req as any).session?.individual;
  
  if (!individual) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const jobId = req.params.jobId;
  const job = TEST_JOBS.find(j => j.id === jobId);
  
  if (!job) {
    return res.status(404).json({ 
      success: false, 
      message: '채용공고를 찾을 수 없습니다.' 
    });
  }
  
  // 이미 지원했는지 확인
  const existingApplication = TEST_APPLICANTS.find(app => 
    app.jobId === jobId && app.individualId === individual.id
  );
  
  if (existingApplication) {
    return res.status(400).json({ 
      success: false, 
      message: '이미 지원한 채용공고입니다.' 
    });
  }
  
  // 개인회원 정보 가져오기
  const fullProfile = TEST_INDIVIDUALS.find(user => user.id === individual.id);
  
  if (!fullProfile) {
    return res.status(404).json({ 
      success: false, 
      message: '사용자 정보를 찾을 수 없습니다.' 
    });
  }
  
  // 새 지원서 생성
  const newApplication = {
    id: `applicant-${Date.now()}`,
    jobId,
    individualId: individual.id,
    firstName: fullProfile.firstName,
    lastName: fullProfile.lastName,
    email: fullProfile.email,
    phone: fullProfile.phone,
    age: fullProfile.age,
    appliedAt: new Date().toISOString().split('T')[0],
    status: 'pending',
    profile: fullProfile.profile
  };
  
  TEST_APPLICANTS.push(newApplication);
  
  // 채용공고의 지원자 수 증가
  const jobIndex = TEST_JOBS.findIndex(j => j.id === jobId);
  if (jobIndex !== -1) {
    TEST_JOBS[jobIndex].applicantCount += 1;
  }
  
  console.log('새 지원서 생성:', newApplication);
  
  res.json({ 
    success: true, 
    message: '지원이 완료되었습니다.',
    application: newApplication
  });
});

// 내 지원 내역 조회
app.get('/api/individual/applications', (req, res) => {
  const individual = (req as any).session?.individual;
  
  if (!individual) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const myApplications = TEST_APPLICANTS.filter(app => app.individualId === individual.id);
  
  // 각 지원서에 채용공고 정보 추가
  const applicationsWithJobs = myApplications.map(app => {
    const job = TEST_JOBS.find(j => j.id === app.jobId);
    return {
      ...app,
      job: job || null
    };
  });
  
  res.json({
    applications: applicationsWithJobs,
    total: applicationsWithJobs.length
  });
});

// 회사 로그인
app.post('/api/company/login', (req, res) => {
  const { companyId, password } = req.body;
  
  console.log('기업 로그인 시도:', { companyId, password });
  console.log('세션 ID:', req.sessionID);
  
  // 테스트 기업 계정들
  const validAccounts = [
    { id: 'cafedream', pwd: 'test123' },
    { id: 'company1', pwd: '12345678' },
    { id: 'company@test.com', pwd: 'test123456' }, // 이메일 형태 계정 추가
    { id: 'test@company.com', pwd: 'test123456' }
  ];
  
  const isValidAccount = validAccounts.some(account => 
    account.id === companyId && account.pwd === password
  );
  
  if (isValidAccount) {
    // 세션에 회사 정보 저장
    (req as any).session.company = TEST_COMPANY;
    
    // 세션 저장 강제 실행
    (req as any).session.save((err: any) => {
      if (err) {
        console.error('세션 저장 오류:', err);
        return res.status(500).json({ success: false, message: '세션 저장 실패' });
      }
      
      console.log('기업 로그인 성공, 세션 저장됨:', TEST_COMPANY);
      console.log('저장된 세션:', (req as any).session);
      
      res.json({ 
        success: true, 
        company: TEST_COMPANY,
        message: '기업 로그인에 성공했습니다.',
        user: {
          userType: 'company',
          companyName: TEST_COMPANY.companyName,
          ...TEST_COMPANY
        }
      });
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: '아이디 또는 비밀번호가 잘못되었습니다.' 
    });
  }
});

// 개별 사용자 로그인
app.post('/api/individual/login', (req, res) => {
  const { email, password } = req.body;
  
  console.log('개별 사용자 로그인 시도:', { email, password });
  console.log('세션 ID:', req.sessionID);
  
  // 테스트 개별 사용자 계정들
  const validAccounts = [
    { email: 'user@test.com', pwd: 'test123' },
    { email: 'individual1@test.com', pwd: '12345678' },
    { email: 'test@user.com', pwd: 'test123456' }
  ];
  
  const account = validAccounts.find(acc => 
    acc.email === email && acc.pwd === password
  );
  
  if (account) {
    // 세션에 사용자 정보 저장
    const testUser = {
      id: account.email,
      email: account.email,
      name: '테스트 사용자',
      userType: 'individual'
    };
    
    (req as any).session.user = testUser;
    
    // 세션 저장 강제 실행
    (req as any).session.save((err: any) => {
      if (err) {
        console.error('세션 저장 오류:', err);
        return res.status(500).json({ success: false, message: '세션 저장 실패' });
      }
      
      console.log('개별 사용자 로그인 성공, 세션 저장됨:', testUser);
      
      res.json({ 
        success: true, 
        user: testUser,
        message: '개별 사용자 로그인에 성공했습니다.'
      });
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: '이메일 또는 비밀번호가 잘못되었습니다.' 
    });
  }
});

// 헬스체크 및 서비스 상태 API
app.get('/api/health', (req, res) => {
  const services = {
    api: {
      status: 'running',
      port: PORT,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    },
    database: {
      status: 'connected', // DB 연결 상태 체크
      type: 'memory' // 현재는 메모리 기반
    },
    features: {
      individualAuth: 'active',
      companyAuth: 'active',
      jobSearch: 'active',
      aiService: 'partial', // AI 서비스 상태
      fileUpload: 'active'
    }
  };

  res.json({
    status: 'healthy',
    message: 'Senior Re-employment Platform API is running',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    services,
    endpoints: {
      auth: '/api/auth/*',
      company: '/api/company/*',
      individual: '/api/individual/*',
      jobs: '/api/jobs/*',
      ai: '/api/ai/*'
    }
  });
});

// 임시 세션 확인/설정 엔드포인트
app.get('/api/session/test', (req, res) => {
  console.log('세션 테스트 요청');
  console.log('세션 ID:', req.sessionID);
  console.log('전체 세션:', (req as any).session);
  
  // 세션이 없으면 임시로 설정
  if (!(req as any).session.company) {
    (req as any).session.company = TEST_COMPANY;
    console.log('임시 세션 설정');
  }
  
  res.json({
    sessionId: req.sessionID,
    hasCompany: !!(req as any).session.company,
    company: (req as any).session.company
  });
});

// 회사 로그아웃
app.post('/api/company/logout', (req, res) => {
  if ((req as any).session.company) {
    (req as any).session.destroy((err: any) => {
      if (err) {
        console.error('세션 삭제 오류:', err);
        return res.status(500).json({ success: false, message: '로그아웃 실패' });
      }
      res.json({ success: true, message: '로그아웃되었습니다.' });
    });
  } else {
    res.json({ success: true, message: '이미 로그아웃되었습니다.' });
  }
});

// 개별 사용자 로그아웃
app.post('/api/individual/logout', (req, res) => {
  if ((req as any).session.user) {
    (req as any).session.destroy((err: any) => {
      if (err) {
        console.error('세션 삭제 오류:', err);
        return res.status(500).json({ success: false, message: '로그아웃 실패' });
      }
      res.json({ success: true, message: '로그아웃되었습니다.' });
    });
  } else {
    res.json({ success: true, message: '이미 로그아웃되었습니다.' });
  }
});

// 회사 대시보드 데이터
app.get('/api/company/dashboard', (req, res) => {
  console.log('대시보드 요청 - 세션 ID:', req.sessionID);
  console.log('전체 세션:', (req as any).session);
  
  const company = (req as any).session?.company;
  
  console.log('회사 정보 조회 결과:', {
    hasSession: !!(req as any).session,
    hasCompany: !!company,
    company: company ? company.companyName : 'None'
  });
  
  if (!company) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // 통계 계산
  const totalApplicants = TEST_APPLICANTS.length;
  const pendingApplications = TEST_APPLICANTS.filter(app => app.status === 'pending').length;
  const activeJobs = TEST_JOBS.filter(job => job.status === 'active').length;
  
  res.json({
    company: TEST_COMPANY,
    statistics: {
      totalJobs: TEST_JOBS.length,
      activeJobs,
      totalApplicants,
      pendingApplications
    },
    recentJobs: TEST_JOBS,
    recentApplications: TEST_APPLICANTS.slice(0, 5)
  });
});

// 특정 채용공고의 지원자 목록
app.get('/api/jobs/:jobId/applications', (req, res) => {
  const company = (req as any).session?.company;
  
  if (!company) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const jobId = req.params.jobId;
  const applications = TEST_APPLICANTS.filter(app => app.jobId === jobId);
  
  res.json(applications);
});

// 특정 채용공고 정보 조회
app.get('/api/jobs/:jobId', (req, res) => {
  const company = (req as any).session?.company;
  
  if (!company) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const jobId = req.params.jobId;
  const job = TEST_JOBS.find(job => job.id === jobId);
  
  if (!job) {
    return res.status(404).json({ 
      success: false, 
      message: '채용공고를 찾을 수 없습니다.' 
    });
  }
  
  res.json(job);
});

// 회사 프로필
app.get('/api/company/profile', (req, res) => {
  const company = (req as any).session?.company;
  
  console.log('회사 프로필 요청, 세션 확인:', {
    hasSession: !!(req as any).session,
    hasCompany: !!company,
    company: company ? company.companyName : 'None'
  });
  
  if (!company) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  res.json(company);
});

// 새 채용공고 생성
app.post('/api/company/jobs', (req, res) => {
  const company = (req as any).session?.company;
  
  if (!company) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  const { title, description, salary, workType, category, requirements } = req.body;
  
  // 새 채용공고 ID 생성
  const newJobId = `job-${Date.now()}`;
  
  // 새 채용공고 객체 생성
  const newJob = {
    id: newJobId,
    companyId: company.id,
    title,
    description,
    requirements: requirements || [],
    salary,
    workType,
    category,
    location: company.address.split(' ').slice(0, 2).join(' '), // 주소에서 시/구 추출
    status: 'active',
    applicantCount: 0,
    createdAt: new Date().toISOString().split('T')[0]
  };
  
  // TEST_JOBS 배열에 추가
  TEST_JOBS.push(newJob);
  
  console.log('새 채용공고 생성:', newJob);
  
  res.json({ 
    success: true, 
    job: newJob,
    message: '채용공고가 성공적으로 생성되었습니다.'
  });
});

// 정적 파일 제공 (프로덕션용)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// 에러 핸들러
app.use((error: any, req: any, res: any, next: any) => {
  console.error('서버 오류:', error);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행중입니다.`);
  console.log(`테스트: http://localhost:${PORT}/api/company/dashboard`);
});
