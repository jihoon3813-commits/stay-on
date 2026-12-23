# 스테이온 라운지 (STAY-ON LOUNGE)

주식회사 드림스테이 프리미엄 라이프 케어 멤버십 웹사이트입니다.

## 회사 정보
- **법인명:** 주식회사 드림스테이
- **대표자:** 이준영
- **사업자등록번호:** 513-87-00720
- **법인등록번호:** 200111-0489695
- **개업연월일:** 2017년 03월 20일
- **사업장/본점 소재지:** 서울특별시 강서구 양천로47길 40, 7층 709호(마곡동, 놀라움지식산업센터)
- **대표번호(고객센터):** 02-2063-3855

## 로컬 실행
```bash
npm install
npm run dev
```

## 빌드
```bash
npm run build
```

## 신규 Convex 백엔드 연결 방법
현재 기존 백엔드와의 연결이 완전히 분리되어 있으며, 환경 변수가 비어 있을 때는 `localStorage` 기반 로컬 모드로 동작합니다. (`guest` / `1111` 체험 로그인 가능, 관리자 페이지 기본 비밀번호: `admin1234`)

새 Convex 서버를 연결하려면 아래 절차를 진행하세요.

1. 새 Convex 프로젝트 생성 및 스키마/함수 배포:
   ```bash
   npx convex dev
   ```
   (프로덕션 배포: `npx convex deploy`)
2. 발급된 Convex 주소를 `.env.development` 및 `.env.production` (또는 배포 플랫폼 환경 변수)에 설정:
   ```env
   VITE_CONVEX_URL=https://<your-deployment>.convex.cloud
   VITE_CONVEX_SITE_URL=https://<your-deployment>.convex.site
   ```
3. 다시 빌드 및 배포:
   ```bash
   npm run build
   ```
