import { useQuery } from "@tanstack/react-query";

// 간단한 fetch 함수
async function authFetch(url: string, options?: RequestInit) {
  return fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/company/profile"],
    retry: false,
    queryFn: async () => {
      const res = await authFetch("/api/company/profile");
      
      if (res.status === 401) {
        console.log('회사 인증 필요');
        return null; // 인증되지 않음
      }
      
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      
      return await res.json();
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
  };
}
