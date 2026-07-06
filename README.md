# AI-Hire v2.1 — 배포 가이드

## 구조
- `app/page.js` — 앱 UI (KO/EN, 채용공고 → AI 팀 조직도 → 온보딩 킷)
- `app/api/review/route.js` — 서버 라우트. Anthropic API 키는 서버에만 존재
  - 모델: Claude Haiku 4.5 (현세대 최저가, $1 입력 / $5 출력 per 1M tokens)
  - 프롬프트 캐싱: 고정 규칙 블록에 cache_control 적용
  - 호출 제한: IP당 하루 20회 (엄격한 제한이 필요해지면 Vercel KV 추가)

## 배포 후 필수 설정 (안 하면 심사가 작동하지 않음)
1. https://console.anthropic.com 에서 API 키 발급 (크레딧 $5부터 충전 가능)
2. Vercel 프로젝트 → Settings → Environment Variables → `ANTHROPIC_API_KEY` 추가
3. Deployments 탭에서 Redeploy

## 비용 안전장치 (권장)
- Anthropic Console → Settings → Limits 에서 월 지출 한도 설정 (예: $10)
- 사용자 1명이 심사 1회 + 온보딩 킷 3개를 모두 열어도 약 $0.01~0.015 수준

## 로컬 실행
```
npm install
ANTHROPIC_API_KEY=sk-... npm run dev
```
