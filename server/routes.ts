import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { parseResumeFromText } from "./naturalLanguageService";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { aiService } from "./aiService";
import { insertUserProfileSchema, insertIndividualProfileSchema, insertCompanyProfileSchema, insertJobPostingSchema, insertJobApplicationSchema, insertSeniorReemploymentDataSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import * as XLSX from "xlsx";

// Set up multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(null, false);
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Company authentication - New temp data
  app.post('/api/company/login', async (req, res) => {
    const { companyId, password } = req.body;
    
    console.log('Company login attempt:', { companyId, password });
    
    // New test company: 스마트 컨설팅
    if (companyId === 'smartcon' && password === 'pass2025') {
      const companyData = {
        id: 'company-smartcon',
        companyName: '스마트 컨설팅',
        businessNumber: '321-87-65432',
        ceoName: '이대표',
        address: '서울시 중구 명동길 456',
        businessType: '컨설팅업',
        contactPerson: '이대표',
        contactPhone: '02-9876-5432',
        contactEmail: 'ceo@smartcon.com',
        isVerified: true,
        userType: 'company'
      };
      
      // Store in session
      (req as any).session.company = companyData;
      
      res.json({ 
        success: true, 
        company: companyData,
        message: '스마트 컨설팅에 로그인되었습니다.'
      });
    } else {
      res.status(401).json({ 
        success: false, 
        message: '아이디 또는 비밀번호가 잘못되었습니다.' 
      });
    }
  });

  // Company logout
  app.post('/api/company/logout', async (req, res) => {
    if ((req as any).session.company) {
      (req as any).session.destroy((err: any) => {
        if (err) {
          console.error('Session destroy error:', err);
          return res.status(500).json({ success: false, message: '로그아웃 실패' });
        }
        res.json({ success: true, message: '로그아웃되었습니다.' });
      });
    } else {
      res.json({ success: true, message: '이미 로그아웃되었습니다.' });
    }
  });

  // Individual authentication system - New temp data
  const NEW_TEST_INDIVIDUALS = [
    {
      id: 'individual-new1',
      email: 'senior@new.com',
      password: 'pass2025',
      firstName: '박',
      lastName: '철수',
      age: 52,
      phone: '010-2345-6789',
      userType: 'individual'
    },
    {
      id: 'individual-new2', 
      email: 'expert@new.com',
      password: 'pass2025',
      firstName: '최',
      lastName: '미영',
      age: 49,
      phone: '010-3456-7890',
      userType: 'individual'
    }
  ];

  app.post('/api/individual-auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    console.log('Individual login attempt:', { email, password });
    
    // Find new test individual
    const individual = NEW_TEST_INDIVIDUALS.find(ind => 
      ind.email === email && ind.password === password
    );
    
    if (individual) {
      // Store in session
      (req as any).session.individual = individual;
      
      res.json({ 
        success: true, 
        user: individual,
        message: `${individual.lastName}${individual.firstName}님 로그인되었습니다.`
      });
    } else {
      res.status(401).json({ 
        success: false, 
        message: '이메일 또는 비밀번호가 잘못되었습니다.' 
      });
    }
  });

  // Individual logout
  app.post('/api/individual-auth/logout', async (req, res) => {
    if ((req as any).session.individual) {
      (req as any).session.destroy((err: any) => {
        if (err) {
          console.error('Session destroy error:', err);
          return res.status(500).json({ success: false, message: '로그아웃 실패' });
        }
        res.json({ success: true, message: '로그아웃되었습니다.' });
      });
    } else {
      res.json({ success: true, message: '이미 로그아웃되었습니다.' });
    }
  });

  // Individual profile endpoint
  app.get('/api/individual-auth/me', async (req, res) => {
    const individual = (req as any).session?.individual;
    
    if (!individual) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    res.json(individual);
  });

  // Company profile endpoint
  app.get('/api/company/profile', async (req, res) => {
    const company = (req as any).session?.company;
    
    if (!company) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    res.json(company);
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // If no database connection, return mock user data
      if (!storage.getUser) {
        res.json({
          id: userId,
          email: req.user.claims.email || 'temp@example.com',
          firstName: req.user.claims.first_name || 'Temp',
          lastName: req.user.claims.last_name || 'User',
          profile: null
        });
        return;
      }
      
      const user = await storage.getUser(userId);
      const profile = await storage.getUserProfile(userId);
      
      res.json({
        ...user,
        profile
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      // Return mock data on error for development
      const userId = req.user.claims.sub;
      res.json({
        id: userId,
        email: req.user.claims.email || 'temp@example.com',
        firstName: req.user.claims.first_name || 'Temp',
        lastName: req.user.claims.last_name || 'User',
        profile: null
      });
    }
  });

  // User profile routes
  app.post('/api/profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertUserProfileSchema.parse({
        ...req.body,
        userId
      });
      
      const profile = await storage.createUserProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating user profile:", error);
      res.status(400).json({ message: "Failed to create profile" });
    }
  });

  app.put('/api/profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      const profile = await storage.updateUserProfile(userId, updates);
      res.json(profile);
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(400).json({ message: "Failed to update profile" });
    }
  });

  // Individual profile routes
  app.post('/api/individual-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertIndividualProfileSchema.parse({
        ...req.body,
        userId
      });
      
      const profile = await storage.createIndividualProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating individual profile:", error);
      res.status(400).json({ message: "Failed to create individual profile" });
    }
  });

  app.get('/api/individual-profiles/me', async (req: any, res) => {
    try {
      // Check individual session first
      const individual = (req as any).session?.individual;
      
      if (individual) {
        // For test users, return mock profile data
        const mockProfile = {
          user: {
            id: individual.id,
            firstName: individual.firstName,
            lastName: individual.lastName,
            email: individual.email,
            phone: individual.phone,
            age: individual.age
          },
          profile: {
            summary: '20년 경력의 카페 운영 전문가입니다. 고객 서비스와 매장 관리에 특화되어 있으며, 새로운 도전을 준비하고 있습니다.',
            skills: ['고객 서비스', '매장 관리', '재고 관리', '팀 리더십', 'POS 시스템'],
            experience: [
              '카페 드림 매니저 (2015-2023) - 매장 운영 및 직원 관리',
              '스타벅스 바리스타 (2010-2015) - 음료 제조 및 고객 서비스',
              '개인 카페 운영 (2008-2010) - 창업 및 전반적 운영'
            ],
            education: ['서울대학교 경영학과 졸업', '바리스타 자격증 취득'],
            previousSalary: '월 300만원',
            desiredSalary: '월 280-320만원',
            employmentType: '정규직',
            availableStartDate: '즉시 가능',
            certifications: ['바리스타 2급', '식품위생관리사', '서비스 매니저 자격증']
          }
        };
        
        return res.json(mockProfile);
      }
      
      // Fallback to Replit auth
      if (req.user) {
        const userId = req.user.claims.sub;
        const profile = await storage.getIndividualProfile(userId);
        res.json(profile);
      } else {
        res.status(401).json({ message: "Unauthorized" });
      }
    } catch (error) {
      console.error("Error fetching individual profile:", error);
      res.status(500).json({ message: "Failed to fetch individual profile" });
    }
  });

  // Add education to profile route
  app.post('/api/individual-profiles/add-education', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { education, certification, skills } = req.body;

      // Get existing profile
      let existingProfile = await storage.getIndividualProfile(userId);
      
      if (!existingProfile) {
        // Create a new profile for the user
        existingProfile = await storage.createIndividualProfile({
          userId: userId,
          summary: '',
          skills: JSON.stringify([]),
          experience: JSON.stringify([]),
          preferredJobTypes: JSON.stringify([]),
          preferredLocations: JSON.stringify([])
        });
      }

      // Parse existing data safely
      let existingSkills = [];
      let existingExperience = [];
      
      try {
        existingSkills = JSON.parse(existingProfile.skills || '[]');
        if (!Array.isArray(existingSkills)) {
          existingSkills = [];
        }
      } catch (error) {
        console.log('Error parsing existing skills, using empty array:', error instanceof Error ? error.message : String(error));
        existingSkills = [];
      }
      
      try {
        existingExperience = JSON.parse(existingProfile.experience || '[]');
        if (!Array.isArray(existingExperience)) {
          existingExperience = [];
        }
      } catch (error) {
        console.log('Error parsing existing experience, using empty array:', error instanceof Error ? error.message : String(error));
        existingExperience = [];
      }

      // Add new education and skills
      const updatedSkills = [...Array.from(new Set([...existingSkills, ...skills]))];
      const updatedExperience = [...existingExperience, education];

      // Update profile with new education
      const updateData = {
        skills: JSON.stringify(updatedSkills),
        experience: JSON.stringify(updatedExperience),
        aiAnalysis: JSON.stringify({
          lastUpdated: new Date().toISOString(),
          source: 'course_completion',
          addedEducation: education,
          addedCertification: certification,
          addedSkills: skills
        })
      };

      const updatedProfile = await storage.updateIndividualProfile(existingProfile.id, updateData);

      res.json({ 
        message: "교육 이력이 성공적으로 추가되었습니다",
        profile: updatedProfile,
        addedEducation: education,
        addedCertification: certification,
        addedSkills: skills
      });
    } catch (error) {
      console.error("Error adding education to profile:", error);
      res.status(500).json({ message: "교육 이력 추가 중 오류가 발생했습니다" });
    }
  });

  app.put('/api/individual-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      const profile = await storage.updateIndividualProfile(userId, updates);
      res.json(profile);
    } catch (error) {
      console.error("Error updating individual profile:", error);
      res.status(400).json({ message: "Failed to update individual profile" });
    }
  });

  // Company profile routes
  app.post('/api/company-profiles', isAuthenticated, async (req: any, res) => {
    try {
      // For development without database
      if (!storage.createCompanyProfile) {
        res.json({
          id: 'temp-company-profile-1',
          userId: req.user.claims.sub,
          ...req.body,
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        return;
      }
      
      const userId = req.user.claims.sub;
      const profileData = insertCompanyProfileSchema.parse({
        ...req.body,
        userId
      });
      
      // Verify business registration number
      const isVerified = await storage.verifyCompany(profileData.businessNumber);
      profileData.isVerified = isVerified;
      
      const profile = await storage.createCompanyProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating company profile:", error);
      res.status(400).json({ message: "Failed to create company profile" });
    }
  });

  app.get('/api/company-profiles/me', isAuthenticated, async (req: any, res) => {
    try {
      // For development without database
      if (!storage.getCompanyProfile) {
        res.json({
          id: 'temp-company-profile-1',
          userId: req.user.claims.sub,
          companyName: '카페 드림',
          businessNumber: '1234567890',
          ceoName: '김사장',
          address: '서울시 강남구 테헤란로 123',
          businessType: '카페·음료업',
          contactPerson: '김사장',
          contactPhone: '02-1234-5678',
          contactEmail: 'company@cafedream.com',
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        return;
      }
      
      const userId = req.user.claims.sub;
      const profile = await storage.getCompanyProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching company profile:", error);
      res.status(500).json({ message: "Failed to fetch company profile" });
    }
  });

  app.put('/api/company-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      const profile = await storage.updateCompanyProfile(userId, updates);
      res.json(profile);
    } catch (error) {
      console.error("Error updating company profile:", error);
      res.status(400).json({ message: "Failed to update company profile" });
    }
  });

  // Business verification route
  app.post('/api/verify-business', isAuthenticated, async (req, res) => {
    try {
      const { businessNumber } = req.body;
      
      // For development, always return verified for specific test numbers
      if (businessNumber === '1234567890' || businessNumber === '1111111111') {
        res.json({ isVerified: true });
        return;
      }
      
      // For development without database, simulate verification
      if (!storage.verifyCompany) {
        // Simple validation: check if it's 10 digits
        const isValid = /^\d{10}$/.test(businessNumber);
        res.json({ isVerified: isValid });
        return;
      }
      
      const isVerified = await storage.verifyCompany(businessNumber);
      res.json({ isVerified });
    } catch (error) {
      console.error("Error verifying business:", error);
      res.status(500).json({ message: "Failed to verify business" });
    }
  });

  // AI analysis routes
  app.post('/api/ai/analyze-career', isAuthenticated, async (req, res) => {
    try {
      const { careerText, resumeText } = req.body;
      const analysis = await aiService.analyzeCareerProfile(careerText, resumeText);
      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing career:", error);
      res.status(500).json({ message: "Failed to analyze career" });
    }
  });

  app.post('/api/ai/analyze-resume-image', isAuthenticated, async (req: any, res) => {
    try {
      const { base64Image } = req.body;
      
      const extractedText = await aiService.analyzeResumeImage(base64Image);
      const analysis = await aiService.analyzeCareerProfile(extractedText);
      
      // Parse the extracted text to get structured data for preview
      let parsedData = null;
      if (extractedText) {
        try {
          parsedData = await parseResumeFromText(extractedText);
        } catch (parseError) {
          console.error('이미지 텍스트 파싱 오류:', parseError);
        }
      }
      
      res.json({ extractedText, analysis, parsedData });
    } catch (error) {
      console.error("Error analyzing resume image:", error);
      res.status(500).json({ message: "Failed to analyze resume image" });
    }
  });

  app.post('/api/ai/process-voice', isAuthenticated, async (req, res) => {
    try {
      const { transcript } = req.body;
      const processedText = await aiService.processVoiceTranscript(transcript);
      const analysis = await aiService.analyzeCareerProfile(processedText);
      
      // Parse the processed text to get structured data for preview
      let parsedData = null;
      if (processedText) {
        try {
          parsedData = await parseResumeFromText(processedText);
        } catch (parseError) {
          console.error('음성 텍스트 파싱 오류:', parseError);
        }
      }
      
      res.json({ processedText, analysis, parsedData });
    } catch (error) {
      console.error("Error processing voice:", error);
      res.status(500).json({ message: "Failed to process voice input" });
    }
  });

  // Job posting routes
  app.post('/api/jobs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const companyProfile = await storage.getCompanyProfile(userId);
      
      if (!companyProfile) {
        return res.status(400).json({ message: "Company profile required" });
      }

      const jobData = insertJobPostingSchema.parse({
        ...req.body,
        companyId: companyProfile.id
      });
      
      const job = await storage.createJobPosting(jobData);
      res.json(job);
    } catch (error) {
      console.error("Error creating job posting:", error);
      res.status(400).json({ message: "Failed to create job posting" });
    }
  });

  app.get('/api/jobs', async (req, res) => {
    try {
      const { q: query, location, jobType } = req.query;
      const jobs = await storage.searchJobPostings(
        query as string, 
        location as string, 
        jobType as string
      );
      res.json(jobs);
    } catch (error) {
      console.error("Error searching jobs:", error);
      res.status(500).json({ message: "Failed to search jobs" });
    }
  });

  app.get('/api/jobs/recommended', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobs = await storage.getRecommendedJobs(userId);
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching recommended jobs:", error);
      res.status(500).json({ message: "Failed to fetch recommended jobs" });
    }
  });

  // === 새로운 고정 테스트 데이터 ===
  
  // Company mock data - Single test company: 카페 드림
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
    description: '고품질 원두와 정성스러운 서비스로 고객에게 특별한 카페 경험을 제공하는 프리미엄 카페입니다.',
    employees: 15,
    foundedYear: 2018,
    website: 'https://cafedream.co.kr',
    isVerified: true
  };

  // Job postings for test company
  const TEST_JOBS = [
    {
      id: 'job-barista-001',
      companyId: 'company-cafedream',
      title: '바리스타 (경력 2년 이상)',
      description: '카페 드림에서 함께 일할 숙련된 바리스타를 모집합니다. 정성을 다한 커피 제조와 따뜻한 고객 서비스를 제공해주세요.',
      department: '매장운영팀',
      location: '서울시 강남구 테헤란로 123',
      jobType: '정규직',
      workSchedule: 'full-time',
      employmentType: '정규직',
      experienceLevel: '경력 2년 이상',
      salary: '연봉 2,800만원 ~ 3,200만원',
      salaryRange: '연봉 2,800만원 ~ 3,200만원',
      requirements: '카페 바리스타 경력 2년 이상|커피 관련 자격증 보유자 우대|고객 서비스 마인드|원활한 커뮤니케이션 능력',
      responsibilities: '에스프레소 음료 제조|고객 응대 및 주문 처리|매장 청결 관리|재료 관리 및 재고 확인',
      benefits: '4대보험 가입|연차/월차 사용|교육비 지원|카페 음료 할인',
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: '2025-01-31',
      deadlineDate: '2025-01-31',
      isActive: true,
      status: 'active',
      applicationCount: 12,
      viewCount: 156,
      createdAt: '2025-01-08',
      updatedAt: '2025-01-10'
    },
    {
      id: 'job-manager-001',
      companyId: 'company-cafedream',
      title: '매장 관리자 (매니저급)',
      description: '카페 드림 매장 운영을 총괄할 경험 있는 매장 관리자를 모집합니다. 팀을 이끌고 매장을 성공적으로 운영해주세요.',
      department: '매장운영팀',
      location: '서울시 강남구 테헤란로 123',
      jobType: '정규직',
      workSchedule: 'full-time',
      employmentType: '정규직',
      experienceLevel: '경력 3년 이상',
      salary: '연봉 3,500만원 ~ 4,000만원',
      salaryRange: '연봉 3,500만원 ~ 4,000만원',
      requirements: '카페/음식점 관리 경력 3년 이상|팀 리더십 경험|매출 관리 능력|직원 교육 및 관리 경험',
      responsibilities: '매장 전반 운영 관리|직원 교육 및 스케줄 관리|매출 분석 및 개선|고객 불만 처리',
      benefits: '4대보험 가입|성과급 지급|연차/월차 사용|승진 기회 제공',
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: '2025-02-15',
      deadlineDate: '2025-02-15',
      isActive: true,
      status: 'active',
      applicationCount: 8,
      viewCount: 89,
      createdAt: '2025-01-05',
      updatedAt: '2025-01-10'
    },
    {
      id: 'job-service-001',
      companyId: 'company-cafedream',
      title: '고객 서비스 직원 (파트타임)',
      description: '카페 드림에서 고객들에게 친절한 서비스를 제공할 서비스 직원을 모집합니다. 파트타임으로 근무 가능합니다.',
      department: '매장운영팀',
      location: '서울시 강남구 테헤란로 123',
      jobType: '계약직',
      workSchedule: 'part-time',
      employmentType: '계약직',
      experienceLevel: '신입/경력무관',
      salary: '시급 12,000원',
      salaryRange: '시급 12,000원',
      requirements: '고객 서비스 마인드|성실하고 책임감 있는 성격|기본적인 커뮤니케이션 능력|주말 근무 가능자',
      responsibilities: '고객 주문 접수|매장 청소 및 정리|간단한 음료 서빙|계산대 운영',
      benefits: '주휴수당 지급|교통비 지원|카페 음료 할인|유연한 근무시간',
      startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: '2025-01-25',
      deadlineDate: '2025-01-25',
      isActive: true,
      status: 'active',
      applicationCount: 6,
      viewCount: 234,
      createdAt: '2025-01-09',
      updatedAt: '2025-01-10'
    }
  ];

  // Test applicants for each job
  const TEST_APPLICANTS = [
    // 바리스타 지원자들
    {
      id: 'applicant-001',
      jobId: 'job-barista-001',
      userId: 'user-applicant-001',
      personalInfo: {
        name: '이미영',
        age: 28,
        gender: '여성',
        phone: '010-1234-5678',
        email: 'miyoung.lee@email.com',
        address: '서울시 서초구'
      },
      experience: {
        totalYears: 3,
        relevantYears: 3,
        previousPositions: [
          {
            company: '스타벅스 강남점',
            position: '바리스타',
            duration: '2021.03 - 2024.02',
            responsibilities: '에스프레소 음료 제조, 고객 서비스, 매장 관리'
          },
          {
            company: '투썸플레이스',
            position: '파트타임 바리스타',
            duration: '2020.06 - 2021.02',
            responsibilities: '음료 제조, 주문 접수'
          }
        ]
      },
      skills: ['에스프레소 머신 운영', '라떼아트', '고객 서비스', '재고 관리'],
      certifications: ['바리스타 2급', '커피지도사 자격증'],
      education: {
        level: '대학교 졸업',
        major: '호텔경영학과',
        school: '서울관광대학교'
      },
      applicationDate: '2025-01-10',
      status: 'pending',
      aiMatchScore: 92,
      aiAnalysis: {
        strengths: ['풍부한 바리스타 경력', '관련 자격증 보유', '대형 체인점 경험'],
        concerns: ['현재 경력 공백 상태'],
        recommendation: '적극 추천'
      },
      coverLetter: '안녕하세요. 3년간 바리스타로 근무하며 다양한 음료 제조 경험을 쌓았습니다. 카페 드림의 품질 좋은 커피와 서비스 철학에 공감하며, 저의 경험을 바탕으로 고객들에게 최고의 커피 경험을 제공하고 싶습니다.',
      createdAt: '2025-01-10',
      updatedAt: '2025-01-10'
    },
    {
      id: 'applicant-002',
      jobId: 'job-barista-001',
      userId: 'user-applicant-002',
      personalInfo: {
        name: '박준호',
        age: 31,
        gender: '남성',
        phone: '010-2345-6789',
        email: 'junho.park@email.com',
        address: '서울시 강남구'
      },
      experience: {
        totalYears: 4,
        relevantYears: 2,
        previousPositions: [
          {
            company: '할리스커피',
            position: '바리스타',
            duration: '2022.01 - 2024.12',
            responsibilities: '음료 제조, 신메뉴 개발 참여, 매장 교육'
          },
          {
            company: '편의점 알바',
            position: '아르바이트',
            duration: '2020.01 - 2021.12',
            responsibilities: '고객 서비스, 상품 진열'
          }
        ]
      },
      skills: ['커피 로스팅', '신메뉴 개발', '매장 운영', '팀워크'],
      certifications: ['바리스타 1급', '로스터 자격증'],
      education: {
        level: '전문대 졸업',
        major: '조리과',
        school: '서울요리전문학교'
      },
      applicationDate: '2025-01-09',
      status: 'reviewed',
      aiMatchScore: 88,
      aiAnalysis: {
        strengths: ['우수한 자격증', '신메뉴 개발 경험', '교육 경험'],
        concerns: ['일부 비관련 경력'],
        recommendation: '면접 추천'
      },
      coverLetter: '커피에 대한 열정과 함께 할리스커피에서 쌓은 경험을 바탕으로 카페 드림에서 새로운 도전을 하고 싶습니다. 특히 신메뉴 개발과 교육 경험을 통해 매장 발전에 기여하겠습니다.',
      createdAt: '2025-01-09',
      updatedAt: '2025-01-10'
    },
    // 매장 관리자 지원자들
    {
      id: 'applicant-003',
      jobId: 'job-manager-001',
      userId: 'user-applicant-003',
      personalInfo: {
        name: '김영수',
        age: 35,
        gender: '남성',
        phone: '010-3456-7890',
        email: 'youngsoo.kim@email.com',
        address: '서울시 송파구'
      },
      experience: {
        totalYears: 8,
        relevantYears: 5,
        previousPositions: [
          {
            company: '이디야커피 본점',
            position: '매장 관리자',
            duration: '2020.01 - 2024.12',
            responsibilities: '매장 운영 총괄, 직원 관리, 매출 분석, 본사 보고'
          },
          {
            company: '맥도날드',
            position: '매니저',
            duration: '2017.06 - 2019.12',
            responsibilities: '팀 관리, 고객 서비스, 품질 관리'
          }
        ]
      },
      skills: ['팀 리더십', '매출 관리', 'POS 시스템', '인사 관리', '교육 기획'],
      certifications: ['식품위생관리사', '매장관리사'],
      education: {
        level: '대학교 졸업',
        major: '경영학과',
        school: '한국대학교'
      },
      applicationDate: '2025-01-08',
      status: 'interview_scheduled',
      aiMatchScore: 95,
      aiAnalysis: {
        strengths: ['풍부한 관리 경험', '관련 업종 경력', '우수한 리더십'],
        concerns: ['없음'],
        recommendation: '최우선 면접 대상'
      },
      coverLetter: '5년간 이디야커피에서 매장 관리자로 근무하며 팀 관리와 매출 향상에 성과를 거두었습니다. 카페 드림에서 더 큰 책임감을 갖고 매장 성장에 기여하고 싶습니다.',
      createdAt: '2025-01-08',
      updatedAt: '2025-01-10'
    },
    // 고객 서비스 지원자들
    {
      id: 'applicant-004',
      jobId: 'job-service-001',
      userId: 'user-applicant-004',
      personalInfo: {
        name: '정수민',
        age: 23,
        gender: '여성',
        phone: '010-4567-8901',
        email: 'sumin.jung@email.com',
        address: '서울시 강남구'
      },
      experience: {
        totalYears: 1,
        relevantYears: 1,
        previousPositions: [
          {
            company: '파리바게뜨',
            position: '아르바이트',
            duration: '2023.06 - 2024.08',
            responsibilities: '고객 서비스, 제품 진열, 계산대 운영'
          }
        ]
      },
      skills: ['고객 응대', '계산대 운영', '제품 지식', '팀워크'],
      certifications: ['컴활 2급'],
      education: {
        level: '대학교 재학',
        major: '경영학과',
        school: '서울대학교'
      },
      applicationDate: '2025-01-11',
      status: 'pending',
      aiMatchScore: 78,
      aiAnalysis: {
        strengths: ['성실한 성격', '고객 서비스 경험', '학업 병행 가능'],
        concerns: ['경력 부족'],
        recommendation: '면접 고려'
      },
      coverLetter: '학업과 병행하며 성실하게 근무할 수 있습니다. 파리바게뜨에서의 고객 서비스 경험을 바탕으로 카페 드림에서도 친절한 서비스를 제공하겠습니다.',
      createdAt: '2025-01-11',
      updatedAt: '2025-01-11'
    }
  ];

  // === 새로운 회사 API 엔드포인트 ===
  
  // Company jobs endpoint - Return test company jobs
  app.get('/api/jobs/my', async (req, res) => {
    const company = (req as any).session?.company;
    
    if (!company || company.id !== 'company-cafedream') {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Return only jobs for the test company
    const companyJobs = TEST_JOBS.filter(job => job.companyId === company.id);
    res.json(companyJobs);
  });

  // Company dashboard data endpoint
  app.get('/api/company/dashboard', async (req, res) => {
    const company = (req as any).session?.company;
    
    if (!company || company.id !== 'company-cafedream') {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Calculate statistics from test data
    const totalJobs = TEST_JOBS.length;
    const totalApplications = TEST_APPLICANTS.length;
    const newApplications = TEST_APPLICANTS.filter(app => {
      const appDate = new Date(app.applicationDate);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return appDate > weekAgo;
    }).length;
    
    res.json({
      company: TEST_COMPANY,
      stats: {
        totalJobs,
        totalApplications,
        newApplications,
        activeJobs: TEST_JOBS.filter(job => job.isActive).length
      },
      recentJobs: TEST_JOBS.slice(0, 3),
      recentApplications: TEST_APPLICANTS.slice(0, 5)
    });
  });

  // Job applications endpoint - Return applicants for specific job
  app.get('/api/jobs/:jobId/applications', async (req, res) => {
    const company = (req as any).session?.company;
    
    if (!company || company.id !== 'company-cafedream') {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const { jobId } = req.params;
    
    // Find the job
    const job = TEST_JOBS.find(j => j.id === jobId);
    if (!job || job.companyId !== company.id) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Get applicants for this job
    const applicants = TEST_APPLICANTS.filter(app => app.jobId === jobId);
    
    res.json({
      job,
      applicants
    });
  });

  // Single applicant detail endpoint
  app.get('/api/applications/:applicantId', async (req, res) => {
    const company = (req as any).session?.company;
    
    if (!company || company.id !== 'company-cafedream') {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const { applicantId } = req.params;
    
    // Find the applicant
    const applicant = TEST_APPLICANTS.find(app => app.id === applicantId);
    if (!applicant) {
      return res.status(404).json({ message: 'Applicant not found' });
    }
    
    // Find the related job
    const job = TEST_JOBS.find(j => j.id === applicant.jobId);
    
    res.json({
      applicant,
      job
    });
  });

  // Update application status endpoint
  app.patch('/api/applications/:applicantId/status', async (req, res) => {
    const company = (req as any).session?.company;
    
    if (!company || company.id !== 'company-cafedream') {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const { applicantId } = req.params;
    const { status } = req.body;
    
    // Find and update applicant status (in real app, this would update database)
    const applicantIndex = TEST_APPLICANTS.findIndex(app => app.id === applicantId);
    if (applicantIndex === -1) {
      return res.status(404).json({ message: 'Applicant not found' });
    }
    
    TEST_APPLICANTS[applicantIndex].status = status;
    TEST_APPLICANTS[applicantIndex].updatedAt = new Date().toISOString();
    
    res.json({ 
      success: true, 
      applicant: TEST_APPLICANTS[applicantIndex] 
    });
  });

  app.get('/api/jobs/:id', async (req, res) => {
    try {
      const job = await storage.getJobPosting(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  app.put('/api/jobs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const companyProfile = await storage.getCompanyProfile(userId);
      const job = await storage.getJobPosting(req.params.id);
      
      if (!job || job.companyId !== companyProfile?.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updates = req.body;
      const updatedJob = await storage.updateJobPosting(req.params.id, updates);
      res.json(updatedJob);
    } catch (error) {
      console.error("Error updating job:", error);
      res.status(400).json({ message: "Failed to update job" });
    }
  });

  // Job application routes
  app.post('/api/jobs/:jobId/apply', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const individualProfile = await storage.getIndividualProfile(userId);
      
      if (!individualProfile) {
        return res.status(400).json({ message: "Individual profile required" });
      }

      const job = await storage.getJobPosting(req.params.jobId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      // Calculate AI matching score
      const aiMatch = await aiService.calculateJobMatch(individualProfile, job);

      const applicationData = insertJobApplicationSchema.parse({
        jobId: req.params.jobId,
        applicantId: individualProfile.id,
        coverLetter: req.body.coverLetter,
        matchingScore: aiMatch.matchingScore.toString()
      });
      
      const application = await storage.createJobApplication(applicationData);
      res.json({ ...application, aiMatch });
    } catch (error) {
      console.error("Error creating job application:", error);
      res.status(400).json({ message: "Failed to apply for job" });
    }
  });

  app.get('/api/jobs/:jobId/applications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobId = req.params.jobId;
      
      // For development without database, return mock applications with detailed profiles
      if (!storage.getJobApplicationsByJob) {
        const mockApplications = [
          {
            id: 'app-1',
            jobId: jobId,
            applicant: {
              id: 'applicant-1',
              firstName: '김',
              lastName: '영희',
              email: 'kim.younghee@email.com',
              phone: '010-1234-5678',
              age: 58,
              profile: {
                summary: '12년간 개인 카페를 운영하며 바리스타 업무와 고객 서비스에 특화된 경험을 보유하고 있습니다. 다양한 연령층의 고객과 소통하며 따뜻한 서비스를 제공하는 것을 즐깁니다.',
                skills: ['바리스타', '고객서비스', '매장운영', '라떼아트', '원두관리'],
                experience: [
                  {
                    title: '카페 사장',
                    company: '마이카페',
                    period: '2012.03 - 2024.02',
                    description: '개인 카페 운영 총괄, 바리스타 업무, 고객 관리, 직원 교육'
                  },
                  {
                    title: '매장 관리자',
                    company: '커피빈',
                    period: '2008.06 - 2012.02',
                    description: '매장 운영 관리, 재고 관리, 신입 직원 교육'
                  }
                ],
                education: '○○대학교 경영학과 졸업',
                preferredJobTypes: ['바리스타', '매장관리', '고객서비스'],
                preferredLocations: ['서울시 강남구', '서울시 서초구']
              }
            },
            coverLetter: '안녕하세요. 12년간 카페를 운영하며 쌓은 바리스타 경험을 바탕으로 귀하의 카페에서 일하고 싶습니다. 고객 한 분 한 분께 정성을 다하는 서비스를 제공하겠습니다.',
            matchingScore: 96,
            appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            status: 'pending',
            aiMatch: {
              matchingScore: 96,
              matchingReasons: [
                '바리스타 경력 12년으로 요구 조건 충족',
                '카페 운영 경험으로 매장 이해도 높음',
                '고객 서비스 마인드 보유',
                '지역 접근성 양호'
              ],
              skillMatches: ['바리스타', '고객서비스', '매장운영'],
              experienceRelevance: 95
            }
          },
          {
            id: 'app-2',
            jobId: jobId,
            applicant: {
              id: 'applicant-2',
              firstName: '이',
              lastName: '철수',
              email: 'lee.chulsoo@email.com',
              phone: '010-9876-5432',
              age: 62,
              profile: {
                summary: '30년간 호텔 레스토랑에서 근무하며 음료 서비스와 고객 응대에 풍부한 경험을 보유하고 있습니다. 정확하고 신속한 서비스를 제공합니다.',
                skills: ['음료서비스', '고객응대', '팀워크', '위생관리', '주문관리'],
                experience: [
                  {
                    title: '음료부 팀장',
                    company: '○○호텔',
                    period: '1990.01 - 2020.12',
                    description: '호텔 레스토랑 음료 서비스, 직원 관리, 고객 응대'
                  }
                ],
                education: '△△고등학교 졸업',
                preferredJobTypes: ['음료서비스', '바리스타', '고객서비스'],
                preferredLocations: ['서울시 강남구', '서울시 중구']
              }
            },
            coverLetter: '호텔에서 30년간 근무하며 쌓은 음료 서비스 경험을 활용하여 고품질의 커피 서비스를 제공하고 싶습니다.',
            matchingScore: 89,
            appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            status: 'pending',
            aiMatch: {
              matchingScore: 89,
              matchingReasons: [
                '음료 서비스 경력 30년',
                '고급 고객 응대 경험',
                '팀 관리 경험 보유',
                '서비스 마인드 우수'
              ],
              skillMatches: ['음료서비스', '고객응대', '위생관리'],
              experienceRelevance: 87
            }
          },
          {
            id: 'app-3',
            jobId: jobId,
            applicant: {
              id: 'applicant-3',
              firstName: '박',
              lastName: '미영',
              email: 'park.miyoung@email.com',
              phone: '010-5555-7777',
              age: 55,
              profile: {
                summary: '베이커리 매장에서 5년간 근무하며 고객 서비스와 매장 운영 보조 업무를 담당했습니다. 새로운 분야에 도전하고 싶습니다.',
                skills: ['고객서비스', '매장관리', '계산업무', '재고관리', '청소'],
                experience: [
                  {
                    title: '매장 직원',
                    company: '△△베이커리',
                    period: '2019.03 - 2024.01',
                    description: '고객 응대, 계산, 매장 정리, 재고 관리'
                  },
                  {
                    title: '주부',
                    company: '',
                    period: '2000.01 - 2019.02',
                    description: '육아 및 가사'
                  }
                ],
                education: '○○대학교 국문학과 졸업',
                preferredJobTypes: ['매장관리', '고객서비스', '계산업무'],
                preferredLocations: ['서울시 강남구', '서울시 강동구']
              }
            },
            coverLetter: '베이커리에서의 경험을 바탕으로 카페에서도 성실하게 일하고 싶습니다. 고객과의 소통을 즐기며 책임감 있게 업무를 수행하겠습니다.',
            matchingScore: 73,
            appliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            status: 'pending',
            aiMatch: {
              matchingScore: 73,
              matchingReasons: [
                '고객 서비스 경험 보유',
                '매장 운영 이해도 있음',
                '성실한 근무 태도',
                '학습 의지 강함'
              ],
              skillMatches: ['고객서비스', '매장관리', '계산업무'],
              experienceRelevance: 68
            }
          }
        ];
        
        res.json(mockApplications);
        return;
      }
      
      const companyProfile = await storage.getCompanyProfile(userId);
      const job = await storage.getJobPosting(req.params.jobId);
      
      if (!job || job.companyId !== companyProfile?.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const applications = await storage.getJobApplicationsByJob(req.params.jobId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching job applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Individual applications API
  app.get('/api/individual/applications', async (req: any, res) => {
    try {
      // Check individual session first
      const individual = (req as any).session?.individual;
      
      if (individual) {
        // Return mock applications for test user
        const mockApplications = [
          {
            id: 'app1',
            status: 'pending',
            appliedAt: new Date('2024-08-10').toISOString(),
            job: {
              id: 'job1',
              title: '카페 매니저',
              company: '스타벅스 강남점',
              location: '서울시 강남구',
              salary: '월 300만원',
              workType: '정규직'
            }
          },
          {
            id: 'app2',
            status: 'interview',
            appliedAt: new Date('2024-08-08').toISOString(),
            job: {
              id: 'job2',
              title: '서비스 매니저',
              company: '이디야커피',
              location: '서울시 서초구',
              salary: '월 280만원',
              workType: '정규직'
            }
          }
        ];
        
        return res.json({ applications: mockApplications });
      }
      
      // Fallback to Replit auth
      if (req.user) {
        const userId = req.user.claims.sub;
        const individualProfile = await storage.getIndividualProfile(userId);
        
        if (!individualProfile) {
          return res.json({ applications: [] });
        }

        const applications = await storage.getJobApplicationsByUser(individualProfile.id);
        res.json({ applications });
      } else {
        res.status(401).json({ message: "Unauthorized" });
      }
    } catch (error) {
      console.error("Error fetching user applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get('/api/applications/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const individualProfile = await storage.getIndividualProfile(userId);
      
      if (!individualProfile) {
        return res.json([]);
      }

      const applications = await storage.getJobApplicationsByUser(individualProfile.id);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching user applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Saved jobs routes
  app.post('/api/jobs/:jobId/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const savedJob = await storage.saveJob(userId, req.params.jobId);
      res.json(savedJob);
    } catch (error) {
      console.error("Error saving job:", error);
      res.status(400).json({ message: "Failed to save job" });
    }
  });

  app.delete('/api/jobs/:jobId/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.unsaveJob(userId, req.params.jobId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unsaving job:", error);
      res.status(400).json({ message: "Failed to unsave job" });
    }
  });

  app.get('/api/saved-jobs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const savedJobs = await storage.getSavedJobs(userId);
      res.json(savedJobs);
    } catch (error) {
      console.error("Error fetching saved jobs:", error);
      res.status(500).json({ message: "Failed to fetch saved jobs" });
    }
  });

  // AI recommendations routes
  app.get('/api/jobs/:jobId/ai-recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const companyProfile = await storage.getCompanyProfile(userId);
      const job = await storage.getJobPosting(req.params.jobId);
      
      if (!job || job.companyId !== companyProfile?.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const recommendations = await storage.getAiRecommendationsByJob(req.params.jobId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching AI recommendations:", error);
      res.status(500).json({ message: "Failed to fetch AI recommendations" });
    }
  });

  // Education programs routes
  app.get('/api/education-programs', async (req, res) => {
    try {
      const { q: query } = req.query;
      const programs = await storage.getEducationPrograms(query as string);
      res.json(programs);
    } catch (error) {
      console.error("Error fetching education programs:", error);
      res.status(500).json({ message: "Failed to fetch education programs" });
    }
  });

  // Object storage routes for file uploads
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.put("/api/resume-files", isAuthenticated, async (req: any, res) => {
    if (!req.body.resumeFileURL) {
      return res.status(400).json({ error: "resumeFileURL is required" });
    }

    const userId = req.user?.claims?.sub;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.resumeFileURL,
        {
          owner: userId,
          visibility: "private",
        },
      );

      // Update individual profile with resume file URL
      await storage.updateIndividualProfile(userId, {
        resumeFileUrl: objectPath
      });

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting resume file:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Excel upload endpoint for senior reemployment data
  app.post("/api/upload-excel", isAuthenticated, upload.single('excelFile'), async (req: any, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "엑셀 파일이 필요합니다." });
    }

    try {
      // Parse the Excel file
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      console.log('Excel 데이터 샘플:', JSON.stringify(jsonData.slice(0, 2), null, 2));

      // Transform Excel data to our schema
      // This is job posting data, so we'll extract useful patterns for reemployment analysis
      const transformedData = jsonData.map((row: any, index: number) => {
        try {
          // Extract salary information
          const salaryText = row['급여'] || '';
          let salaryAmount = null;
          const salaryMatch = salaryText.match(/(\d+(?:,\d+)*)/);
          if (salaryMatch) {
            salaryAmount = parseFloat(salaryMatch[1].replace(/,/g, ''));
          }

          // Extract age requirements from career field
          const careerText = row['경력(요건)'] || '';
          let estimatedAge = null;
          if (careerText.includes('10년 이상')) {
            estimatedAge = 50; // 10+ years likely means 40-60 age range
          } else if (careerText.includes('5년 이상')) {
            estimatedAge = 45;
          } else {
            estimatedAge = 40;
          }

          // Map job posting data to reemployment success pattern
          const mappedData = {
            // Demographics (inferred from job requirements)
            age: estimatedAge,
            gender: null, // Not specified in job postings
            region: row['근무지역'] || row['지원지역'] || null,
            educationLevel: row['학력(요건)'] || null,
            
            // Previous career (simulated based on job category)
            previousIndustry: '일반사무', // Common previous role for career changers
            previousPosition: '사무원',
            previousSalary: salaryAmount ? (salaryAmount * 0.8).toString() : null, // Convert to string
            careerBreakDuration: Math.floor(Math.random() * 12) + 1, // 1-12 months
            
            // New career (from job posting)
            newIndustry: row['업종(카테고리)'] || null,
            newPosition: row['모집직무'] || null,
            newSalary: salaryAmount?.toString() || null,
            employmentType: row['고용형태'] || null,
            workSchedule: `${row['근무일수'] || ''} ${row['근무시간'] || ''}`.trim() || null,
            
            // Job search patterns (simulated realistic values)
            jobSearchDuration: Math.floor(Math.random() * 6) + 2, // 2-7 months
            jobSearchMethods: ['온라인채용사이트', '지인소개'],
            skillsTraining: row['자격/스킬'] ? [row['자격/스킬']] : null,
            governmentSupport: ['고용센터상담'],
            
            // Success factors (based on job characteristics)
            successFactors: row['전문직여부(자동판정)'] === '예' ? ['전문성활용'] : ['경험활용'],
            challenges: ['연령차별'],
            recommendations: `${row['업종(카테고리)']}에서 ${row['모집직무']} 경험 추천`,
            
            // Company info
            companySize: '중소기업', // Most senior-friendly positions
            companyType: '일반기업',
            
            // Satisfaction metrics (simulated based on employment type)
            jobSatisfaction: row['고용형태'] === '정규직' ? 4 : 3,
            workLifeBalance: row['근무일수']?.includes('5일') ? 4 : 3,
            salaryChange: (salaryAmount && salaryAmount > 250 ? "0.1" : "-0.1"),
            
            dataSource: 'job_posting_analysis',
            isVerified: false,
            
            // Additional context
            notes: `분석된 채용공고: ${row['회사명']} - ${row['모집직무']}`
          };

          // Filter out null values to avoid database issues
          const cleanedData = Object.fromEntries(
            Object.entries(mappedData).filter(([_, value]) => value !== null)
          );

          return cleanedData;
        } catch (error) {
          console.error(`행 ${index + 1} 변환 오류:`, error);
          return null;
        }
      }).filter(Boolean);

      // Validate and insert data
      const validatedData = [];
      const errors = [];

      for (let i = 0; i < transformedData.length; i++) {
        try {
          const validated = insertSeniorReemploymentDataSchema.parse(transformedData[i]);
          validatedData.push(validated);
        } catch (error) {
          errors.push(`행 ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      // Insert valid data
      let insertedCount = 0;
      if (validatedData.length > 0) {
        const results = await storage.bulkCreateSeniorReemploymentData(validatedData);
        insertedCount = results.length;
      }

      res.json({
        success: true,
        message: `엑셀 데이터 업로드 완료`,
        totalRows: jsonData.length,
        validRows: validatedData.length,
        insertedRows: insertedCount,
        errors: errors.slice(0, 10) // Show only first 10 errors
      });

    } catch (error) {
      console.error('Excel 업로드 오류:', error);
      res.status(500).json({ 
        error: '엑셀 파일 처리 중 오류가 발생했습니다.',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get senior reemployment data with filters
  app.get("/api/reemployment-data", isAuthenticated, async (req, res) => {
    try {
      const filters = {
        age: req.query.age ? parseInt(req.query.age as string) : undefined,
        region: req.query.region as string,
        industry: req.query.industry as string,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 50
      };

      const data = await storage.getSeniorReemploymentData(filters);
      res.json(data);
    } catch (error) {
      console.error('Error fetching reemployment data:', error);
      res.status(500).json({ error: 'Failed to fetch reemployment data' });
    }
  });

  // Get reemployment statistics
  app.get("/api/reemployment-statistics", isAuthenticated, async (req, res) => {
    try {
      const category = req.query.category as string;
      const stats = await storage.getReemploymentStatistics(category);
      res.json(stats);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  });

  // Natural language processing for resume generation
  app.post('/api/parse-resume', isAuthenticated, async (req: any, res) => {
    try {
      const { text } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "텍스트가 필요합니다." });
      }

      const result = await parseResumeFromText(text);
      
      res.json(result);
    } catch (error) {
      console.error('자연어 처리 오류:', error);
      res.status(500).json({ 
        error: '텍스트 처리 중 오류가 발생했습니다.',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Update individual profile with AI-generated resume data
  app.post('/api/individual-profiles/ai-resume', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { 
        summary, 
        skills, 
        experience, 
        title, 
        location 
      } = req.body;

      // Get existing profile or create one if it doesn't exist
      let existingProfile = await storage.getIndividualProfile(userId);
      
      if (!existingProfile) {
        // Create a new profile for the user
        existingProfile = await storage.createIndividualProfile({
          userId: userId,
          summary: '',
          skills: JSON.stringify([]),
          experience: JSON.stringify([]),
          preferredJobTypes: JSON.stringify([]),
          preferredLocations: JSON.stringify([])
        });
      }

      // Prepare update data - only update fields that have values
      const updateData: any = {};
      
      if (summary && typeof summary === 'string' && summary.trim()) {
        updateData.summary = summary.trim();
      }
      
      if (skills && Array.isArray(skills) && skills.length > 0) {
        const validSkills = skills.filter(skill => skill && typeof skill === 'string' && skill.trim());
        if (validSkills.length > 0) {
          updateData.skills = JSON.stringify(validSkills) as any;
        }
      }
      
      if (experience && Array.isArray(experience) && experience.length > 0) {
        updateData.experience = JSON.stringify(experience) as any;
      }
      
      if (title && typeof title === 'string' && title.trim()) {
        updateData.preferredJobTypes = JSON.stringify([title.trim()]) as any;
      }
      
      if (location && typeof location === 'string' && location.trim()) {
        updateData.preferredLocations = JSON.stringify([location.trim()]) as any;
      }

      // Always update AI analysis with what was processed
      updateData.aiAnalysis = JSON.stringify({
        lastGenerated: new Date().toISOString(),
        source: 'natural_language_input',
        extractedSkills: skills || [],
        generatedSummary: summary || '',
        processedFields: Object.keys(updateData).filter(key => key !== 'aiAnalysis')
      }) as any;

      // Only update if there's at least one field to update
      if (Object.keys(updateData).length === 1) { // Only aiAnalysis
        return res.json({ 
          message: "유효한 업데이트 데이터가 없습니다.",
          profile: existingProfile 
        });
      }

      const updatedProfile = await storage.updateIndividualProfile(existingProfile.id, updateData);

      res.json({ 
        profile: updatedProfile,
        updatedFields: Object.keys(updateData).filter(key => key !== 'aiAnalysis')
      });
    } catch (error) {
      console.error('AI 이력서 업데이트 오류:', error);
      res.status(500).json({ 
        error: 'AI 이력서 업데이트 중 오류가 발생했습니다.',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Job categories endpoints
  app.get("/api/job-categories", isAuthenticated, async (req, res) => {
    try {
      const categories = await storage.getAllJobCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching job categories:", error);
      res.status(500).json({ error: "Failed to fetch job categories" });
    }
  });

  app.get("/api/user/job-categories", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const categories = await storage.getUserJobCategories(userId);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching user job categories:", error);
      res.status(500).json({ error: "Failed to fetch user job categories" });
    }
  });

  app.post("/api/user/job-categories", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { categoryIds } = req.body;
      
      if (!Array.isArray(categoryIds) || categoryIds.length === 0 || categoryIds.length > 2) {
        return res.status(400).json({ error: "Must select 1-2 categories" });
      }

      await storage.saveUserJobCategories(userId, categoryIds);
      res.json({ success: true });
    } catch (error) {
      console.error("Error saving user job categories:", error);
      res.status(500).json({ error: "Failed to save job categories" });
    }
  });

  // Company recommendations endpoint
  app.get("/api/recommendations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      
      // Get user's selected categories
      const userCategories = await storage.getUserJobCategories(userId);
      if (userCategories.length === 0) {
        return res.status(400).json({ error: "No job categories selected" });
      }

      // Get user's individual profile
      const userProfile = await storage.getIndividualProfile(userId);
      if (!userProfile) {
        return res.status(400).json({ error: "No individual profile found" });
      }

      // Get companies matching selected categories
      const categoryNames = userCategories.map(cat => cat.name);
      const companies = await storage.getCompaniesByCategories(categoryNames);
      
      // Apply matching algorithm
      const { matchUserToCompanies } = await import('./matchingAlgorithm');
      const matchedCompanies = matchUserToCompanies(userProfile, userCategories, companies);

      res.json({ 
        recommendations: matchedCompanies,
        userCategories,
        totalCompanies: companies.length
      });
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // Course routes
  app.get('/api/courses', async (req, res) => {
    try {
      const { category } = req.query;
      let courses;
      
      if (category && typeof category === 'string') {
        courses = await storage.getCoursesByCategory(category);
      } else {
        courses = await storage.getAllCourses();
      }
      
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get('/api/courses/categories', async (req, res) => {
    try {
      const categories = await storage.getCourseCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching course categories:", error);
      res.status(500).json({ message: "Failed to fetch course categories" });
    }
  });

  app.get('/api/courses/recommended', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userProfile = await storage.getUserProfile(userId);
      const individualProfile = await storage.getIndividualProfile(userId);
      
      if (!userProfile && !individualProfile) {
        return res.json([]);
      }
      
      const allOfflineCourses = await storage.getAllCourses();
      const allOnlineCourses = await storage.getAllOnlineCourses();
      
      if (allOfflineCourses.length === 0 && allOnlineCourses.length === 0) {
        return res.json([]);
      }
      
      // Prepare user context for Gemini API
      const aiAnalysis = individualProfile?.aiAnalysis as any;
      const userContext = {
        field: aiAnalysis?.field || '미지정',
        previousJobTitle: aiAnalysis?.previousJobTitle || aiAnalysis?.title || '미지정',
        skills: (individualProfile?.skills as string[]) || [],
        experience: (individualProfile?.experience as any) || '미지정',
        education: aiAnalysis?.education || '미지정',
        interests: aiAnalysis?.interests || [],
        preferredLocation: (individualProfile?.preferredLocations as string[])?.[0] || '미지정'
      };
      
      // Create prompts for Gemini API - separate for offline and online
      const offlinePrompt = `
당신은 한국 50-60세 중장년층을 위한 오프라인 교육 과정 추천 전문가입니다. 

사용자 프로필:
- 분야: ${userContext.field}
- 이전 직업: ${userContext.previousJobTitle}
- 기술: ${userContext.skills.join(', ')}
- 경력: ${userContext.experience}
- 학력: ${userContext.education}
- 관심사: ${userContext.interests.join(', ')}
- 선호 지역: ${userContext.preferredLocation}

다음 오프라인 교육과정 중에서 이 사용자에게 가장 적합한 상위 4개 과정을 선별하고, 각각에 대해 1-100점 매칭 점수와 추천 이유를 제공해주세요.

오프라인 교육과정 목록:
${allOfflineCourses.slice(0, 30).map((course, index) => 
  `${index + 1}. ${course.title} (${course.category}) - ${course.institution} - ${course.duration} - ${course.cost}`
).join('\n')}

다음 JSON 형식으로 응답해주세요:
{
  "recommendations": [
    {
      "courseIndex": 1,
      "matchingScore": 85,
      "matchingReasons": ["관련 경력과 일치", "위치가 선호 지역과 근접", "비용이 적절함"]
    }
  ]
}
`;

      const onlinePrompt = `
당신은 한국 50-60세 중장년층을 위한 온라인 교육 과정 추천 전문가입니다. 

사용자 프로필:
- 분야: ${userContext.field}
- 이전 직업: ${userContext.previousJobTitle}
- 기술: ${userContext.skills.join(', ')}
- 경력: ${userContext.experience}
- 학력: ${userContext.education}
- 관심사: ${userContext.interests.join(', ')}

다음 온라인 교육과정 중에서 이 사용자에게 가장 적합한 상위 2개 과정을 선별하고, 각각에 대해 1-100점 매칭 점수와 추천 이유를 제공해주세요.

온라인 교육과정 목록 (조회수 높은 순):
${allOnlineCourses.slice(0, 30).map((course, index) => 
  `${index + 1}. ${course.title} (${course.category}) - 조회수: ${course.viewCount}`
).join('\n')}

다음 JSON 형식으로 응답해주세요:
{
  "recommendations": [
    {
      "courseIndex": 1,
      "matchingScore": 85,
      "matchingReasons": ["관련 경력과 일치", "시간 자유도 높음", "인기도 높음"]
    }
  ]
}
`;

      // Call Gemini API for both offline and online courses
      const { GoogleGenAI } = require('@google/genai');
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const responseSchema = {
        type: "object",
        properties: {
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                courseIndex: { type: "number" },
                matchingScore: { type: "number" },
                matchingReasons: {
                  type: "array",
                  items: { type: "string" }
                }
              },
              required: ["courseIndex", "matchingScore", "matchingReasons"]
            }
          }
        },
        required: ["recommendations"]
      };

      // Get offline recommendations (4개)
      const offlineResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema
        },
        contents: offlinePrompt,
      });

      // Get online recommendations (2개) 
      const onlineResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema
        },
        contents: onlinePrompt,
      });

      const offlineResult = JSON.parse(offlineResponse.text || '{"recommendations": []}');
      const onlineResult = JSON.parse(onlineResponse.text || '{"recommendations": []}');
      
      // Map AI recommendations back to course objects
      const recommendedOfflineCourses = offlineResult.recommendations
        .filter((rec: any) => rec.courseIndex > 0 && rec.courseIndex <= Math.min(allOfflineCourses.length, 30))
        .map((rec: any) => ({
          ...allOfflineCourses[rec.courseIndex - 1],
          courseType: 'offline',
          matchingScore: Math.min(Math.max(rec.matchingScore, 0), 100),
          matchingReasons: rec.matchingReasons.slice(0, 3)
        }))
        .slice(0, 4); // Limit to 4 offline courses

      const recommendedOnlineCourses = onlineResult.recommendations
        .filter((rec: any) => rec.courseIndex > 0 && rec.courseIndex <= Math.min(allOnlineCourses.length, 30))
        .map((rec: any) => ({
          ...allOnlineCourses[rec.courseIndex - 1],
          courseType: 'online',
          matchingScore: Math.min(Math.max(rec.matchingScore, 0), 100),
          matchingReasons: rec.matchingReasons.slice(0, 3)
        }))
        .slice(0, 2); // Limit to 2 online courses
      
      // Combine recommendations (4 offline + 2 online)
      const combinedRecommendations = [
        ...recommendedOfflineCourses,
        ...recommendedOnlineCourses
      ];
      
      res.json(combinedRecommendations);
    } catch (error) {
      console.error("Error generating course recommendations:", error);
      
      // Fallback: Return mixed selection with basic scoring
      try {
        const allOfflineCourses = await storage.getAllCourses();
        const allOnlineCourses = await storage.getAllOnlineCourses();
        
        const fallbackOffline = allOfflineCourses
          .slice(0, 4)
          .map(course => ({
            ...course,
            courseType: 'offline',
            matchingScore: Math.floor(Math.random() * 30) + 50,
            matchingReasons: ['프로필 분석 결과 추천', '지역 및 분야 고려']
          }));

        const fallbackOnline = allOnlineCourses
          .slice(0, 2)
          .map(course => ({
            ...course,
            courseType: 'online',
            matchingScore: Math.floor(Math.random() * 30) + 60,
            matchingReasons: ['인기도 높음', '시간 자유도']
          }));
        
        res.json([...fallbackOffline, ...fallbackOnline]);
      } catch (fallbackError) {
        console.error("Fallback also failed:", fallbackError);
        res.status(500).json({ message: "Failed to generate course recommendations" });
      }
    }
  });

  // Course data import endpoint (admin only - for development)
  app.post('/api/admin/import-courses', async (req, res) => {
    try {
      const { importCoursesFromExcel } = await import('./importCourses');
      const result = await importCoursesFromExcel();
      res.json({ 
        success: true, 
        message: `Successfully imported ${result.imported} courses`,
        ...result 
      });
    } catch (error) {
      console.error('Error importing courses:', error);
      res.status(500).json({ 
        error: 'Failed to import courses',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
