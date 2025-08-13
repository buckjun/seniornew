import React, { useState } from 'react';
import { useParams, Link } from 'wouter';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { MobileNav } from '../../../components/ui/mobile-nav';
import { ArrowLeft, User, Phone, Mail, Star, Eye, MessageCircle, Calendar, Award, MapPin, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../hooks/useAuth';

interface JobApplication {
  id: string;
  jobId: string;
  applicant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    age: number;
    profile: {
      summary: string;
      skills: string[];
      experience: Array<{
        title: string;
        company: string;
        period: string;
        description: string;
      }>;
      education: string;
      preferredJobTypes: string[];
      preferredLocations: string[];
    };
  };
  coverLetter: string;
  matchingScore: number;
  appliedAt: Date;
  status: string;
  aiMatch: {
    matchingScore: number;
    matchingReasons: string[];
    skillMatches: string[];
    experienceRelevance: number;
  };
}

export default function JobApplications() {
  const params = useParams();
  const jobId = params.jobId;
  const { user } = useAuth();
  const [selectedApplicant, setSelectedApplicant] = useState<JobApplication | null>(null);

  // Fetch job applications
  const { data: applications, isLoading } = useQuery<JobApplication[]>({
    queryKey: [`/api/jobs/${jobId}/applications`],
    enabled: !!user && !!jobId,
    queryFn: async () => {
      const response = await fetch(`http://localhost:5007/api/jobs/${jobId}/applications`, {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }
      return response.json();
    },
  });

  // Fetch job details
  const { data: job } = useQuery<{title: string}>({
    queryKey: [`/api/jobs/${jobId}`],
    enabled: !!user && !!jobId,
    queryFn: async () => {
      const response = await fetch(`http://localhost:5007/api/jobs/${jobId}`, {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch job details');
      }
      return response.json();
    },
  });

  const getMatchingScoreColor = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 80) return 'bg-orange-500';
    if (score >= 70) return 'bg-yellow-500';
    return 'bg-gray-500';
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('ko-KR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (selectedApplicant) {
    return (
      <div className="min-h-screen pb-20">
        {/* Header */}
        <div className="gradient-primary px-4 py-6 text-white safe-area-top">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedApplicant(null)}
              className="mr-3 p-2 bg-white/20 hover:bg-white/30"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </Button>
            <div>
              <h1 className="text-body font-bold">
                {selectedApplicant.applicant.lastName}{selectedApplicant.applicant.firstName}님의 이력서
              </h1>
              <p className="text-sm opacity-90">
                AI 매칭도 {selectedApplicant.matchingScore}%
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Basic Info */}
          <div className="card-mobile">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mr-4">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-body font-bold">
                    {selectedApplicant.applicant.lastName}{selectedApplicant.applicant.firstName}
                  </h3>
                  <p className="text-gray-600">{selectedApplicant.applicant.age}세</p>
                </div>
              </div>
              <Badge className={`${getMatchingScoreColor(selectedApplicant.matchingScore)} text-white`}>
                {selectedApplicant.matchingScore}% 매칭
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                <span className="text-sm">{selectedApplicant.applicant.email}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Phone className="w-4 h-4 mr-2" />
                <span className="text-sm">{selectedApplicant.applicant.phone}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-4 h-4 mr-2" />
                <span className="text-sm">지원일: {formatDate(selectedApplicant.appliedAt)}</span>
              </div>
            </div>
          </div>

          {/* AI Matching Analysis */}
          <div className="card-mobile">
            <h4 className="text-body font-bold mb-3 flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-500" />
              AI 매칭 분석
            </h4>
            <div className="space-y-3">
              {selectedApplicant.aiMatch.matchingReasons.map((reason, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p className="text-gray-700 text-sm">{reason}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">경험 연관성</span>
                <span className="font-semibold">{selectedApplicant.aiMatch.experienceRelevance}%</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {selectedApplicant.aiMatch.skillMatches.map((skill, index) => (
                  <Badge key={index} className="bg-orange-100 text-orange-800 text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="card-mobile">
            <h4 className="text-body font-bold mb-3">자기소개</h4>
            <p className="text-gray-700 leading-relaxed">
              {selectedApplicant.applicant.profile.summary}
            </p>
          </div>

          {/* Skills */}
          <div className="card-mobile">
            <h4 className="text-body font-bold mb-3">보유 기술</h4>
            <div className="flex flex-wrap gap-2">
              {selectedApplicant.applicant.profile.skills.map((skill, index) => (
                <Badge key={index} className="bg-gray-100 text-gray-800">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="card-mobile">
            <h4 className="text-body font-bold mb-4">경력사항</h4>
            <div className="space-y-4">
              {selectedApplicant.applicant.profile.experience.map((exp, index) => (
                <div key={index} className="border-l-2 border-primary pl-4">
                  <h5 className="font-semibold">{exp.title}</h5>
                  <p className="text-primary text-sm">{exp.company}</p>
                  <p className="text-gray-600 text-sm mb-2">{exp.period}</p>
                  <p className="text-gray-700 text-sm">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="card-mobile">
            <h4 className="text-body font-bold mb-3 flex items-center">
              <Award className="w-5 h-5 mr-2" />
              학력사항
            </h4>
            <p className="text-gray-700">{selectedApplicant.applicant.profile.education}</p>
          </div>

          {/* Cover Letter */}
          <div className="card-mobile">
            <h4 className="text-body font-bold mb-3">지원동기</h4>
            <p className="text-gray-700 leading-relaxed">
              {selectedApplicant.coverLetter}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button className="w-full btn-primary">
              <MessageCircle className="w-4 h-4 mr-2" />
              면접 제안 보내기
            </Button>
            <Button variant="outline" className="w-full">
              <Phone className="w-4 h-4 mr-2" />
              전화 연결하기
            </Button>
          </div>
        </div>

        <MobileNav type="company" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="gradient-primary px-4 py-6 text-white safe-area-top">
        <div className="flex items-center mb-4">
          <Link href="/company/dashboard">
            <Button
              variant="ghost"
              size="sm"
              className="mr-3 p-2 bg-white/20 hover:bg-white/30"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </Button>
          </Link>
          <div>
            <h1 className="text-body font-bold">지원자 목록</h1>
            <p className="text-sm opacity-90">
              {job?.title || '채용공고'} · 총 {applications?.length || 0}명 지원
            </p>
          </div>
        </div>
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-mobile animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : applications && applications.length > 0 ? (
          <div className="space-y-4">
            {applications
              .sort((a, b) => b.matchingScore - a.matchingScore)
              .map((application) => (
                <div
                  key={application.id}
                  className="card-mobile cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedApplicant(application)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center flex-1">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-4">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-body">
                          {application.applicant.lastName}{application.applicant.firstName}님
                        </h3>
                        <p className="text-gray-600 text-sm">{application.applicant.age}세</p>
                        <p className="text-gray-500 text-xs mt-1">
                          {formatDate(application.appliedAt)} 지원
                        </p>
                      </div>
                    </div>
                    <Badge className={`${getMatchingScoreColor(application.matchingScore)} text-white`}>
                      {application.matchingScore}%
                    </Badge>
                  </div>

                  <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                    {application.applicant.profile.summary}
                  </p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {application.aiMatch.skillMatches.slice(0, 3).map((skill, index) => (
                      <Badge key={index} className="bg-orange-100 text-orange-800 text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {application.aiMatch.skillMatches.length > 3 && (
                      <Badge className="bg-gray-100 text-gray-600 text-xs">
                        +{application.aiMatch.skillMatches.length - 3}개
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-500 text-sm">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{application.applicant.profile.preferredLocations[0]}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedApplicant(application);
                      }}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      이력서 보기
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="card-mobile text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-body font-semibold mb-2">아직 지원자가 없습니다</h4>
            <p className="text-gray-600">채용공고가 게시되면 지원자가 나타날 예정입니다.</p>
          </div>
        )}
      </div>

      <MobileNav type="company" />
    </div>
  );
}
