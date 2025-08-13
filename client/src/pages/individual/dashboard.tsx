import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { useFirebaseAuth } from '../../firebase/mockAuth';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '../../lib/queryClient';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { JobData, CourseData } from '../../data/mockData';
import { 
  User, 
  Briefcase, 
  Search, 
  FileText, 
  BookOpen,
  LogOut,
  MapPin,
  Clock,
  Building,
  Star,
  Plus
} from 'lucide-react';

interface Application {
  id: string;
  jobId: string;
  appliedAt: string;
  status: string;
  job: JobData | null;
}

interface ProfileResponse {
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  profile: {
    summary?: string;
    skills?: string[];
    experience?: string[];
    education?: string[];
  };
}

interface JobsResponse {
  jobs: JobData[];
}

interface ApplicationsResponse {
  applications: Application[];
}

export default function IndividualDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const firebaseAuth = useFirebaseAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [jobSearchTerm, setJobSearchTerm] = useState('');
  const [selectedJobCategory, setSelectedJobCategory] = useState('전체');
  const [selectedCourseCategory, setSelectedCourseCategory] = useState('전체');

  // Firebase 기반으로 Mock 데이터 로드
  const { data: jobsData } = useQuery({
    queryKey: ['jobs-search', selectedJobCategory, jobSearchTerm],
    queryFn: async () => {
      // Mock 데이터에서 필터링
      const { sampleJobs, filterJobsByCategory, searchJobs } = await import('../../data/mockData');
      let filteredJobs = filterJobsByCategory(sampleJobs, selectedJobCategory);
      filteredJobs = searchJobs(filteredJobs, jobSearchTerm);
      return { jobs: filteredJobs.slice(0, 6) }; // 최근 6개만 표시
    },
    enabled: !!user,
  });

  const { data: coursesData } = useQuery({
    queryKey: ['courses-search', selectedCourseCategory],
    queryFn: async () => {
      const { sampleCourses, filterCoursesByCategory } = await import('../../data/mockData');
      const filteredCourses = filterCoursesByCategory(sampleCourses, selectedCourseCategory);
      return { courses: filteredCourses.slice(0, 4) }; // 최근 4개만 표시
    },
    enabled: !!user,
  });

  // Mock 프로필 데이터
  const { data: profileData } = useQuery({
    queryKey: ['individual-profile'],
    queryFn: async () => {
      // Firebase 사용자 정보를 기반으로 Mock 프로필 데이터 생성
      return {
        user: {
          firstName: user?.firstName || '사용자',
          lastName: user?.lastName || '',
          email: user?.email || 'user@example.com'
        },
        profile: {
          summary: '경력 20년 이상의 시니어 전문가입니다.',
          skills: ['프로젝트 관리', '팀 리더십', '전략 기획'],
          experience: ['대기업 관리직 15년', '중소기업 컨설팅 5년'],
          education: ['서울대학교 경영학과 졸업', 'MBA 취득']
        }
      };
    },
    enabled: !!user,
  });

  // Mock 지원 현황 데이터
  const { data: applicationsData } = useQuery({
    queryKey: ['individual-applications'],
    queryFn: async () => {
      // 사용자별 지원 현황 Mock 데이터
      return {
        applications: [
          {
            id: 'app-1',
            jobId: 'job-1',
            appliedAt: '2025-08-10',
            status: '검토중',
            job: jobsData?.jobs?.[0] || null
          },
          {
            id: 'app-2', 
            jobId: 'job-2',
            appliedAt: '2025-08-08',
            status: '서류통과',
            job: jobsData?.jobs?.[1] || null
          }
        ]
      };
    },
    enabled: !!user && !!jobsData,
  });

  const handleLogout = async () => {
    try {
      // 1. 서버 세션 정리
      await fetch('http://localhost:5020/api/individual/logout', {
        method: 'POST',
        credentials: 'include',
      });

      // 2. Firebase 로그아웃
      await firebaseAuth.signOut();
      
      // 3. 로컬 스토리지 정리
      localStorage.removeItem('currentUser');
      localStorage.removeItem('individualAuth');
      localStorage.clear(); // 모든 localStorage 데이터 정리
      
      // 4. 쿼리 캐시 무효화
      queryClient.clear();
      
      // 5. 성공 메시지
      toast({
        title: "로그아웃 성공",
        description: "정상적으로 로그아웃되었습니다.",
      });
      
      // 6. 로그인 페이지로 강제 이동
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
      toast({
        title: "로그아웃 오류",
        description: "로그아웃 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      // 오류가 발생해도 로그인 페이지로 이동
      window.location.href = '/login';
    }
  };

  const getUserDisplayName = () => {
    if (profileData?.user) {
      return `${profileData.user.lastName}${profileData.user.firstName}`;
    }
    if (user?.firstName) {
      return `${user.lastName || ''}${user.firstName}`;
    }
    return '사용자';
  };

  const recentJobs = jobsData?.jobs?.slice(0, 3) || [];
  const myApplications = applicationsData?.applications?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          {/* 첫 번째 줄: 내 프로필 제목 */}
          <div className="py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 text-center whitespace-nowrap">
              내 프로필
            </h1>
          </div>
          
          {/* 두 번째 줄: 아이콘과 사용자명 */}
          <div className="py-6 flex items-center justify-center space-x-4 bg-gray-50 rounded-lg my-4">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center shadow-sm">
              <User className="w-10 h-10 text-orange-600" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {getUserDisplayName()}
              </h2>
              <p className="text-sm text-gray-600 mt-1">개인 회원</p>
            </div>
          </div>
          
          {/* 세 번째 줄: 버튼들 */}
          <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => setLocation('/individual/jobs')}
              className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white px-6"
            >
              <Search className="w-4 h-4 mr-2" />
              채용공고 찾기
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/individual/profile-view')}
              className="w-full sm:w-auto px-6"
            >
              <User className="w-4 h-4 mr-2" />
              내 프로필
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/courses')}
              className="w-full sm:w-auto px-6"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              강좌찾기
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full sm:w-auto px-6 border-red-200 text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              로그아웃
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Job Postings with Search */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Search className="w-5 h-5 text-orange-600" />
                  <span>채용공고 찾기</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setLocation('/individual/jobs')}
                >
                  전체보기
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="채용공고를 검색하세요..."
                  value={jobSearchTerm}
                  onChange={(e) => setJobSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              
              {/* Job Categories */}
              <div className="flex flex-wrap gap-2">
                {['전체', '제조업', '서비스업', '건설업', 'IT'].map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedJobCategory(category)}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      selectedJobCategory === category
                        ? 'bg-orange-100 text-orange-700 border border-orange-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              
              {/* Job List */}
              {recentJobs.length > 0 ? (
                recentJobs.map((job: JobData) => (
                  <div 
                    key={job.id} 
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setLocation(`/individual/jobs/${job.id}`)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900">{job.title}</h4>
                      <Badge variant="secondary" className="text-xs">
                        {job.workType}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Building className="w-3 h-3" />
                        <span>{job.company || '기업정보 없음'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-orange-600">{job.salary}</span>
                        <span className="text-xs text-gray-400">
                          마감일: {job.deadline}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>등록된 채용공고가 없습니다</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Applications with Enhanced Features */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <span>지원 내역 관리</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setLocation('/individual/applications')}
                >
                  전체보기
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Application Status Overview */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {myApplications.filter(app => app.status === 'pending').length}
                  </div>
                  <div className="text-xs text-orange-600">검토중</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {myApplications.filter(app => app.status === 'accepted').length}
                  </div>
                  <div className="text-xs text-green-600">합격</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-lg font-bold text-gray-600">
                    {myApplications.length}
                  </div>
                  <div className="text-xs text-gray-600">총 지원</div>
                </div>
              </div>
              
              {/* Recent Applications */}
              {myApplications.length > 0 ? (
                myApplications.map((application: Application) => (
                  <div 
                    key={application.id} 
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setLocation(`/individual/applications/${application.id}`)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900">
                        {application.job?.title || '채용공고 정보 없음'}
                      </h4>
                      <Badge 
                        variant={
                          application.status === 'pending' ? 'secondary' : 
                          application.status === 'accepted' ? 'default' : 
                          'destructive'
                        }
                        className="text-xs"
                      >
                        {application.status === 'pending' ? '검토중' : 
                         application.status === 'accepted' ? '합격' :
                         application.status === 'rejected' ? '불합격' : application.status}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      {application.job && (
                        <>
                          <div className="flex items-center space-x-1">
                            <Building className="w-3 h-3" />
                            <span>{application.job.company || '기업정보 없음'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{application.job.location}</span>
                          </div>
                        </>
                      )}
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>지원일: {new Date(application.appliedAt).toLocaleDateString('ko-KR')}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>아직 지원한 채용공고가 없습니다</p>
                  <Button 
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setLocation('/individual/jobs')}
                  >
                    채용공고 둘러보기
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Profile Status */}
        {profileData && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5 text-green-600" />
                <span>프로필 현황</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {profileData.profile?.skills?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">보유 기술</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {profileData.profile?.experience?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">경력 사항</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {myApplications.length}
                  </div>
                  <div className="text-sm text-gray-600">지원 건수</div>
                </div>
              </div>
              {(!profileData.profile?.summary || profileData.profile.summary.trim() === '') && (
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Star className="w-5 h-5 text-yellow-600" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">
                        프로필을 완성해보세요!
                      </p>
                      <p className="text-sm text-yellow-700">
                        완성된 프로필은 더 많은 기업의 관심을 받을 수 있습니다.
                      </p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="mt-3"
                    onClick={() => setLocation('/individual/profile-setup')}
                  >
                    프로필 작성하기
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}