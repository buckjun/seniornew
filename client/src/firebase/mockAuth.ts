// Firebase 에뮬레이터를 사용한 로컬 개발 설정
interface MockUser {
  uid: string;
  email: string;
  userType: 'individual' | 'company';
  [key: string]: any;
}

interface MockAuthService {
  currentUser: MockUser | null;
  users: MockUser[];
}

// 로컬 모킹 서비스
class LocalFirebaseAuth implements MockAuthService {
  currentUser: MockUser | null = null;
  users: MockUser[] = [
    {
      uid: 'test-individual-1',
      email: 'senior@test.com',
      userType: 'individual',
      firstName: '박',
      lastName: '철수',
      age: 52,
      phone: '010-2345-6789'
    },
    {
      uid: 'test-company-1', 
      email: 'company@test.com',
      userType: 'company',
      companyName: '스마트 컨설팅',
      businessNumber: '321-87-65432',
      ceoName: '이대표',
      address: '서울시 중구 명동길 456',
      businessType: '컨설팅업',
      contactPerson: '이대표',
      contactPhone: '02-9876-5432',
      contactEmail: 'ceo@smartcon.com',
      isVerified: true
    }
  ];

  // 로그인
  async signIn(email: string, password: string): Promise<MockUser> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 테스트 비밀번호 체크
        if (password !== 'test123456') {
          reject(new Error('비밀번호가 올바르지 않습니다.'));
          return;
        }

        const user = this.users.find(u => u.email === email);
        if (user) {
          this.currentUser = user;
          resolve(user);
        } else {
          reject(new Error('사용자를 찾을 수 없습니다.'));
        }
      }, 500); // 실제 네트워크 지연 시뮬레이션
    });
  }

  // 로그아웃
  async signOut(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.currentUser = null;
        resolve();
      }, 300);
    });
  }

  // 회원가입
  async signUp(email: string, password: string, userData: Partial<MockUser>): Promise<MockUser> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (this.users.find(u => u.email === email)) {
          reject(new Error('이미 존재하는 이메일입니다.'));
          return;
        }

        const newUser: MockUser = {
          uid: `user-${Date.now()}`,
          email,
          ...userData
        } as MockUser;

        this.users.push(newUser);
        this.currentUser = newUser;
        resolve(newUser);
      }, 800);
    });
  }

  // 현재 사용자 가져오기
  getCurrentUser(): MockUser | null {
    return this.currentUser;
  }

  // 사용자 프로필 업데이트
  async updateProfile(uid: string, data: Partial<MockUser>): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userIndex = this.users.findIndex(u => u.uid === uid);
        if (userIndex >= 0) {
          this.users[userIndex] = { ...this.users[userIndex], ...data };
          if (this.currentUser?.uid === uid) {
            this.currentUser = this.users[userIndex];
          }
          resolve();
        } else {
          reject(new Error('사용자를 찾을 수 없습니다.'));
        }
      }, 400);
    });
  }
}

// 전역 인스턴스
export const mockAuth = new LocalFirebaseAuth();

// React에서 사용할 훅들
export const useFirebaseAuth = () => {
  return {
    signIn: mockAuth.signIn.bind(mockAuth),
    signOut: mockAuth.signOut.bind(mockAuth),
    signUp: mockAuth.signUp.bind(mockAuth),
    currentUser: mockAuth.getCurrentUser(),
    updateProfile: mockAuth.updateProfile.bind(mockAuth)
  };
};

// 타입 내보내기
export type { MockUser };
