import React, { useState } from "react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { useToast } from "../hooks/use-toast";
import { useLocation } from "wouter";
import { useAuth } from "../hooks/useAuth";
import { SignupForm } from "../components/SignupForm";
import { LoginForm } from "../components/LoginForm";
import { useFirebaseAuth, MockUser } from "../firebase/mockAuth";

export default function Welcome() {
  const [isIndividual, setIsIndividual] = useState(true);
  const [showSignup, setShowSignup] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { refetch } = useAuth();
  const firebaseAuth = useFirebaseAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id || !formData.password) {
      toast({
        title: "입력 오류",
        description: "이메일과 비밀번호를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Firebase 기반 로그인
      const user = await firebaseAuth.signIn(formData.id, formData.password);
      
      // 로그인 성공 처리
      if (user.userType === 'individual') {
        localStorage.setItem('currentUser', JSON.stringify(user));
        toast({
          title: "로그인 성공",
          description: `${user.lastName}${user.firstName}님 환영합니다!`,
        });
        await refetch();
        setLocation('/individual/dashboard');
      } else if (user.userType === 'company') {
        localStorage.setItem('currentUser', JSON.stringify(user));
        toast({
          title: "로그인 성공", 
          description: `${user.companyName}에 오신 것을 환영합니다!`,
        });
        setLocation('/company/dashboard');
      }
    } catch (error: any) {
      console.error('로그인 오류:', error);
      toast({
        title: "로그인 실패",
        description: error.message || "로그인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-[#FFFEF0] to-white">
      {/* Status Bar Space */}
      <div className="h-12"></div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center px-6 py-8">
        
        {/* Tab Selection */}
        {!showSignup && (
          <div className="flex mb-8 max-w-sm mx-auto w-full">
            <button
              onClick={() => setIsIndividual(true)}
              className={`flex-1 py-3 text-lg font-medium border-b-2 transition-colors ${
                isIndividual 
                  ? 'text-[#2F3036] border-[#D4B896]' 
                  : 'text-[#2F3036]/70 border-transparent'
              }`}
              data-testid="tab-individual"
            >
              개인회원
            </button>
            <button
              onClick={() => setIsIndividual(false)}
              className={`flex-1 py-3 text-lg font-medium border-b-2 transition-colors ${
                !isIndividual 
                  ? 'text-[#2F3036] border-[#D4B896]' 
                  : 'text-[#2F3036]/70 border-transparent'
              }`}
              data-testid="tab-company"
            >
              기업회원
            </button>
          </div>
        )}

        {/* Form Content */}
        {showSignup ? (
          <SignupForm 
            isIndividual={isIndividual} 
            onBackToLogin={() => setShowSignup(false)}
          />
        ) : (
        <div className="w-full max-w-sm mx-auto px-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                type="email"
                placeholder="이메일 주소"
                value={formData.id}
                onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
                className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
                data-testid="input-login-id"
              />
            </div>

            <div>
              <Input
                type="password"
                placeholder="비밀번호"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
                data-testid="input-login-password"
              />
            </div>

            {!isIndividual && (
              <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                <h3 className="text-sm font-medium text-orange-800 mb-2">기업 테스트 계정</h3>
                <div className="text-xs text-orange-700 space-y-1">
                  <div>이메일: <span className="font-mono bg-orange-100 px-1 rounded">company@test.com</span></div>
                  <div>비밀번호: <span className="font-mono bg-orange-100 px-1 rounded">test123456</span></div>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-[#D4B896] text-[#2F3036] font-medium rounded-lg hover:bg-[#D4B896]/90 disabled:opacity-50"
              data-testid="button-login"
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </Button>

            {/* 회원가입 링크 */}
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => setShowSignup(true)}
                className="text-sm text-[#2F3036]/70 hover:text-[#2F3036] underline"
              >
                계정이 없으신가요? 회원가입
              </button>
            </div>
          </form>
        </div>
        )}
        
        {/* Login Instructions */}
        {!showSignup && (
          <div className="mt-8 p-4 bg-orange-50 rounded-lg text-sm max-w-sm mx-auto">
            <h4 className="font-semibold mb-3 text-center text-orange-800">🔑 Firebase 테스트 로그인 정보</h4>
            <div className="space-y-3">
              <div className="bg-white p-3 rounded border-l-4 border-green-400">
                <div className="font-medium text-green-800">👤 개인회원</div>
                <div className="text-gray-600">이메일: <code className="bg-gray-100 px-1 rounded">senior@test.com</code></div>
                <div className="text-gray-600">비밀번호: <code className="bg-gray-100 px-1 rounded">test123456</code></div>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-orange-400">
                <div className="font-medium text-orange-800">🏢 기업회원</div>
                <div className="text-gray-600">이메일: <code className="bg-gray-100 px-1 rounded">company@test.com</code></div>
                <div className="text-gray-600">비밀번호: <code className="bg-gray-100 px-1 rounded">test123456</code></div>
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-3 text-center">
              상단 탭에서 회원 유형을 선택 후 로그인하세요
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
