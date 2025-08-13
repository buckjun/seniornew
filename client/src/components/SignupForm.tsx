import { useState } from 'react';
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { useToast } from "../hooks/use-toast";
import { useLocation } from "wouter";
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '../lib/queryClient';

interface SignupFormProps {
  isIndividual?: boolean;
  onBackToLogin?: () => void;
}

export function SignupForm({ isIndividual = true, onBackToLogin }: SignupFormProps) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    age: '',
    companyName: '',
    businessNumber: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const signupMutation = useMutation({
    mutationFn: async (userData: any) => {
      const endpoint = isIndividual ? '/api/auth/signup' : '/api/company/signup';
      const response = await apiRequest('POST', endpoint, userData);
      return response;
    },
    onSuccess: (data) => {
      toast({
        title: "회원가입 성공",
        description: "환영합니다! 로그인해주세요.",
      });
      if (isIndividual) {
        setLocation('/individual/profile-setup');
      } else {
        setLocation('/company/dashboard');
      }
    },
    onError: (error) => {
      toast({
        title: "회원가입 실패",
        description: "회원가입 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username || !formData.email || !formData.password) {
      toast({
        title: "입력 오류",
        description: "필수 항목을 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "비밀번호 불일치",
        description: "비밀번호가 일치하지 않습니다.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 8) {
      toast({
        title: "비밀번호 오류",
        description: "비밀번호는 8자 이상이어야 합니다.",
        variant: "destructive",
      });
      return;
    }

    const userData = {
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phoneNumber,
      age: parseInt(formData.age) || 50,
      ...(isIndividual ? {} : {
        companyName: formData.companyName,
        businessNumber: formData.businessNumber
      })
    };

    signupMutation.mutate(userData);
  };

  return (
    <div className="w-full max-w-sm mx-auto px-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 아이디 입력 */}
        <div>
          <Label htmlFor="username" className="text-sm text-[#2F3036] mb-1 block">
            아이디 *
          </Label>
          <Input
            id="username"
            type="text"
            placeholder="아이디 (3글자 이상)"
            value={formData.username}
            onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
            className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
            data-testid="input-signup-username"
            required
          />
        </div>

        {/* 이메일 입력 */}
        <div>
          <Label htmlFor="email" className="text-sm text-[#2F3036] mb-1 block">
            이메일 *
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="이메일 주소"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
            data-testid="input-signup-email"
            required
          />
        </div>

        {/* 이름 입력 (개인회원만) */}
        {isIndividual && (
          <div className="flex space-x-2">
            <div className="flex-1">
              <Label htmlFor="firstName" className="text-sm text-[#2F3036] mb-1 block">
                성
              </Label>
              <Input
                id="firstName"
                type="text"
                placeholder="성"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
                data-testid="input-signup-firstname"
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="lastName" className="text-sm text-[#2F3036] mb-1 block">
                이름
              </Label>
              <Input
                id="lastName"
                type="text"
                placeholder="이름"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
                data-testid="input-signup-lastname"
              />
            </div>
          </div>
        )}

        {/* 전화번호 입력 */}
        <div>
          <Label htmlFor="phoneNumber" className="text-sm text-[#2F3036] mb-1 block">
            전화번호
          </Label>
          <Input
            id="phoneNumber"
            type="tel"
            placeholder="010-1234-5678"
            value={formData.phoneNumber}
            onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
            className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
            data-testid="input-signup-phone"
          />
        </div>

        {/* 나이 입력 (개인회원만) */}
        {isIndividual && (
          <div>
            <Label htmlFor="age" className="text-sm text-[#2F3036] mb-1 block">
              나이
            </Label>
            <Input
              id="age"
              type="number"
              placeholder="나이"
              value={formData.age}
              onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
              className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
              data-testid="input-signup-age"
              min="18"
              max="100"
            />
          </div>
        )}

        {/* 회사 정보 (기업회원만) */}
        {!isIndividual && (
          <>
            <div>
              <Label htmlFor="companyName" className="text-sm text-[#2F3036] mb-1 block">
                회사명 *
              </Label>
              <Input
                id="companyName"
                type="text"
                placeholder="회사명"
                value={formData.companyName}
                onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
                data-testid="input-signup-company"
                required
              />
            </div>
            <div>
              <Label htmlFor="businessNumber" className="text-sm text-[#2F3036] mb-1 block">
                사업자등록번호
              </Label>
              <Input
                id="businessNumber"
                type="text"
                placeholder="123-45-67890"
                value={formData.businessNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, businessNumber: e.target.value }))}
                className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
                data-testid="input-signup-business"
              />
            </div>
          </>
        )}

        {/* 비밀번호 입력 */}
        <div>
          <Label htmlFor="password" className="text-sm text-[#2F3036] mb-1 block">
            비밀번호 *
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="비밀번호 (8자 이상)"
            value={formData.password}
            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
            className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
            data-testid="input-signup-password"
            required
            minLength={8}
          />
        </div>

        {/* 비밀번호 확인 입력 */}
        <div>
          <Label htmlFor="confirmPassword" className="text-sm text-[#2F3036] mb-1 block">
            비밀번호 확인 *
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="비밀번호 확인"
            value={formData.confirmPassword}
            onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
            className="w-full h-12 px-4 bg-white border border-[#2F3036]/20 rounded-lg text-[#2F3036] placeholder-[#2F3036]/50"
            data-testid="input-signup-confirm-password"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={signupMutation.isPending}
          className="w-full h-12 bg-[#D4B896] text-[#2F3036] font-medium rounded-lg hover:bg-[#D4B896]/90 disabled:opacity-50"
          data-testid="button-signup"
        >
          {signupMutation.isPending ? "가입 중..." : "회원가입"}
        </Button>

        {onBackToLogin && (
          <div className="text-center">
            <button
              type="button"
              onClick={onBackToLogin}
              className="text-sm text-[#2F3036]/70 hover:text-[#2F3036] underline"
            >
              이미 계정이 있으신가요? 로그인
            </button>
          </div>
        )}

        <div className="text-center text-xs text-[#2F3036]/50 mt-4">
          <p>회원가입 시 <span className="text-[#FF8C42] font-medium">일있슈</span>의 이용약관 및 개인정보처리방침에 동의하는 것으로 간주됩니다.</p>
        </div>
      </form>
    </div>
  );
}
