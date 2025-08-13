# Senior Re-employment Platform

중장년층을 위한 재취업 플랫폼 - 개인회원과 기업회원을 위한 통합 서비스

## 🚀 빠른 시작

### Windows 환경 (권장)
```bash
# 모든 개발 서버 한 번에 시작
npm run start:dev:win
```

### 크로스 플랫폼
```bash
# 모든 개발 서버 한 번에 시작
npm run dev:all

# 또는 개별 실행
npm run dev:server  # API 서버만
npm run dev:client  # 클라이언트만
```

## 📍 서비스 접속 정보

| 서비스 | URL | 설명 |
|--------|-----|------|
| 🌐 웹사이트 | http://localhost:5175 | React 클라이언트 |
| 🔌 API 서버 | http://localhost:5009 | 통합 API 서버 |
| 💊 헬스체크 | http://localhost:5009/api/health | 서버 상태 확인 |

## 🔐 테스트 계정

### 개인회원
- **이메일**: `senior@test.com`
- **비밀번호**: `test123456`

### 기업회원
- **이메일**: `company@test.com`
- **비밀번호**: `test123456`

## 🛠️ 개발 명령어

### 개발 환경
```bash
npm run dev:all          # API + 클라이언트 동시 실행
npm run dev:server       # API 서버만 실행 (포트: 5009)
npm run dev:client       # 클라이언트만 실행 (포트: 5175)
npm run start:dev        # Node.js 스크립트로 통합 실행
npm run start:dev:win    # Windows 배치 파일로 실행
```

### 프로덕션 환경
```bash
npm run build            # 프로덕션 빌드
npm run start:prod:win   # 프로덕션 서버 실행 (Windows)
npm run start:production # 프로덕션 서버 실행 (크로스 플랫폼)
```

### 유틸리티
```bash
npm run health           # API 서버 상태 확인
npm run check            # TypeScript 타입 체크
npm run db:push          # 데이터베이스 스키마 적용
```

## 🏗️ 서비스 아키텍처

### API 서버 (포트: 5009)
- **개인회원 인증**: `/api/auth/*`
- **기업회원 인증**: `/api/company/*`
- **채용공고 관리**: `/api/jobs/*`
- **AI 서비스**: `/api/ai/*`
- **프로필 관리**: `/api/individual-profiles/*`

### 클라이언트 (포트: 5175)
- **React + Vite** 개발 서버
- **Tailwind CSS** 스타일링
- **Wouter** 라우팅
- **TanStack Query** 데이터 관리

## 🔄 개발 워크플로우

1. **서버 시작**
   ```bash
   npm run start:dev:win
   ```

2. **브라우저 접속**
   - http://localhost:5175

3. **API 테스트**
   - http://localhost:5009/api/health

4. **개발 진행**
   - 파일 변경 시 자동 재시작 (Hot Reload)
   - 서버: tsx 감시, 클라이언트: Vite HMR

## 🐛 트러블슈팅

### 포트 충돌
```bash
# 기존 프로세스 종료
taskkill /f /im node.exe

# 또는 개별 포트 확인
netstat -ano | findstr :5009
netstat -ano | findstr :5175
```

### API 연결 오류
1. 서버 상태 확인: `npm run health`
2. 로그 확인: 각 터미널 창의 출력 메시지
3. 브라우저 개발자 도구 Network 탭 확인

### 환경 변수
개발 시 필요한 환경 변수는 자동으로 설정됩니다:
- `NODE_ENV=development`
- `PORT=5009` (API 서버)

## 📁 프로젝트 구조

```
├── client/src/           # React 클라이언트
│   ├── components/       # 재사용 컴포넌트
│   ├── pages/           # 페이지 컴포넌트
│   │   ├── individual/  # 개인회원 페이지
│   │   └── company/     # 기업회원 페이지
│   ├── hooks/           # React 훅
│   └── lib/             # 유틸리티
├── server/              # Express API 서버
├── scripts/             # 실행 스크립트
└── shared/              # 공통 타입/유틸리티
```

## 🚀 배포

프로덕션 배포를 위해:
```bash
npm run build            # 빌드
npm run start:prod:win   # 프로덕션 실행
```

---

## 📞 지원

문제가 발생하면 다음을 확인하세요:
1. Node.js 버전: v18+ 
2. npm 버전: v8+
3. 포트 5009, 5175가 사용 가능한지 확인
4. 방화벽 설정 확인
