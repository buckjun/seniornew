import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// 기본 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session 설정
app.use(session({
  secret: 'senior-temp-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, // 개발환경에서는 false
    maxAge: 24 * 60 * 60 * 1000 // 24시간
  }
}));

// CORS 설정
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5175');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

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
    location: '서울시 강남구',
    status: 'active',
    applicantCount: 4
  }
];

const TEST_APPLICANTS = [
  {
    id: 'applicant-1',
    jobId: 'job-1',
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

// 회사 로그인
app.post('/api/company/login', (req, res) => {
  const { companyId, password } = req.body;
  
  console.log('로그인 시도:', { companyId, password });
  
  if (companyId === 'cafedream' && password === 'test123') {
    (req as any).session.company = TEST_COMPANY;
    
    res.json({ 
      success: true, 
      company: TEST_COMPANY,
      message: '카페 드림에 로그인되었습니다.'
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: '아이디 또는 비밀번호가 잘못되었습니다.' 
    });
  }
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

// 회사 대시보드 데이터
app.get('/api/company/dashboard', (req, res) => {
  const company = (req as any).session?.company;
  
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

// 회사 프로필
app.get('/api/company/profile', (req, res) => {
  const company = (req as any).session?.company;
  
  if (!company) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  res.json(company);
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
