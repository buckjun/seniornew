import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { JobData } from '../../data/mockData';
import { 
  Search, 
  ArrowLeft,
  MapPin,
  Building,
  Clock,
  Briefcase,
  DollarSign
} from 'lucide-react';

export default function JobsPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedLocation, setSelectedLocation] = useState('전체');

  const { data: jobsData, isLoading } = useQuery({
    queryKey: ['jobs-list', selectedCategory, selectedLocation, searchTerm],
    queryFn: async () => {
      const { sampleJobs, filterJobsByCategory, searchJobs } = await import('../../data/mockData');
      let filteredJobs = filterJobsByCategory(sampleJobs, selectedCategory);
      if (selectedLocation !== '전체') {
        filteredJobs = filteredJobs.filter(job => job.location.includes(selectedLocation));
      }
      filteredJobs = searchJobs(filteredJobs, searchTerm);
      return { jobs: filteredJobs };
    },
    enabled: !!user,
  });

  const categories = ['전체', '사무관리', '서비스', '제조', '교육', '기타'];
  const locations = ['전체', '서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산', '세종'];

  const handleJobClick = (jobId: string) => {
    setLocation(`/individual/jobs/${jobId}`);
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
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <Search className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">채용공고 찾기</h1>
                <p className="text-gray-600">나에게 맞는 일자리를 찾아보세요</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>검색 조건</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  키워드 검색
                </label>
                <Input
                  placeholder="직무, 회사명 등으로 검색"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  직무 분야
                </label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="직무 분야 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  근무 지역
                </label>
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger>
                    <SelectValue placeholder="근무 지역 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Job Results */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              채용공고 목록 ({jobsData?.jobs?.length || 0}건)
            </h2>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">채용공고를 불러오는 중...</p>
            </div>
          ) : jobsData?.jobs && jobsData.jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {jobsData.jobs.map((job: JobData) => (
                <Card 
                  key={job.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleJobClick(job.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {job.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center space-x-1">
                            <Building className="w-4 h-4" />
                            <span>{job.company || '기업정보 없음'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Briefcase className="w-4 h-4" />
                            <span>{job.workType}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="font-medium text-green-600">{job.salary}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <Clock className="w-4 h-4" />
                            <span>마감일: {job.deadline}</span>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <Badge variant="secondary">
                          {job.category}
                        </Badge>
                      </div>
                    </div>
                    
                    {job.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {job.description}
                      </p>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <div className="flex space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {job.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {job.workType}
                        </Badge>
                      </div>
                      <Button size="sm">
                        상세보기
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                검색 결과가 없습니다
              </h3>
              <p className="text-gray-600 mb-4">
                검색 조건을 조정해보시거나 다른 키워드로 검색해보세요
              </p>
              <Button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('전체');
                  setSelectedLocation('전체');
                }}
              >
                검색 조건 초기화
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
