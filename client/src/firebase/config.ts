import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase 설정 (개발용 테스트 설정)
const firebaseConfig = {
  apiKey: "test-api-key",
  authDomain: "senior-employment.firebaseapp.com",
  projectId: "senior-employment",
  storageBucket: "senior-employment.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdefghijk"
};

// Firebase 앱 초기화
const app = initializeApp(firebaseConfig);

// Auth 및 Firestore 인스턴스 생성
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
