import React from 'react';
import { useLocation, useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { JobData } from '../../data/mockData';
import { 
  ArrowLeft,
  MapPin,
  Building,
  Clock,
  Calendar,
  DollarSign,
  Briefcase,
  GraduationCap,
  User,
  CheckCircle
} from 'lucide-react';

export default function JobDetailPage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/individual/jobs/:jobId');
  const { user } = useAuth();
  const jobId = params?.jobId;

  const { data: jobData, isLoading } = useQuery({
    queryKey: ['job-detail', jobId],
    queryFn: async () => {
      const { sampleJobs } = await import('../../data/mockData');
      const job = sampleJobs.find(j => j.id === jobId);
      return job || null;
    },
    enabled: !!jobId && !!user,
  });

  const handleApply = () => {
    // 지원하기 로직 - 실제로는 API 호출
    console.log('지원하기:', jobId);
    alert('지원이 완료되었습니다!');
    setLocation('/individual/applications');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">채용공고를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!jobData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            채용공고를 찾을 수 없습니다
          </h2>
          <p className="text-gray-600 mb-4">
            요청하신 채용공고가 존재하지 않거나 삭제되었습니다.
          </p>
          <Button onClick={() => setLocation('/individual/jobs')}>
            채용공고 목록으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Button
              variant="ghost"
              onClick={() => setLocation('/individual/jobs')}
              className="mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              목록으로
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{jobData.title}</h1>
              <p className="text-gray-600">{jobData.company}</p>
            </div>
            <Badge variant="secondary" className="ml-4">
              {jobData.category}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5" />
                  <span>채용 정보</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">회사명:</span>
                    <span className="text-sm text-gray-900">{jobData.company}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">근무지:</span>
                    <span className="text-sm text-gray-900">{jobData.location}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">근무형태:</span>
                    <span className="text-sm text-gray-900">{jobData.workType}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">급여:</span>
                    <span className="text-sm text-gray-900 font-medium text-green-600">{jobData.salary}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">고용형태:</span>
                    <span className="text-sm text-gray-900">{jobData.employmentType}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">마감일:</span>
                    <span className="text-sm text-gray-900">{jobData.deadline}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Job Description */}
            <Card>
              <CardHeader>
                <CardTitle>상세 설명</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {jobData.description}
                </p>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>지원 자격</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {jobData.requirements}
                </p>
              </CardContent>
            </Card>

            {/* Benefits */}
            {jobData.benefits && (
              <Card>
                <CardHeader>
                  <CardTitle>복리후생</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {jobData.benefits}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Application Card */}
            <Card>
              <CardHeader>
                <CardTitle>지원하기</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">학력:</span>
                    <span className="text-sm text-gray-900">{jobData.education}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">경력:</span>
                    <span className="text-sm text-gray-900">{jobData.experience}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleApply}
                >
                  지원하기
                </Button>
                
                <p className="text-xs text-gray-500 text-center">
                  지원하기 버튼을 클릭하면 이력서가 해당 기업에 전송됩니다.
                </p>
              </CardContent>
            </Card>

            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle>기업 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <span className="text-sm font-medium text-gray-700">회사명:</span>
                  <span className="text-sm text-gray-900 ml-2">{jobData.company}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">업종:</span>
                  <span className="text-sm text-gray-900 ml-2">{jobData.category}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">주소:</span>
                  <span className="text-sm text-gray-900 ml-2">{jobData.location}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
