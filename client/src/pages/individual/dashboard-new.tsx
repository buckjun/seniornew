import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { useFirebaseAuth } from '../../firebase/mockAuth';
import { useToast } from '../../hooks/use-toast';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { 
  User, 
  Briefcase, 
  Search, 
  FileText, 
  Settings,
  LogOut,
  MapPin,
  Clock,
  Building,
  Star,
  GraduationCap,
  Calendar
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company?: string;
  location: string;
  workType: string;
  salary: string;
  category: string;
  description: string;
  applicantCount?: number;
  deadline?: string;
}

interface Course {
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
  currentEnrollment: string;
  capacity: string;
}

interface Application {
  id: string;
  jobId: string;
  appliedAt: string;
  status: string;
  job: Job | null;
}

export default function IndividualDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const firebaseAuth = useFirebaseAuth();
  const { toast } = useToast();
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
            job: {
              id: 'job-1',
              title: '카페 매장관리 및 서비스 담당자',
              company: '스마트 컨설팅',
              location: '서울시 중구',
              workType: '정규직',
              salary: '월 250만원 이상',
              category: '서비스업',
              description: '카페 매장 운영 및 고객 서비스 업무'
            }
          },
          {
            id: 'app-2', 
            jobId: 'job-2',
            appliedAt: '2025-08-08',
            status: '서류통과',
            job: {
              id: 'job-2',
              title: '건설현장 안전관리 담당자',
              company: '대한건설',
              location: '서울시 강남구',
              workType: '계약직',
              salary: '월 300만원',
              category: '건설업',
              description: '건설현장의 안전관리 업무'
            }
          }
        ]
      };
    },
    enabled: !!user,
  });

  const handleLogout = async () => {
    try {
      await firebaseAuth.signOut();
      localStorage.removeItem('currentUser');
      toast({
        title: "로그아웃 성공",
        description: "정상적으로 로그아웃되었습니다.",
      });
      setLocation('/welcome');
    } catch (error) {
      console.error('Logout failed:', error);
      toast({
        title: "로그아웃 오류",
        description: "로그아웃 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      setLocation('/welcome');
    }
  };

  const getUserDisplayName = () => {
    if (user?.lastName && user?.firstName) {
      return `${user.lastName}${user.firstName}`;
    }
    return user?.email?.split('@')[0] || '사용자';
  };

  const recentJobs = jobsData?.jobs?.slice(0, 3) || [];
  const myApplications = applicationsData?.applications?.slice(0, 3) || [];
  const recommendedCourses = coursesData?.courses?.slice(0, 3) || [];

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case '검토중': return 'default';
      case '서류통과': return 'secondary';
      case '최종합격': return 'default';
      case '불합격': return 'destructive';
      default: return 'default';
    }
  };

  if (!user) {
    setLocation('/welcome');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  안녕하세요, {getUserDisplayName()}님!
                </h1>
                <p className="text-gray-600">오늘도 새로운 기회를 찾아보세요</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm" onClick={() => setLocation('/individual/profile')}>
                <Settings className="w-4 h-4 mr-2" />
                설정
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                로그아웃
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">지원한 채용공고</p>
                      <p className="text-2xl font-bold text-gray-900">{myApplications.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">새로운 채용공고</p>
                      <p className="text-2xl font-bold text-gray-900">{recentJobs.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">추천 교육과정</p>
                      <p className="text-2xl font-bold text-gray-900">{recommendedCourses.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Job Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="w-5 h-5 mr-2" />
                  채용공고 검색
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Input
                        placeholder="채용공고, 회사명으로 검색하세요"
                        value={jobSearchTerm}
                        onChange={(e) => setJobSearchTerm(e.target.value)}
                      />
                    </div>
                    <Select value={selectedJobCategory} onValueChange={setSelectedJobCategory}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="전체">전체 분야</SelectItem>
                        <SelectItem value="서비스업">서비스업</SelectItem>
                        <SelectItem value="건설업">건설업</SelectItem>
                        <SelectItem value="마케팅">마케팅</SelectItem>
                        <SelectItem value="제조업">제조업</SelectItem>
                        <SelectItem value="정보통신">정보통신</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid gap-4">
                    {recentJobs.map((job) => (
                      <div key={job.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-lg">{job.title}</h3>
                          <Badge variant="secondary">{job.category}</Badge>
                        </div>
                        <div className="text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <Building className="w-4 h-4 mr-2" />
                            {job.company}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2" />
                            {job.location}
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2" />
                            {job.workType} • {job.salary}
                          </div>
                        </div>
                        <div className="mt-3 flex justify-between items-center">
                          <p className="text-sm text-gray-500 line-clamp-2">{job.description}</p>
                          <Button size="sm">지원하기</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {recentJobs.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      검색 조건에 맞는 채용공고가 없습니다.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* My Applications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  내 지원 현황
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myApplications.map((application) => (
                    <div key={application.id} className="border-l-4 border-orange-500 pl-4">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-medium text-sm">{application.job?.title}</h4>
                        <Badge variant={getStatusBadgeVariant(application.status)}>
                          {application.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">{application.job?.company}</p>
                      <p className="text-xs text-gray-500">지원일: {application.appliedAt}</p>
                    </div>
                  ))}
                  
                  {myApplications.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      아직 지원한 채용공고가 없습니다.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recommended Courses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  추천 교육과정
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recommendedCourses.map((course) => (
                    <div key={course.id} className="border rounded-lg p-3">
                      <h4 className="font-medium text-sm mb-2">{course.name}</h4>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center">
                          <Building className="w-3 h-3 mr-1" />
                          {course.institution}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {course.duration} • {course.cost}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          {course.location}
                        </div>
                      </div>
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          {course.currentEnrollment}/{course.capacity}명
                        </span>
                        <Button size="sm" variant="outline">신청</Button>
                      </div>
                    </div>
                  ))}
                  
                  {recommendedCourses.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      추천 교육과정이 없습니다.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>빠른 액션</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/jobs')}>
                    <Search className="w-4 h-4 mr-2" />
                    모든 채용공고 보기
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/courses')}>
                    <GraduationCap className="w-4 h-4 mr-2" />
                    교육과정 찾기
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/individual/profile')}>
                    <User className="w-4 h-4 mr-2" />
                    프로필 편집
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
