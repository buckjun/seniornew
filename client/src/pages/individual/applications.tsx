import React from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { JobData } from '../../data/mockData';
import { 
  ArrowLeft,
  FileText,
  MapPin,
  Building,
  Clock,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface Application {
  id: string;
  jobId: string;
  appliedAt: string;
  status: string;
  job: JobData | null;
}

export default function ApplicationsPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: applicationsData, isLoading } = useQuery({
    queryKey: ['individual-applications-full'],
    queryFn: async () => {
      const { sampleJobs } = await import('../../data/mockData');
      return {
        applications: [
          {
            id: 'app-1',
            jobId: 'job-1',
            appliedAt: '2025-08-10',
            status: '검토중',
            job: sampleJobs[0] || null
          },
          {
            id: 'app-2', 
            jobId: 'job-2',
            appliedAt: '2025-08-08',
            status: '서류통과',
            job: sampleJobs[1] || null
          }
        ]
      };
    },
    enabled: !!user,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case '최종합격':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case '서류통과':
        return <CheckCircle className="w-5 h-5 text-orange-600" />;
      case '불합격':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case '검토중':
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case '최종합격':
        return 'bg-green-100 text-green-800 border-green-200';
      case '서류통과':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case '불합격':
        return 'bg-red-100 text-red-800 border-red-200';
      case '검토중':
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Button
              variant="ghost"
              onClick={() => setLocation('/individual/dashboard')}
              className="mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              돌아가기
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">지원 내역</h1>
                <p className="text-gray-600">지원한 채용공고를 확인하세요</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">지원 내역을 불러오는 중...</p>
          </div>
        ) : applicationsData?.applications && applicationsData.applications.length > 0 ? (
          <div className="space-y-4">
            {applicationsData.applications.map((application: Application) => (
              <Card key={application.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-2">
                    {getStatusIcon(application.status)}
                    <h3 className="text-lg font-semibold text-gray-900">
                      {application.job?.title || '채용공고 정보 없음'}
                    </h3>
                    <Badge className={`${getStatusColor(application.status)} border`}>
                      {application.status}
                    </Badge>
                  </div>
                  
                  {application.job && (
                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Building className="w-4 h-4" />
                          <span>{application.job.company}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{application.job.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>지원일: {new Date(application.appliedAt).toLocaleDateString('ko-KR')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>마감일: {application.job.deadline}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {application.job?.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {application.job?.workType}
                      </Badge>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setLocation(`/individual/jobs/${application.jobId}`)}
                    >
                      공고 보기
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              지원한 채용공고가 없습니다
            </h3>
            <p className="text-gray-600 mb-4">
              관심 있는 채용공고에 지원해보세요
            </p>
            <Button onClick={() => setLocation('/individual/jobs')}>
              채용공고 찾아보기
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
