import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { useToast } from '../../hooks/use-toast';
import { useFirebaseAuth } from '../../firebase/mockAuth';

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
  status: string;
  applicantCount: number;
}

export default function CompanyDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const firebaseAuth = useFirebaseAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    if (!user) {
      setLocation('/welcome');
      return;
    }
    fetchCompanyData();
    fetchJobs();
  }, [user, setLocation]);

  const fetchCompanyData = async () => {
    try {
      const response = await fetch('http://localhost:5007/api/company/profile', {
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('companyAuth')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCompany(data.company);
      } else {
        toast({
          title: "오류",
          description: "회사 정보를 불러올 수 없습니다.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('회사 정보 조회 오류:', error);
      toast({
        title: "오류",
        description: "회사 정보를 불러오는 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await fetch('http://localhost:5007/api/company/jobs', {
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('companyAuth')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setJobs(data.jobs || []);
      }
    } catch (error) {
      console.error('채용공고 조회 오류:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4B896] mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                기업 대시보드
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                {company?.companyName || '회사명'}
              </span>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="text-gray-600 hover:text-gray-900"
              >
                로그아웃
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Company Info Card */}
        {company && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">회사 정보</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">회사명</p>
                  <p className="mt-1 text-sm text-gray-900">{company.companyName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">업종</p>
                  <p className="mt-1 text-sm text-gray-900">{company.industry}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">위치</p>
                  <p className="mt-1 text-sm text-gray-900">{company.location}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">직원 수</p>
                  <p className="mt-1 text-sm text-gray-900">{company.employees}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">설립년도</p>
                  <p className="mt-1 text-sm text-gray-900">{company.established}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Jobs Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-semibold">채용공고 관리</CardTitle>
            <Button
              onClick={() => setLocation('/company/jobs/new')}
              className="bg-[#D4B896] text-[#2F3036] hover:bg-[#D4B896]/90"
            >
              새 채용공고 등록
            </Button>
          </CardHeader>
          <CardContent>
            {jobs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">등록된 채용공고가 없습니다.</p>
                <Button
                  onClick={() => setLocation('/company/jobs/new')}
                  className="bg-[#D4B896] text-[#2F3036] hover:bg-[#D4B896]/90"
                >
                  첫 채용공고 등록하기
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setLocation(`/company/jobs/${job.id}`)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-medium text-gray-900">
                        {job.title}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        job.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {job.status === 'active' ? '모집중' : '마감'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">부서:</span> {job.department}
                      </div>
                      <div>
                        <span className="font-medium">위치:</span> {job.location}
                      </div>
                      <div>
                        <span className="font-medium">경력:</span> {job.experience}
                      </div>
                      <div>
                        <span className="font-medium">지원자:</span> {job.applicantCount}명
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      마감일: {job.deadline}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}