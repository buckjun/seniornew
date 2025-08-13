import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Mic, Upload, Camera, Edit, Sparkles } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { Link } from 'wouter';
import { SpeechRecognition } from '../../components/SpeechRecognition';
import { AISummary } from '../../components/AISummary';

export default function IndividualProfileSetup() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'voice' | 'text' | 'image'>('voice');
  const [profileData, setProfileData] = useState({
    careerText: '',
    resumeFileUrl: '',
    voiceTranscript: '',
    processedText: ''
  });
  const { toast } = useToast();
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // 경력 분석 mutation
  const analyzeCareerMutation = useMutation({
    mutationFn: async (data: { careerText?: string; resumeText?: string }) => {
      const response = await fetch('/api/ai/analyze-career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Analysis failed');
      return response.json();
    },
    onSuccess: (response) => {
      localStorage.setItem('aiAnalysis', JSON.stringify(response));
      toast({
        title: "분석 완료",
        description: "AI가 경력을 성공적으로 분석했습니다.",
      });
      setLocation('/individual/dashboard');
    },
    onError: () => {
      toast({
        title: "분석 실패",
        description: "경력 분석 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  // 이미지 분석 mutation
  const analyzeImageMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const response = await fetch('/api/ai/analyze-resume-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData })
      });
      if (!response.ok) throw new Error('Image analysis failed');
      return response.json();
    },
    onSuccess: (response) => {
      toast({
        title: "이미지 분석 완료",
        description: "이력서 이미지가 성공적으로 분석되었습니다.",
      });
      setProfileData(prev => ({ 
        ...prev, 
        careerText: response.extractedText 
      }));
    },
    onError: () => {
      toast({
        title: "이미지 분석 실패",
        description: "이미지 분석 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  // 음성 인식 완료 핸들러
  const handleTranscriptComplete = (text: string) => {
    setProfileData(prev => ({ 
      ...prev, 
      voiceTranscript: prev.voiceTranscript + ' ' + text 
    }));
  };

  // AI 처리된 텍스트 핸들러
  const handleProcessedText = (processedText: string) => {
    setProfileData(prev => ({ 
      ...prev, 
      processedText,
      careerText: processedText 
    }));
  };

  // 이미지 파일 처리
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "파일 크기 오류",
        description: "5MB 이하의 이미지만 업로드 가능합니다.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      analyzeImageMutation.mutate(result);
    };
    reader.readAsDataURL(file);
  };

  // 최종 분석 실행
  const handleFinalAnalysis = () => {
    if (!profileData.careerText.trim()) {
      toast({
        title: "내용 입력 필요",
        description: "경력 정보를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    analyzeCareerMutation.mutate({ 
      careerText: profileData.careerText,
      resumeText: profileData.processedText 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      {/* 헤더 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <Link href="/welcome">
                <Button variant="ghost" size="sm" className="flex items-center p-2">
                  <ArrowLeft className="w-6 h-6" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">프로필 설정</h1>
                <p className="text-gray-600">AI가 당신의 경력을 분석해 드립니다</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 탭 선택 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-orange-500" />
              <span>경력 정보 입력 방법을 선택하세요</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4">
              <Button
                variant={activeTab === 'voice' ? 'default' : 'outline'}
                onClick={() => setActiveTab('voice')}
                className="flex items-center space-x-2"
              >
                <Mic className="w-4 h-4" />
                <span>음성으로 설명</span>
              </Button>
              <Button
                variant={activeTab === 'text' ? 'default' : 'outline'}
                onClick={() => setActiveTab('text')}
                className="flex items-center space-x-2"
              >
                <Edit className="w-4 h-4" />
                <span>직접 입력</span>
              </Button>
              <Button
                variant={activeTab === 'image' ? 'default' : 'outline'}
                onClick={() => setActiveTab('image')}
                className="flex items-center space-x-2"
              >
                <Camera className="w-4 h-4" />
                <span>이력서 촬영</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 탭별 컨텐츠 */}
        <div className="space-y-8">
          {activeTab === 'voice' && (
            <SpeechRecognition
              onTranscriptComplete={handleTranscriptComplete}
              onProcessedText={handleProcessedText}
              placeholder="음성으로 경력과 경험을 자유롭게 말씀해 주세요..."
            />
          )}

          {activeTab === 'text' && (
            <AISummary
              title="경력 정보 입력 및 AI 요약"
              placeholder="경력, 학력, 자격증, 주요 업무 경험 등을 자유롭게 작성해주세요..."
              onSummaryGenerated={(summary) => {
                setProfileData(prev => ({ 
                  ...prev, 
                  careerText: summary.detailedSummary 
                }));
              }}
            />
          )}

          {activeTab === 'image' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Camera className="w-5 h-5" />
                  <span>이력서 이미지 분석</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                    <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-4">
                      이력서 이미지를 업로드하면 AI가 자동으로 분석합니다
                    </p>
                    
                    <div className="space-y-2">
                      <Button
                        onClick={() => cameraInputRef.current?.click()}
                        disabled={analyzeImageMutation.isPending}
                        className="flex items-center space-x-2"
                      >
                        {analyzeImageMutation.isPending ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>분석 중...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            <span>이미지 업로드</span>
                          </>
                        )}
                      </Button>
                      
                      <p className="text-xs text-gray-500">
                        JPG, PNG 파일 (최대 5MB)
                      </p>
                    </div>
                  </div>
                  
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* 입력된 텍스트 미리보기 */}
          {profileData.careerText && (
            <Card>
              <CardHeader>
                <CardTitle>입력된 경력 정보</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">
                    {profileData.careerText}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 분석 버튼 */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Button
                  onClick={handleFinalAnalysis}
                  disabled={!profileData.careerText.trim() || analyzeCareerMutation.isPending}
                  size="lg"
                  className="w-full max-w-md flex items-center space-x-2"
                >
                  {analyzeCareerMutation.isPending ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>AI 분석 중...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>AI 경력 분석 시작</span>
                    </>
                  )}
                </Button>
                
                <p className="text-sm text-gray-600">
                  AI가 당신의 경력을 분석하여 맞춤형 일자리를 추천해 드립니다
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
