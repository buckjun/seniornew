import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { 
  ArrowLeft, 
  Search, 
  MapPin, 
  Clock, 
  Users,
  BookOpen,
  Monitor
} from 'lucide-react';

// 온라인 강좌 데이터
const onlineCourses = [
  {
    id: 1,
    category: "건설업",
    title: "[구독제] Creative TV",
    views: 1881,
    type: "온라인"
  },
  {
    id: 2,
    category: "제조업", 
    title: "[구독제] ReaDT",
    views: 280,
    type: "온라인"
  },
  {
    id: 3,
    category: "의료",
    title: "[구독제] LIFE+",
    views: 211,
    type: "온라인"
  },
  {
    id: 4,
    category: "건설업",
    title: "리더의 말습관",
    views: 10450,
    type: "온라인"
  },
  {
    id: 5,
    category: "건설업",
    title: "MBTI 직장 사용 설명서",
    views: 6124,
    type: "온라인"
  }
];

// 오프라인 강좌 데이터 (예시)
const offlineCourses = [
  {
    id: 1,
    title: "보험총무사무원 양성과정",
    location: "대전 대덕구",
    duration: "3개월",
    capacity: "20명",
    type: "오프라인"
  },
  {
    id: 2,
    title: "세무사무원 양성과정", 
    location: "대전 중구",
    duration: "2개월",
    capacity: "15명",
    type: "오프라인"
  },
  {
    id: 3,
    title: "아이패드 드로잉 기초",
    location: "대전 서구",
    duration: "1개월",
    capacity: "12명",
    type: "오프라인"
  },
  {
    id: 4,
    title: "K-POP 드라마로 배우는 생활영어",
    location: "대전 유성구",
    duration: "6주",
    capacity: "25명", 
    type: "오프라인"
  }
];

export default function Courses() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'online' | 'offline'>('online');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOnlineCourses = onlineCourses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOfflineCourses = offlineCourses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="py-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => setLocation('/individual/dashboard')}
                className="p-2"
              >
                <ArrowLeft className="w-6 h-6" />
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">강좌찾기</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        {/* 검색 바 */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="강좌명이나 카테고리로 검색하세요"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 py-3"
            />
          </div>
        </div>

        {/* 탭 네비게이션 */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('online')}
            className={`flex-1 flex items-center justify-center px-4 py-2 rounded-md transition-colors ${
              activeTab === 'online'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Monitor className="w-4 h-4 mr-2" />
            온라인 강좌
          </button>
          <button
            onClick={() => setActiveTab('offline')}
            className={`flex-1 flex items-center justify-center px-4 py-2 rounded-md transition-colors ${
              activeTab === 'offline'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BookOpen className="w-4 h-4 mr-2" />
            오프라인 강좌
          </button>
        </div>

        {/* 강좌 목록 */}
        <div className="grid gap-4">
          {activeTab === 'online' ? (
            filteredOnlineCourses.map((course) => (
              <Card key={course.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      {course.category}
                    </Badge>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      온라인
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {course.title}
                  </h3>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-1" />
                    조회수 {course.views.toLocaleString()}회
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            filteredOfflineCourses.map((course) => (
              <Card key={course.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                      오프라인
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {course.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {course.location}
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {course.duration}
                    </div>
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      정원 {course.capacity}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* 검색 결과가 없을 때 */}
        {((activeTab === 'online' && filteredOnlineCourses.length === 0) ||
          (activeTab === 'offline' && filteredOfflineCourses.length === 0)) && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">검색 결과가 없습니다.</p>
            <p className="text-gray-400 text-sm mt-1">다른 검색어를 입력해보세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}
