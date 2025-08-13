import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Mic, Upload, Camera, Edit, Sparkles } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '../../lib/queryClient';
import { Link } from 'wouter';
import { SpeechRecognition } from '../../components/SpeechRecognition';
import { AISummary } from '../../components/AISummary';

export default function IndividualProfileSetup() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'voice' | 'text' | 'image'>('voice');
  const [isAIResumeModalOpen, setIsAIResumeModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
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
      const response = await fetch('http://localhost:5013/api/ai/analyze-career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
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
      const response = await fetch('http://localhost:5013/api/ai/analyze-resume-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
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

  const processVoiceMutation = useMutation({
    mutationFn: async (transcript: string) => {
      console.log('Processing voice transcript:', transcript);
      const response = await apiRequest('POST', '/api/parse-resume', { 
        resumeText: transcript 
      });
      return await response.json();
    },
    onSuccess: (data) => {
      console.log('Voice processing successful:', data);
      toast({
        title: "음성 분석 완료!",
        description: "음성이 성공적으로 이력서로 변환되었습니다.",
      });
      setLocation('/individual/dashboard');
    },
    onError: (error) => {
      console.error('Voice processing error:', error);
      toast({
        title: "음성 분석 실패",
        description: "음성을 이력서로 변환하는 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    }
  });

  const handleVoiceTranscript = (transcript: string) => {
    console.log('Voice transcript received:', transcript);
  };

  const handleFileUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const fileUrl = uploadedFile.uploadURL;
      
      apiRequest('PUT', '/api/resume-files', { resumeFileURL: fileUrl })
        .then(() => {
          toast({
            title: "업로드 완료",
            description: "이력서 파일이 성공적으로 업로드되었습니다.",
          });
          analyzeCareerMutation.mutate({ resumeText: "업로드된 파일에서 추출된 텍스트" });
        })
        .catch(() => {
          toast({
            title: "업로드 실패",
            description: "파일 업로드 중 오류가 발생했습니다.",
            variant: "destructive",
          });
        });
    }
  };

  const handleGetUploadParameters = async () => {
    const response = await apiRequest('POST', '/api/objects/upload', {});
    const data = await response.json();
    return {
      method: 'PUT' as const,
      url: data.uploadURL,
    };
  };

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const base64Data = base64.split(',')[1];
        analyzeImageMutation.mutate(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSkip = () => {
    setLocation('/individual/dashboard');
  };

  const handleBackButton = () => {
    setLocation('/individual/dashboard');
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white px-4 py-4 border-b border-border sticky top-0 z-10 safe-area-top">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-10 h-10 p-0" 
            onClick={handleBackButton}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h2 className="flex-1 text-heading font-bold text-center">프로필 생성</h2>
          <div className="w-10"></div>
        </div>
      </div>
      <div className="p-6 pb-8">
        {/* Profile Setup Options */}
        <div className="space-y-6">
          {/* AI Voice Input */}
          <div className="border-2 border-primary rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                <Mic className="text-primary text-xl" />
              </div>
              <div>
                <h3 className="text-body font-bold">음성녹음</h3>
                <p className="text-gray-600">가장 쉬운 방법이에요</p>
              </div>
            </div>
            <Button 
              onClick={() => setIsVoiceModalOpen(true)}
              className="w-full bg-[#FF8C42] hover:bg-[#FF8C42]/90 text-white"
              disabled={processVoiceMutation.isPending}
              data-testid="button-voice-input"
            >
              <Mic className="mr-2 h-5 w-5" />
              {processVoiceMutation.isPending ? '분석 중...' : '음성 녹음 시작'}
            </Button>
            <p className="text-sm text-gray-500 mt-2 text-center">
              "10년간 전자제품 매장에서 매니저로 일했습니다"
            </p>
          </div>
          
          {/* File Upload */}
          <div className="border-2 border-gray-200 rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mr-4">
                <Upload className="text-gray-600 text-xl" />
              </div>
              <div>
                <h3 className="text-body font-bold">이력서 파일 업로드</h3>
                <p className="text-gray-600">기존 이력서가 있다면</p>
              </div>
            </div>
            <Button
              onClick={() => {/* 파일 업로드 로직 */}}
              className="w-full bg-[#FF8C42] hover:bg-[#FF8C42]/90 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              <Upload className="mr-2 h-5 w-5" />
              파일 선택 (PDF, DOC, HWP)
            </Button>
          </div>
          
          {/* Camera Scan */}
          <div className="border-2 border-gray-200 rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mr-4">
                <Camera className="text-gray-600 text-xl" />
              </div>
              <div>
                <h3 className="text-body font-bold">사진 스캔</h3>
                <p className="text-gray-600">종이 이력서를 촬영</p>
              </div>
            </div>
            <Button
              onClick={() => cameraInputRef.current?.click()}
              className="w-full btn-ghost"
              disabled={analyzeImageMutation.isPending}
              data-testid="button-camera-scan"
            >
              <Camera className="mr-2 h-5 w-5" />
              {analyzeImageMutation.isPending ? '분석 중...' : '사진 스캔하기'}
            </Button>
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleCameraCapture}
              className="hidden"
            />
          </div>
          
          {/* Natural Language AI Conversion */}
          <div className="border-2 border-[#F5F5DC] rounded-2xl p-6 bg-[#FFFEF0]/50">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-[#F5F5DC] rounded-xl flex items-center justify-center mr-4">
                <Edit className="text-[#D4B896] text-xl" />
              </div>
              <div>
                <h3 className="text-body font-bold">텍스트 변환</h3>
                <p className="text-gray-600">평소 말하듯이 작성하면 AI가 변환</p>
              </div>
            </div>
            <Button 
              onClick={() => setIsAIResumeModalOpen(true)}
              className="w-full bg-[#FF8C42] hover:bg-[#FF8C42]/90 text-white"
              data-testid="button-ai-resume-writer"
            >
              <Edit className="mr-2 h-5 w-5" />
              텍스트 변환 시작
            </Button>
            <p className="text-sm text-gray-500 mt-2 text-center">
              "저는 25년간 제조업에서 생산관리를..."
            </p>
          </div>

          {/* Manual Input */}
          <div className="border-2 border-gray-200 rounded-2xl p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mr-4">
                <Edit className="text-gray-600 text-xl" />
              </div>
              <div>
                <h3 className="text-body font-bold">직접 입력하기</h3>
                <p className="text-gray-600">양식에 맞춰 작성</p>
              </div>
            </div>
            <Link href="/individual/manual-input">
              <Button className="w-full btn-ghost" data-testid="button-manual-input">
                <Edit className="mr-2 h-5 w-5" />
                양식 작성하기
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Skip Option */}
        <Button
          variant="ghost"
          onClick={handleSkip}
          className="w-full mt-8 text-gray-500 py-4 text-body underline"
          data-testid="button-skip-profile"
        >
          나중에 입력하기
        </Button>
      </div>

      {/* Modals */}
      {isAIResumeModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-semibold">AI 이력서 작성</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAIResumeModalOpen(false)}
              >
                닫기
              </Button>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                자연스럽게 경력에 대해 설명해주세요. AI가 이력서 형태로 변환해드립니다.
              </p>
              <textarea
                className="w-full h-32 p-3 border rounded-lg"
                placeholder="예: 저는 25년간 제조업에서 생산관리 업무를 담당했습니다..."
                value={profileData.careerText}
                onChange={(e) => setProfileData(prev => ({ ...prev, careerText: e.target.value }))}
              />
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsAIResumeModalOpen(false)}
                >
                  취소
                </Button>
                <Button
                  onClick={() => {
                    analyzeCareerMutation.mutate({ careerText: profileData.careerText });
                    setIsAIResumeModalOpen(false);
                  }}
                  disabled={!profileData.careerText.trim()}
                >
                  변환하기
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Voice Modal */}
      {isVoiceModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-semibold">음성 경력 입력</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVoiceModalOpen(false)}
              >
                닫기
              </Button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <p className="text-gray-600">
                  마이크 버튼을 누르고 경력에 대해 자연스럽게 말씀해주세요.
                </p>
                
                <SpeechRecognition
                  onTranscriptComplete={(transcript) => {
                    setProfileData(prev => ({ 
                      ...prev, 
                      voiceTranscript: transcript,
                      careerText: transcript 
                    }));
                  }}
                />

                {profileData.voiceTranscript && (
                  <div className="mt-4">
                    <h3 className="font-medium mb-2">음성 인식 결과:</h3>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm">{profileData.voiceTranscript}</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsVoiceModalOpen(false)}
                    className="flex-1"
                  >
                    취소
                  </Button>
                  <Button
                    onClick={() => {
                      if (profileData.voiceTranscript) {
                        analyzeCareerMutation.mutate({ careerText: profileData.voiceTranscript });
                        setIsVoiceModalOpen(false);
                      }
                    }}
                    disabled={!profileData.voiceTranscript?.trim()}
                    className="flex-1"
                  >
                    분석하기
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
