import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { useFirebaseAuth } from '../../firebase/mockAuth';
import { useToast } from '../../hooks/use-toast';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { 
  Building2, 
  Users, 
  Briefcase, 
  FileText, 
  Settings,
  LogOut,
  Plus,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp
} from 'lucide-react';

interface Company {
  companyId: string;
  companyName: string;
  industry: string;
  location: string;
  employees: string;
  established: string;
}

interface Job {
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
  createdAt: string;
}

interface Application {
  id: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  appliedAt: string;
  status: 'pending' | 'reviewing' | 'interview' | 'accepted' | 'rejected';
  phone: string;
  age: number;
}

export default function CompanyDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const firebaseAuth = useFirebaseAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  // 디버깅 로그 추가
  console.log('CompanyDashboard 렌더링됨');
  console.log('현재 사용자:', user);
  console.log('현재 URL:', window.location.href);

  // Firebase 기반 회사 데이터 로드
  const { data: companyData } = useQuery({
    queryKey: ['company-profile'],
    queryFn: async () => {
      // Mock 회사 데이터
      return {
        company: {
          companyId: user?.uid || 'company-1',
          companyName: user?.companyName || '스마트 컨설팅',
          industry: user?.businessType || '컨설팅업',
          location: user?.address || '서울시 중구 명동길 456',
          employees: '10-50명',
          established: '2020년'
        }
      };
    },
    enabled: !!user,
  });

  // 채용공고 데이터 로드
  const { data: jobsData } = useQuery({
    queryKey: ['company-jobs'],
    queryFn: async () => {
      const { companyJobPostings } = await import('../../data/mockData');
      return { jobs: companyJobPostings };
    },
    enabled: !!user,
  });

  // 지원자 데이터 로드
  const { data: applicationsData } = useQuery({
    queryKey: ['company-applications'],
    queryFn: async () => {
      const { jobApplications } = await import('../../data/mockData');
      return { applications: jobApplications };
    },
    enabled: !!user,
  });

  // 통계 데이터 로드
  const { data: statsData } = useQuery({
    queryKey: ['company-stats'],
    queryFn: async () => {
      const { companyStats } = await import('../../data/mockData');
      return companyStats;
    },
    enabled: !!user,
  });

  const handleLogout = async () => {
    try {
      setLoading(true);
      
      // 1. 서버 세션 정리
      await fetch('http://localhost:5020/api/company/logout', {
        method: 'POST',
        credentials: 'include',
      });

      // 2. Firebase 로그아웃
      await firebaseAuth.signOut();
      
      // 3. 로컬 스토리지 정리
      localStorage.removeItem('currentUser');
      localStorage.removeItem('companyAuth');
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
    } finally {
      setLoading(false);
    }
  };

  const getCompanyDisplayName = () => {
    return companyData?.company?.companyName || user?.companyName || '회사';
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'closed': return 'secondary';
      case 'draft': return 'outline';
      default: return 'default';
    }
  };

  const getApplicationStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'outline';
      case 'reviewing': return 'secondary';
      case 'interview': return 'default';
      case 'accepted': return 'default';
      case 'rejected': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'reviewing': return <Eye className="w-4 h-4" />;
      case 'interview': return <Users className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const recentJobs = jobsData?.jobs?.slice(0, 3) || [];
  const recentApplications = applicationsData?.applications?.slice(0, 5) || [];

  if (!user) {
    setLocation('/welcome');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 첫 번째 줄: 채용관리 대시보드 제목 */}
          <div className="py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 text-center">
              채용관리 대시보드
            </h1>
          </div>
          
          {/* 두 번째 줄: 아이콘과 회사이름 */}
          <div className="py-6 flex items-center justify-center space-x-4 bg-gray-50 rounded-lg my-4">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center shadow-sm">
              <Building2 className="w-10 h-10 text-orange-600" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {getCompanyDisplayName()}
              </h2>
              <p className="text-sm text-gray-600 mt-1">기업 관리자</p>
            </div>
          </div>
          
          {/* 세 번째 줄: 버튼들 */}
          <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => setLocation('/company/job-posting')}
              className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white px-6"
            >
              <Plus className="w-4 h-4 mr-2" />
              채용공고 등록
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setLocation('/company/settings')}
              className="w-full sm:w-auto px-6"
            >
              <Settings className="w-4 h-4 mr-2" />
              설정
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">전체 채용공고</p>
                      <p className="text-2xl font-bold text-gray-900">{statsData?.totalJobPostings || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">진행중 공고</p>
                      <p className="text-2xl font-bold text-gray-900">{statsData?.activeJobPostings || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">총 지원자</p>
                      <p className="text-2xl font-bold text-gray-900">{statsData?.totalApplications || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">오늘 지원</p>
                      <p className="text-2xl font-bold text-gray-900">{statsData?.todayApplications || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Job Postings */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center">
                    <Briefcase className="w-5 h-5 mr-2" />
                    채용공고 관리
                  </CardTitle>
                  <Button size="sm" onClick={() => setLocation('/company/jobs')}>
                    전체 보기
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentJobs.map((job) => (
                    <div key={job.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{job.title}</h3>
                          <p className="text-sm text-gray-600">{job.department} • {job.location}</p>
                        </div>
                        <Badge variant={getStatusBadgeVariant(job.status)}>
                          {job.status === 'active' ? '진행중' : job.status === 'closed' ? '마감' : '임시저장'}
                        </Badge>
                      </div>
                      <div className="text-gray-600 space-y-1">
                        <div className="flex items-center justify-between">
                          <span>{job.employmentType} • {job.salary}</span>
                          <span className="text-sm">지원자: {job.applicantCount}명</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">마감일: {job.deadline}</span>
                          <span className="text-sm">등록일: {job.createdAt}</span>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end space-x-2">
                        <Button size="sm" variant="outline" onClick={() => setLocation(`/company/jobs/${job.id}`)}>
                          <Eye className="w-4 h-4 mr-1" />
                          상세보기
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setLocation(`/company/applications/${job.id}`)}>
                          <Users className="w-4 h-4 mr-1" />
                          지원자 ({job.applicantCount})
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {recentJobs.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      등록된 채용공고가 없습니다.
                      <div className="mt-4">
                        <Button onClick={() => setLocation('/company/job-posting')}>
                          <Plus className="w-4 h-4 mr-2" />
                          첫 채용공고 등록하기
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building2 className="w-5 h-5 mr-2" />
                  회사 정보
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-600">회사명</p>
                    <p className="text-sm">{companyData?.company?.companyName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">업종</p>
                    <p className="text-sm">{companyData?.company?.industry}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">위치</p>
                    <p className="text-sm">{companyData?.company?.location}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">직원 수</p>
                    <p className="text-sm">{companyData?.company?.employees}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Applications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  최근 지원자
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentApplications.map((application) => (
                    <div key={application.id} className="border-l-4 border-orange-500 pl-4">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <h4 className="font-medium text-sm">{application.applicantName}</h4>
                          <p className="text-xs text-gray-600">{application.applicantEmail}</p>
                        </div>
                        <Badge variant={getApplicationStatusBadgeVariant(application.status)} className="flex items-center gap-1">
                          {getStatusIcon(application.status)}
                          {application.status === 'pending' ? '대기중' :
                           application.status === 'reviewing' ? '검토중' :
                           application.status === 'interview' ? '면접' :
                           application.status === 'accepted' ? '합격' : '불합격'}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-500 space-y-1">
                        <p>나이: {application.age}세</p>
                        <p>지원일: {application.appliedAt}</p>
                      </div>
                    </div>
                  ))}
                  
                  {recentApplications.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      최근 지원자가 없습니다.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>빠른 작업</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/company/job-posting')}>
                    <Plus className="w-4 h-4 mr-2" />
                    새 채용공고 등록
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/company/applications')}>
                    <Users className="w-4 h-4 mr-2" />
                    전체 지원자 관리
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/company/analytics')}>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    채용 통계 보기
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation('/company/settings')}>
                    <Settings className="w-4 h-4 mr-2" />
                    회사 설정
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
