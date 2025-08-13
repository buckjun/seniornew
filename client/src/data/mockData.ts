// CSV 데이터 로더와 파서
export interface JobData {
  id: string;
  title: string;
  company: string;
  location: string;
  workType: string;
  salary: string;
  category: string;
  description: string;
  requirements: string;
  benefits: string;
  deadline: string;
  employmentType: string;
  experience: string;
  education: string;
}

export interface CourseData {
  id: string;
  name: string;
  institution: string;
  category: string;
  duration: string;
  cost: string;
  description: string;
  targetAge: string;
  location: string;
  startDate: string;
  endDate: string;
  capacity: string;
  currentEnrollment: string;
}

// 샘플 채용공고 데이터 (CSV 기반으로 생성)
export const sampleJobs: JobData[] = [
  {
    id: 'job-1',
    title: '골프장 마케팅 담당자',
    company: '에임즈인터내셔널코리아',
    location: '대전',
    workType: '정규직',
    salary: '월 440만원',
    category: '마케팅',
    description: '골프장 마케팅 업무를 담당합니다. 마케팅 경험이 있는 시니어 인재를 환영합니다.',
    requirements: '마케팅 경험 10년 이상, 홍보·PR 업무 가능',
    benefits: '4대보험, 퇴직금, 성과급, 교육 지원',
    deadline: '2025-09-15',
    employmentType: '정규직',
    experience: '10년 이상',
    education: '대학교 졸업 이상'
  },
  {
    id: 'job-2',
    title: '제약 품질보증 팀장',
    company: '에임즈인터내셔널코리아',
    location: '대전',
    workType: '임시직',
    salary: '월 276만원',
    category: '의료',
    description: '제약 바이오 품질보증(QA) 업무를 담당합니다. 품질관리 경험이 풍부한 전문가를 찾습니다.',
    requirements: '품질보증 경험 10년 이상, 바이오 분야 지식',
    benefits: '4대보험, 퇴직금, 전문교육 지원',
    deadline: '2025-09-06',
    employmentType: '임시직',
    experience: '10년 이상',
    education: '대학교 졸업 이상'
  },
  {
    id: 'job-3',
    title: 'IT 전문가',
    company: '클라인',
    location: '대전',
    workType: '정규직',
    salary: '월 317만원',
    category: '정보통신',
    description: 'IT 기술지원 및 시스템 관리 업무를 담당합니다. IT 분야 경험이 있는 시니어 전문가를 우대합니다.',
    requirements: 'IT 경험 8년 이상, 기술지원 업무 가능',
    benefits: '4대보험, 퇴직금, 재택근무 가능, 교육 지원',
    deadline: '2025-09-10',
    employmentType: '정규직',
    experience: '8년 이상',
    education: '전문대 졸업 이상'
  },
  {
    id: 'job-4',
    title: '병원마케팅 기획자',
    company: '실로팽팽',
    location: '대전',
    workType: '정규직',
    salary: '월 405만원',
    category: '마케팅',
    description: '병원 마케팅 기획 및 홍보 업무를 담당합니다. 의료 마케팅 경험자 우대합니다.',
    requirements: '마케팅 경험 1년 이상, 광고기획 가능',
    benefits: '4대보험, 퇴직금, 성과급, 복리후생',
    deadline: '2025-08-25',
    employmentType: '정규직',
    experience: '1년 이상',
    education: '전문대 졸업 이상'
  },
  {
    id: 'job-5',
    title: '간호사',
    company: '지니어스',
    location: '경기',
    workType: '정규직',
    salary: '월 411만원',
    category: '의료',
    description: '난임병원에서 간호업무를 담당합니다. 간호 경험이 풍부한 수간호사를 찾습니다.',
    requirements: '간호사 자격증 필수, 간호 경험 10년 이상',
    benefits: '4대보험, 퇴직금, 야간수당, 교육 지원',
    deadline: '2025-09-20',
    employmentType: '정규직',
    experience: '10년 이상',
    education: '간호대 졸업 이상'
  },
  {
    id: 'job-6',
    title: '클라우드 서버 관리자',
    company: '유호스트',
    location: '대전',
    workType: '정규직',
    salary: '월 344만원',
    category: '정보통신',
    description: 'Azure/AWS 클라우드 서버 관리 업무를 담당합니다. 클라우드 경험자 우대합니다.',
    requirements: '서버관리 경험 1년 이상, 클라우드 지식',
    benefits: '4대보험, 퇴직금, 격주 휴무, 교육비 지원',
    deadline: '2025-08-11',
    employmentType: '정규직',
    experience: '1년 이상',
    education: '학력무관'
  },
  {
    id: 'job-7',
    title: 'React 개발자',
    company: '휴먼인포텍',
    location: '대전',
    workType: '정규직',
    salary: '월 312만원',
    category: '정보통신',
    description: 'React 운영 및 유지보수 업무를 담당합니다. 웹 개발 경험이 있는 개발자를 찾습니다.',
    requirements: '웹개발 경험 5년 이상, React 숙련',
    benefits: '4대보험, 퇴직금, 유연근무, 교육 지원',
    deadline: '2025-09-04',
    employmentType: '정규직',
    experience: '5년 이상',
    education: '대학교 졸업 이상'
  },
  {
    id: 'job-8',
    title: '데이터 분석가',
    company: '그레이스앤파트너스',
    location: '대전',
    workType: '훈련생',
    salary: '월 214만원',
    category: '정보통신',
    description: '데이터 분석 및 빅데이터 업무를 담당합니다. 데이터 분석 경험자 우대합니다.',
    requirements: '데이터분석 경험 10년 이상, 빅데이터 지식',
    benefits: '4대보험, 퇴직금, 교육훈련, 자격증 지원',
    deadline: '2025-10-07',
    employmentType: '훈련생',
    experience: '10년 이상',
    education: '대학교 졸업 이상'
  }
];

