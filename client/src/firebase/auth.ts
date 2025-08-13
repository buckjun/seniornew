import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  UserCredential
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc 
} from 'firebase/firestore';
import { auth, db } from './config';

// 사용자 타입 정의
export interface UserProfile {
  uid: string;
  email: string;
  userType: 'individual' | 'company';
  firstName?: string;
  lastName?: string;
  age?: number;
  phone?: string;
  companyName?: string;
  businessNumber?: string;
  ceoName?: string;
  address?: string;
  businessType?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  isVerified?: boolean;
  createdAt: Date;
}

// 개인 회원가입
export const signUpIndividual = async (
  email: string, 
  password: string, 
  profileData: Partial<UserProfile>
): Promise<UserCredential> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Firestore에 사용자 프로필 저장
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      uid: userCredential.user.uid,
      email: email,
      userType: 'individual',
      ...profileData,
      createdAt: new Date()
    });
    
    return userCredential;
  } catch (error) {
    console.error('개인 회원가입 오류:', error);
    throw error;
  }
};

// 기업 회원가입
export const signUpCompany = async (
  email: string, 
  password: string, 
  profileData: Partial<UserProfile>
): Promise<UserCredential> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Firestore에 기업 프로필 저장
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      uid: userCredential.user.uid,
      email: email,
      userType: 'company',
      ...profileData,
      createdAt: new Date()
    });
    
    return userCredential;
  } catch (error) {
    console.error('기업 회원가입 오류:', error);
    throw error;
  }
};

// 로그인
export const signInUser = async (email: string, password: string): Promise<UserCredential> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential;
  } catch (error) {
    console.error('로그인 오류:', error);
    throw error;
  }
};

// 로그아웃
export const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('로그아웃 오류:', error);
    throw error;
  }
};

// 사용자 프로필 가져오기
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    } else {
      return null;
    }
  } catch (error) {
    console.error('프로필 가져오기 오류:', error);
    throw error;
  }
};

// 테스트 사용자 생성 (개발용)
export const createTestUsers = async () => {
  try {
    // 개인 테스트 사용자
    const individualEmail = 'senior@test.com';
    const individualPassword = 'test123456';
    
    try {
      await signUpIndividual(individualEmail, individualPassword, {
        firstName: '박',
        lastName: '철수',
        age: 52,
        phone: '010-2345-6789'
      });
    } catch (error: any) {
      if (error.code !== 'auth/email-already-in-use') {
        console.error('개인 테스트 사용자 생성 실패:', error);
      }
    }
    
    // 기업 테스트 사용자
    const companyEmail = 'company@test.com';
    const companyPassword = 'test123456';
    
    try {
      await signUpCompany(companyEmail, companyPassword, {
        companyName: '스마트 컨설팅',
        businessNumber: '321-87-65432',
        ceoName: '이대표',
        address: '서울시 중구 명동길 456',
        businessType: '컨설팅업',
        contactPerson: '이대표',
        contactPhone: '02-9876-5432',
        contactEmail: 'ceo@smartcon.com',
        isVerified: true
      });
    } catch (error: any) {
      if (error.code !== 'auth/email-already-in-use') {
        console.error('기업 테스트 사용자 생성 실패:', error);
      }
    }
  } catch (error) {
    console.error('테스트 사용자 생성 오류:', error);
  }
};
