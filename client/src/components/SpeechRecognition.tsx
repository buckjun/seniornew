import React, { useState, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Mic, MicOff, Volume2, StopCircle } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

interface SpeechRecognitionProps {
  onTranscriptComplete: (text: string) => void;
  onProcessedText?: (processedText: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

// Web Speech API 타입 정의
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function SpeechRecognition({ 
  onTranscriptComplete, 
  onProcessedText,
  placeholder = "음성으로 경력을 설명해 주세요...",
  disabled = false 
}: SpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const { toast } = useToast();
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  
  // Web Speech API 지원 확인
  const isSupported = useCallback(() => {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }, []);

  // 마이크 권한 요청
  const requestMicrophonePermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // 권한을 얻었으면 스트림을 즉시 종료
      stream.getTracks().forEach(track => track.stop());
      setHasPermission(true);
      return true;
    } catch (error: any) {
      console.error('Microphone permission denied:', error);
      setHasPermission(false);
      
      let errorMessage = "마이크 권한이 거부되었습니다.";
      
      if (error.name === 'NotAllowedError') {
        errorMessage = "마이크 권한이 차단되었습니다. 브라우저 설정에서 마이크 권한을 허용해 주세요.";
      } else if (error.name === 'NotFoundError') {
        errorMessage = "마이크를 찾을 수 없습니다. 마이크가 연결되어 있는지 확인해 주세요.";
      } else if (error.name === 'NotReadableError') {
        errorMessage = "마이크에 접근할 수 없습니다. 다른 앱에서 마이크를 사용 중일 수 있습니다.";
      }
      
      toast({
        title: "마이크 권한 오류",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  // 음성 인식 시작
  const startListening = useCallback(async () => {
    if (!isSupported()) {
      toast({
        title: "음성 인식 미지원",
        description: "브라우저가 음성 인식을 지원하지 않습니다.",
        variant: "destructive",
      });
      return;
    }

    if (disabled) return;

    // 마이크 권한 확인 및 요청
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      return;
    }

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = 'ko-KR';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = true;
      
      recognition.onstart = () => {
        setIsListening(true);
        toast({
          title: "음성 인식 시작",
          description: "이제 말씀해 주세요.",
        });
      };
      
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscript(finalTranscript + interimTranscript);
        
        if (finalTranscript) {
          onTranscriptComplete(finalTranscript);
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        let errorMessage = "음성 인식 중 오류가 발생했습니다.";
        
        switch (event.error) {
          case 'not-allowed':
            errorMessage = "마이크 권한이 거부되었습니다. 브라우저 설정에서 마이크 권한을 허용해 주세요.";
            break;
          case 'no-speech':
            errorMessage = "음성이 감지되지 않았습니다. 다시 시도해 주세요.";
            break;
          case 'audio-capture':
            errorMessage = "마이크에 접근할 수 없습니다. 마이크 연결을 확인해 주세요.";
            break;
          case 'network':
            errorMessage = "네트워크 연결을 확인해 주세요.";
            break;
          case 'service-not-allowed':
            errorMessage = "음성 인식 서비스가 허용되지 않습니다.";
            break;
          case 'bad-grammar':
            errorMessage = "음성 인식 설정에 문제가 있습니다.";
            break;
          case 'language-not-supported':
            errorMessage = "선택한 언어가 지원되지 않습니다.";
            break;
          default:
            errorMessage = `음성 인식 오류: ${event.error}`;
        }
        
        toast({
          title: "음성 인식 오류",
          description: errorMessage,
          variant: "destructive",
        });
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
      recognition.start();
      
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      toast({
        title: "음성 인식 실패",
        description: "음성 인식을 시작할 수 없습니다.",
        variant: "destructive",
      });
    }
  }, [isSupported, disabled, onTranscriptComplete, toast]);

  // 음성 인식 중지
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  }, []);

  // AI로 텍스트 처리
  const processWithAI = useCallback(async () => {
    if (!transcript.trim()) {
      toast({
        title: "텍스트 없음",
        description: "처리할 텍스트가 없습니다.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('http://localhost:5013/api/ai/process-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ text: transcript }),
      });

      if (!response.ok) {
        throw new Error('Failed to process speech');
      }

      const result = await response.json();
      onProcessedText?.(result.processedText);
      
      toast({
        title: "AI 처리 완료",
        description: "음성 텍스트가 AI로 정리되었습니다.",
      });
    } catch (error) {
      console.error('AI processing failed:', error);
      toast({
        title: "AI 처리 실패",
        description: "텍스트 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [transcript, onProcessedText, toast]);

  // 텍스트 음성 변환 (TTS)
  const speakText = useCallback((text: string) => {
    if (!text.trim()) return;

    if (window.speechSynthesis) {
      // 이전 음성 중지
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        toast({
          title: "음성 합성 오류",
          description: "텍스트를 음성으로 변환할 수 없습니다.",
          variant: "destructive",
        });
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      toast({
        title: "음성 합성 미지원",
        description: "브라우저가 음성 합성을 지원하지 않습니다.",
        variant: "destructive",
      });
    }
  }, [toast]);

  // 음성 중지
  const stopSpeaking = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Mic className="w-5 h-5" />
          <span>음성 인식</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 음성 인식 컨트롤 */}
        <div className="space-y-3">
          {/* 권한 상태 표시 */}
          {hasPermission === false && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2 text-red-700">
                <MicOff className="w-4 h-4" />
                <span className="text-sm font-medium">마이크 권한이 필요합니다</span>
              </div>
              <p className="text-xs text-red-600 mt-1">
                브라우저에서 마이크 권한을 허용해 주세요. 새로고침 후 다시 시도하세요.
              </p>
            </div>
          )}
          
          <div className="flex items-center space-x-2">
          <Button
            onClick={isListening ? stopListening : startListening}
            disabled={disabled || hasPermission === false}
            variant={isListening ? "destructive" : "default"}
            className="flex items-center space-x-2"
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                <span>중지</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>음성 인식 시작</span>
              </>
            )}
          </Button>
        </div>
        

          {transcript && (
            <>
              <Button
                onClick={processWithAI}
                disabled={isProcessing || disabled}
                variant="outline"
              >
                {isProcessing ? "AI 처리 중..." : "AI로 정리하기"}
              </Button>
              
              <Button
                onClick={() => speakText(transcript)}
                disabled={isSpeaking || disabled}
                variant="outline"
                className="flex items-center space-x-2"
              >
                {isSpeaking ? (
                  <>
                    <StopCircle className="w-4 h-4" />
                    <span onClick={stopSpeaking}>중지</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>듣기</span>
                  </>
                )}
              </Button>
            </>
          )}
        </div>

        {/* 인식된 텍스트 표시 */}
        <div className="min-h-[100px] p-3 bg-gray-50 rounded-lg border">
          {isListening && (
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">음성 인식 중...</span>
            </div>
          )}
          
          <div className="text-sm">
            {transcript || (
              <span className="text-gray-400">{placeholder}</span>
            )}
          </div>
        </div>

        {/* 상태 표시 */}
        {(isListening || isProcessing) && (
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
              <span>
                {isListening ? "음성을 듣고 있습니다..." : "AI가 텍스트를 처리하고 있습니다..."}
              </span>
            </div>
          </div>
        )}

        {/* 도움말 */}
        <div className="text-xs text-gray-500 text-center space-y-1">
          <p>음성 인식을 시작하고 경력이나 경험을 자유롭게 말씀해 주세요.</p>
          <p>AI가 내용을 정리하고 구조화해 드립니다.</p>
          <div className="mt-2 p-2 bg-orange-50 rounded text-orange-700">
            <p className="font-medium">🎤 마이크 권한 안내</p>
            <p>• 브라우저에서 마이크 권한 허용이 필요합니다</p>
            <p>• Chrome: 주소창 왼쪽 자물쇠 아이콘 클릭 → 마이크 허용</p>
            <p>• Firefox: 주소창 왼쪽 방패 아이콘 클릭 → 권한 설정</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