// 샘플 교육과정 데이터
export const sampleCourses: CourseData[] = [
  {
    id: 'course-1',
    name: '시니어 디지털 역량 강화 과정',
    institution: '서울시민대학',
    category: '정보통신',
    duration: '3개월',
    cost: '무료',
    description: '50세 이상을 위한 디지털 기초 교육 과정입니다. 스마트폰, 컴퓨터 활용법을 배웁니다.',
    targetAge: '50세 이상',
    location: '서울시 중구',
    startDate: '2025-09-01',
    endDate: '2025-11-30',
    capacity: '30명',
    currentEnrollment: '22명'
  },
  {
    id: 'course-2',
    name: '재취업을 위한 서비스 매너 교육',
    institution: '한국직업훈련원',
    category: '서비스업',
    duration: '2개월',
    cost: '무료',
    description: '서비스업 재취업을 위한 고객응대 매너와 기본 소양을 교육합니다.',
    targetAge: '40세 이상',
    location: '서울시 강남구',
    startDate: '2025-08-20',
    endDate: '2025-10-20',
    capacity: '25명',
    currentEnrollment: '18명'
  },
  {
    id: 'course-3',
    name: '건설안전관리 자격증 대비반',
    institution: '건설교육원',
    category: '건설업',
    duration: '6주',
    cost: '15만원',
    description: '건설안전관리 자격증 취득을 위한 이론 및 실무 교육과정입니다.',
    targetAge: '제한없음',
    location: '서울시 서초구',
    startDate: '2025-09-15',
    endDate: '2025-10-30',
    capacity: '20명',
    currentEnrollment: '15명'
  },
  {
    id: 'course-4',
    name: '시니어 창업 아카데미',
    institution: '중소벤처기업부',
    category: '창업',
    duration: '4개월',
    cost: '무료',
    description: '50세 이상 예비창업자를 위한 종합 창업교육 프로그램입니다.',
    targetAge: '50세 이상',
    location: '서울시 영등포구',
    startDate: '2025-10-01',
    endDate: '2026-01-31',
    capacity: '40명',
    currentEnrollment: '35명'
  },
  {
    id: 'course-5',
    name: '온라인 마케팅 실무과정',
    institution: '디지털교육원',
    category: '마케팅',
    duration: '8주',
    cost: '20만원',
    description: 'SNS 마케팅, 온라인 광고 등 디지털 마케팅 실무를 교육합니다.',
    targetAge: '제한없음',
    location: '온라인',
    startDate: '2025-08-25',
    endDate: '2025-10-20',
    capacity: '50명',
    currentEnrollment: '42명'
  }
];

// 데이터 필터링 및 검색 함수들
export const filterJobsByCategory = (jobs: JobData[], category: string): JobData[] => {
  if (category === '전체') return jobs;
  return jobs.filter(job => job.category === category);
};

export const searchJobs = (jobs: JobData[], searchTerm: string): JobData[] => {
  if (!searchTerm) return jobs;
  const term = searchTerm.toLowerCase();
  return jobs.filter(job => 
    job.title.toLowerCase().includes(term) ||
    job.company.toLowerCase().includes(term) ||
    job.location.toLowerCase().includes(term) ||
    job.description.toLowerCase().includes(term)
  );
};

export const filterCoursesByCategory = (courses: CourseData[], category: string): CourseData[] => {
  if (category === '전체') return courses;
  return courses.filter(course => course.category === category);
};

export const searchCourses = (courses: CourseData[], searchTerm: string): CourseData[] => {
  if (!searchTerm) return courses;
  const term = searchTerm.toLowerCase();
  return courses.filter(course => 
    course.name.toLowerCase().includes(term) ||
    course.institution.toLowerCase().includes(term) ||
    course.description.toLowerCase().includes(term)
  );
};

// 카테고리 목록
export const jobCategories = ['전체', '서비스업', '건설업', '마케팅', '제조업', '정보통신', '의료', '예술', '운수 및 창고업'];
export const courseCategories = ['전체', '정보통신', '서비스업', '건설업', '창업', '마케팅'];

