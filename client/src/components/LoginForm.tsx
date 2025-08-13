import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { apiRequest } from '../lib/queryClient';
import { mockAuth } from '../firebase/mockAuth';

export function LoginForm() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'company' | 'individual'>('company');

  // Company login form state
  const [companyForm, setCompanyForm] = useState({
    email: '',
    password: '',
  });

  // Individual login form state
  const [individualForm, setIndividualForm] = useState({
    email: '',
    password: '',
  });

  // 컴포넌트 마운트 시 localStorage 클리어
  useEffect(() => {
    // 이전 사용자 데이터 클리어
    localStorage.removeItem('currentUser');
    // 폼 데이터 초기화
    setCompanyForm({ email: '', password: '' });
    setIndividualForm({ email: '', password: '' });
    setError('');
  }, []);

  // Company login mutation
  const companyLoginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest('POST', '/api/company/login', {
        companyId: data.email,
        password: data.password
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }
      return await response.json();
    },
    onSuccess: (data) => {
      // 사용자 정보를 localStorage에 저장
      const userData = {
        ...data.user,
        userType: 'company'
      };
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      // Firebase mock auth에도 사용자 설정
      mockAuth.currentUser = {
        uid: userData.id || userData.email,
        email: userData.email || userData.companyId,
        userType: 'company',
        ...userData
      };
      
      queryClient.invalidateQueries({ queryKey: ['company-profile'] });
      queryClient.invalidateQueries({ queryKey: ['/firebase/auth/status'] });
      setLocation('/company/dashboard');
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Individual login mutation
  const individualLoginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest('POST', '/api/individual/login', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }
      return await response.json();
    },
    onSuccess: (data) => {
      // 사용자 정보를 localStorage에 저장
      const userData = {
        ...data.user,
        userType: 'individual'
      };
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      // Firebase mock auth에도 사용자 설정
      mockAuth.currentUser = {
        uid: userData.id || userData.email,
        email: userData.email,
        userType: 'individual',
        ...userData
      };
      
      queryClient.invalidateQueries({ queryKey: ['individual-profile'] });
      queryClient.invalidateQueries({ queryKey: ['/firebase/auth/status'] });
      setLocation('/individual/dashboard');
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    companyLoginMutation.mutate(companyForm);
  };

  const handleIndividualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    individualLoginMutation.mutate(individualForm);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-bold text-gray-900">로그인</CardTitle>
          <p className="text-gray-600">계정에 로그인하여 시작하세요</p>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'company' | 'individual')} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="company">기업 회원</TabsTrigger>
              <TabsTrigger value="individual">개인 회원</TabsTrigger>
            </TabsList>

            {/* Company Login */}
            <TabsContent value="company" className="space-y-4">
              <form onSubmit={handleCompanySubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company-email">이메일</Label>
                  <Input
                    id="company-email"
                    type="email"
                    placeholder="company@example.com"
                    value={companyForm.email}
                    onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-password">비밀번호</Label>
                  <Input
                    id="company-password"
                    type="password"
                    value={companyForm.password}
                    onChange={(e) => setCompanyForm({ ...companyForm, password: e.target.value })}
                    required
                  />
                </div>
                {error && activeTab === 'company' && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={companyLoginMutation.isPending}
                >
                  {companyLoginMutation.isPending ? '로그인 중...' : '기업 로그인'}
                </Button>
              </form>
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  계정이 없으신가요?{' '}
                  <button
                    onClick={() => setLocation('/register')}
                    className="text-orange-600 hover:text-orange-800 font-medium"
                  >
                    회원가입
                  </button>
                </p>
              </div>
            </TabsContent>

            {/* Individual Login */}
            <TabsContent value="individual" className="space-y-4">
              <form onSubmit={handleIndividualSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="individual-email">이메일</Label>
                  <Input
                    id="individual-email"
                    type="email"
                    placeholder="individual@example.com"
                    value={individualForm.email}
                    onChange={(e) => setIndividualForm({ ...individualForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="individual-password">비밀번호</Label>
                  <Input
                    id="individual-password"
                    type="password"
                    value={individualForm.password}
                    onChange={(e) => setIndividualForm({ ...individualForm, password: e.target.value })}
                    required
                  />
                </div>
                {error && activeTab === 'individual' && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={individualLoginMutation.isPending}
                >
                  {individualLoginMutation.isPending ? '로그인 중...' : '개인 로그인'}
                </Button>
              </form>
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  계정이 없으신가요?{' '}
                  <button
                    onClick={() => setLocation('/individual/register')}
                    className="text-orange-600 hover:text-orange-800 font-medium"
                  >
                    개인 회원가입
                  </button>
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
