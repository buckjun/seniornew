import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  FileText, 
  Send, 
  Heart, 
  Clock, 
  CheckCircle, 
  XCircle,
  Building,
  MapPin,
  Calendar,
  DollarSign
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { JobData } from '../data/mockData';

interface JobApplicationProps {
  job: JobData;
  onApplicationSubmit?: (jobId: string, applicationData: any) => void;
  isApplied?: boolean;
  applicationStatus?: 'pending' | 'reviewing' | 'interview' | 'accepted' | 'rejected';
}

interface ApplicationFormData {
  coverLetter: string;
  availableStartDate: string;
  salaryExpectation: string;
  workPreference: string;
  additionalInfo: string;
}

export function JobApplication({ 
  job, 
  onApplicationSubmit,
  isApplied = false,
  applicationStatus = 'pending'
}: JobApplicationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [formData, setFormData] = useState<ApplicationFormData>({
    coverLetter: '',
    availableStartDate: '',
    salaryExpectation: '',
    workPreference: 'flexible',
    additionalInfo: ''
  });
  const { toast } = useToast();

  // 지원서 제출
  const handleSubmit = async () => {
    if (!formData.coverLetter.trim()) {
      toast({
        title: "자기소개서 필수",
        description: "자기소개서를 작성해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // API 호출 시뮬레이션
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const applicationData = {
        jobId: job.id,
        ...formData,
        appliedAt: new Date().toISOString(),
        status: 'pending'
      };

      onApplicationSubmit?.(job.id, applicationData);
      
      toast({
        title: "지원 완료",
        description: `${job.company}에 성공적으로 지원했습니다.`,
      });
      
      setIsOpen(false);
    } catch (error) {
      toast({
        title: "지원 실패",
        description: "지원서 제출 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 북마크 토글
  const toggleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast({
      title: isBookmarked ? "북마크 해제" : "북마크 추가",
      description: isBookmarked ? "관심 목록에서 제거되었습니다." : "관심 목록에 추가되었습니다.",
    });
  };

  // 상태별 배지 색상
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: '검토중', variant: 'secondary' as const, icon: Clock },
      reviewing: { label: '서류심사', variant: 'default' as const, icon: FileText },
      interview: { label: '면접예정', variant: 'outline' as const, icon: Calendar },
      accepted: { label: '합격', variant: 'default' as const, icon: CheckCircle },
      rejected: { label: '불합격', variant: 'destructive' as const, icon: XCircle }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const statusInfo = getStatusBadge(applicationStatus);
  const StatusIcon = statusInfo.icon;

  return (
    <Card className="w-full hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-gray-900 mb-2">
              {job.title}
            </CardTitle>
            
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Building className="w-4 h-4" />
                <span>{job.company}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{job.location}</span>
              </div>
              <div className="flex items-center space-x-1">
                <DollarSign className="w-4 h-4" />
                <span>{job.salary}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleBookmark}
              className={`p-2 ${isBookmarked ? 'text-red-500' : 'text-gray-400'}`}
            >
              <Heart className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </Button>
            
            {isApplied && (
              <Badge variant={statusInfo.variant} className="flex items-center space-x-1">
                <StatusIcon className="w-3 h-3" />
                <span>{statusInfo.label}</span>
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* 태그들 */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{job.workType}</Badge>
            <Badge variant="outline">{job.employmentType}</Badge>
            <Badge variant="outline">{job.category}</Badge>
          </div>
          
          {/* 설명 */}
          <p className="text-sm text-gray-600 line-clamp-3">
            {job.description}
          </p>
          
          {/* 마감일 */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">마감일: {job.deadline}</span>
            <span className="text-gray-500">경력: {job.experience}</span>
          </div>
          
          {/* 액션 버튼들 */}
          <div className="flex space-x-2 pt-4">
            {!isApplied ? (
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button className="flex-1 flex items-center space-x-2">
                    <Send className="w-4 h-4" />
                    <span>지원하기</span>
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>지원서 작성</DialogTitle>
                    <DialogDescription>
                      {job.company}의 {job.title} 포지션에 지원합니다
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-6 py-4">
                    {/* 자기소개서 */}
                    <div className="space-y-2">
                      <Label htmlFor="coverLetter">자기소개서 *</Label>
                      <Textarea
                        id="coverLetter"
                        value={formData.coverLetter}
                        onChange={(e) => setFormData(prev => ({ ...prev, coverLetter: e.target.value }))}
                        placeholder="경험과 역량을 바탕으로 지원 동기와 포부를 작성해주세요..."
                        className="min-h-[150px]"
                        maxLength={1000}
                      />
                      <div className="text-sm text-gray-500 text-right">
                        {formData.coverLetter.length}/1000
                      </div>
                    </div>
                    
                    {/* 근무 시작 가능일 */}
                    <div className="space-y-2">
                      <Label htmlFor="startDate">근무 시작 가능일</Label>
                      <Select 
                        value={formData.availableStartDate} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, availableStartDate: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="시작 가능일을 선택하세요" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="immediate">즉시 가능</SelectItem>
                          <SelectItem value="1week">1주 후</SelectItem>
                          <SelectItem value="2weeks">2주 후</SelectItem>
                          <SelectItem value="1month">1개월 후</SelectItem>
                          <SelectItem value="negotiable">협의 가능</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* 희망 급여 */}
                    <div className="space-y-2">
                      <Label htmlFor="salary">희망 급여</Label>
                      <Select 
                        value={formData.salaryExpectation} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, salaryExpectation: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="희망 급여를 선택하세요" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="negotiable">협의</SelectItem>
                          <SelectItem value="2000-2500">200만원 - 250만원</SelectItem>
                          <SelectItem value="2500-3000">250만원 - 300만원</SelectItem>
                          <SelectItem value="3000-3500">300만원 - 350만원</SelectItem>
                          <SelectItem value="3500+">350만원 이상</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* 근무 형태 선호도 */}
                    <div className="space-y-2">
                      <Label>근무 형태 선호도</Label>
                      <Select 
                        value={formData.workPreference} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, workPreference: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="flexible">유연근무 선호</SelectItem>
                          <SelectItem value="fulltime">정규직 선호</SelectItem>
                          <SelectItem value="parttime">시간제 선호</SelectItem>
                          <SelectItem value="remote">재택근무 가능</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* 추가 정보 */}
                    <div className="space-y-2">
                      <Label htmlFor="additionalInfo">추가 정보</Label>
                      <Textarea
                        id="additionalInfo"
                        value={formData.additionalInfo}
                        onChange={(e) => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                        placeholder="추가로 전달하고 싶은 내용이 있다면 작성해주세요..."
                        className="min-h-[100px]"
                        maxLength={500}
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                      취소
                    </Button>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={isSubmitting || !formData.coverLetter.trim()}
                      className="flex items-center space-x-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>제출 중...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>지원서 제출</span>
                        </>
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            ) : (
              <Button disabled className="flex-1">
                지원 완료
              </Button>
            )}
            
            <Button variant="outline" className="px-4">
              상세보기
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