// 회사 대시보드용 Mock 데이터
export interface CompanyJobPosting {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  education: string;
  salary: string;
  deadline: string;
  status: 'active' | 'closed' | 'draft';
  applicantCount: number;
  description: string;
  requirements: string;
  benefits: string;
  createdAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  appliedAt: string;
  status: 'pending' | 'reviewing' | 'interview' | 'accepted' | 'rejected';
  resume: string;
  coverLetter: string;
  phone: string;
  age: number;
}

// 회사의 채용공고 Mock 데이터
export const companyJobPostings: CompanyJobPosting[] = [
  {
    id: 'company-job-1',
    title: '카페 매장관리 및 서비스 담당자',
    department: '매장운영팀',
    location: '서울시 중구',
    employmentType: '정규직',
    experience: '경력무관',
    education: '고등학교 졸업 이상',
    salary: '월 250만원 이상',
    deadline: '2025-09-15',
    status: 'active',
    applicantCount: 12,
    description: '카페 매장 운영 및 고객 서비스 업무를 담당합니다. 50세 이상 우대하며, 친절한 서비스 마인드를 가진 분을 찾습니다.',
    requirements: '서비스업 경험 우대, 컴퓨터 기초 활용 가능, 50세 이상 우대',
    benefits: '4대보험, 퇴직금, 식사제공, 교육훈련 지원',
    createdAt: '2025-08-01'
  },
  {
    id: 'company-job-2',
    title: '컨설팅 프로젝트 매니저',
    department: '컨설팅팀',
    location: '서울시 중구',
    employmentType: '계약직',
    experience: '3년 이상',
    education: '대학교 졸업 이상',
    salary: '월 400만원',
    deadline: '2025-09-30',
    status: 'active',
    applicantCount: 8,
    description: '컨설팅 프로젝트 관리 및 고객사 대응 업무를 담당합니다.',
    requirements: '프로젝트 관리 경험, 고객 대응 능력, 비즈니스 컨설팅 경험',
    benefits: '4대보험, 퇴직금, 성과급, 교육비 지원',
    createdAt: '2025-08-05'
  },
  {
    id: 'company-job-3',
    title: '사무행정 담당자',
    department: '관리팀',
    location: '서울시 중구',
    employmentType: '정규직',
    experience: '1년 이상',
    education: '전문대 졸업 이상',
    salary: '월 280만원',
    deadline: '2025-08-25',
    status: 'closed',
    applicantCount: 15,
    description: '일반 사무 업무 및 행정 업무를 담당합니다.',
    requirements: '컴퓨터 활용 능력, 사무 업무 경험',
    benefits: '4대보험, 퇴직금, 연차',
    createdAt: '2025-07-15'
  }
];

// 지원자 데이터
export const jobApplications: JobApplication[] = [
  {
    id: 'app-1',
    jobId: 'company-job-1',
    applicantName: '박철수',
    applicantEmail: 'senior@test.com',
    appliedAt: '2025-08-10',
    status: 'reviewing',
    resume: '20년 이상의 서비스업 경험을 보유하고 있습니다.',
    coverLetter: '카페 운영에 대한 열정이 있으며, 고객 서비스에 자신 있습니다.',
    phone: '010-2345-6789',
    age: 52
  },
  {
    id: 'app-2',
    jobId: 'company-job-1',
    applicantName: '김영희',
    applicantEmail: 'kim@example.com',
    appliedAt: '2025-08-08',
    status: 'interview',
    resume: '카페 매니저 경험 5년',
    coverLetter: '책임감 있게 매장을 운영하겠습니다.',
    phone: '010-3456-7890',
    age: 48
  },
  {
    id: 'app-3',
    jobId: 'company-job-2',
    applicantName: '이동훈',
    applicantEmail: 'lee@example.com',
    appliedAt: '2025-08-12',
    status: 'pending',
    resume: '컨설팅 업계 10년 경력',
    coverLetter: '프로젝트 관리 경험을 바탕으로 기여하고 싶습니다.',
    phone: '010-4567-8901',
    age: 45
  },
  {
    id: 'app-4',
    jobId: 'company-job-2',
    applicantName: '최미영',
    applicantEmail: 'choi@example.com',
    appliedAt: '2025-08-11',
    status: 'accepted',
    resume: '비즈니스 컨설팅 전문가',
    coverLetter: '다양한 프로젝트 경험을 통해 회사에 기여하겠습니다.',
    phone: '010-5678-9012',
    age: 49
  }
];

// 회사 통계 데이터
export const companyStats = {
  totalJobPostings: companyJobPostings.length,
  activeJobPostings: companyJobPostings.filter(job => job.status === 'active').length,
  totalApplications: jobApplications.length,
  pendingApplications: jobApplications.filter(app => app.status === 'pending').length,
  todayApplications: jobApplications.filter(app => app.appliedAt === '2025-08-12').length
};
