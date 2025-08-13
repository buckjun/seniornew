import { useLocation } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useLogout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const logout = async () => {
    try {
      // Call server logout endpoint
      await fetch('/api/auth/temp-logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Server logout error:', error);
    }
    
    // Clear localStorage
    localStorage.removeItem('tempUser');
    
    // Invalidate queries
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    
    // Show success message
    toast({
      title: "로그아웃",
      description: "성공적으로 로그아웃되었습니다.",
    });
    
    // Redirect to home
    setLocation('/');
  };

  return { logout };
}
