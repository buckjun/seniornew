import { useQuery } from "@tanstack/react-query";
import { useFirebaseAuth, MockUser } from "../firebase/mockAuth";

export function useAuth() {
  const firebaseAuth = useFirebaseAuth();
  
  const { data: user, isLoading, error, refetch } = useQuery({
    queryKey: ["/firebase/auth/status"],
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5분
    queryFn: async (): Promise<MockUser | null> => {
      console.log('Firebase 인증 상태 확인 중...');
      
      // Firebase에서 현재 사용자 가져오기
      const currentUser = firebaseAuth.currentUser;
      
      // localStorage에서도 확인
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser && !currentUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          console.log('localStorage에서 복원된 사용자:', parsedUser);
          return parsedUser;
        } catch (error) {
          console.error('localStorage 사용자 파싱 오류:', error);
          localStorage.removeItem('currentUser');
        }
      }
      
      if (currentUser) {
        console.log('Firebase 인증된 사용자:', currentUser);
        return currentUser;
      }
      
      console.log('인증되지 않은 상태');
      return null;
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    refetch, // 수동으로 인증 상태를 다시 확인할 수 있는 함수
  };
}
