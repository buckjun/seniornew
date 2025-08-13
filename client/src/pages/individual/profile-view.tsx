import React from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { apiRequest } from '../../lib/queryClient';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { 
  ArrowLeft, 
  Edit, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Award, 
  Briefcase,
  GraduationCap,
  Star
} from 'lucide-react';

interface ProfileResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    age?: number;
  };
  profile: {
    summary?: string;
    skills?: string[];
    experience?: string[];
    education?: string[];
    previousSalary?: string;
    desiredSalary?: string;
    employmentType?: string;
    availableStartDate?: string;
    certifications?: string[];
  };
}

export default function IndividualProfileView() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // Load user profile
  const { data: profileData, isLoading } = useQuery<ProfileResponse>({
    queryKey: ['individual-profile'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/individual-profiles/me');
      return await response.json();
    },
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">프로필을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">프로필을 찾을 수 없습니다</p>
          <Button onClick={() => setLocation('/individual/dashboard')}>
            대시보드로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  const { user: userData, profile } = profileData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <Button
              variant="ghost"
              onClick={() => setLocation('/individual/dashboard')}
              className="mr-4 p-2"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 flex-1">내 프로필</h1>
            <div className="ml-auto">
              <Button
                onClick={() => setLocation('/individual/profile-setup')}
                className="flex items-center space-x-2"
              >
                <Edit className="w-4 h-4" />
                <span>프로필 편집</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Basic Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="w-5 h-5 text-orange-600" />
              <span>기본 정보</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-500">이름</label>
                <p className="text-lg font-semibold text-gray-900">
                  {userData.lastName}{userData.firstName}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">나이</label>
                <p className="text-lg text-gray-900">
                  {userData.age ? `${userData.age}세` : '정보 없음'}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <div>
                  <label className="text-sm font-medium text-gray-500">이메일</label>
                  <p className="text-lg text-gray-900">{userData.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <div>
                  <label className="text-sm font-medium text-gray-500">연락처</label>
                  <p className="text-lg text-gray-900">
                    {userData.phone || '등록된 연락처가 없습니다'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        {profile?.summary && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-600" />
                <span>자기소개</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">{profile.summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Skills */}
        {profile?.skills && profile.skills.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-green-600" />
                <span>보유 기술</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Experience */}
        {profile?.experience && profile.experience.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-purple-600" />
                <span>경력 사항</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.experience.map((exp, index) => (
                  <div key={index} className="border-l-4 border-purple-200 pl-4">
                    <p className="text-gray-700">{exp}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Education */}
        {profile?.education && profile.education.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                <span>학력 사항</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.education.map((edu, index) => (
                  <div key={index} className="border-l-4 border-indigo-200 pl-4">
                    <p className="text-gray-700">{edu}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Employment Details */}
        {(profile?.employmentType || profile?.desiredSalary || profile?.availableStartDate) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-red-600" />
                <span>희망 근무 조건</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {profile.employmentType && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">고용 형태</label>
                    <p className="text-lg text-gray-900">{profile.employmentType}</p>
                  </div>
                )}
                {profile.desiredSalary && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">희망 급여</label>
                    <p className="text-lg text-gray-900">{profile.desiredSalary}</p>
                  </div>
                )}
                {profile.availableStartDate && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">근무 가능일</label>
                    <p className="text-lg text-gray-900">{profile.availableStartDate}</p>
                  </div>
                )}
                {profile.previousSalary && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">이전 급여</label>
                    <p className="text-lg text-gray-900">{profile.previousSalary}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Certifications */}
        {profile?.certifications && profile.certifications.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-orange-600" />
                <span>자격증</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {profile.certifications.map((cert, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                    <p className="text-gray-700">{cert}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {(!profile?.summary && (!profile?.skills || profile.skills.length === 0) && 
          (!profile?.experience || profile.experience.length === 0) && 
          (!profile?.education || profile.education.length === 0)) && (
          <Card className="text-center py-12">
            <CardContent>
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                프로필이 비어있습니다
              </h3>
              <p className="text-gray-600 mb-6">
                프로필을 작성하여 더 좋은 기회를 찾아보세요
              </p>
              <Button onClick={() => setLocation('/individual/profile-setup')}>
                프로필 작성하기
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}