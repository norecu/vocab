# 단어장 (Vocab Notebook)

플래시카드, 단어 목록, 게임으로 영어 어휘를 익히는 Next.js 단어장 앱입니다.

## 주요 기능

- **대시보드**: 학습 현황과 내 세트 요약 (시스템 세트 "전체"는 표시되지 않음)
- **내 단어장**: 세트별 가로 탭, 단어 검색, 의미/단어 가리기(x축 flip), 중요 단어(별) 표시, 세트 생성 및 설정(이름/설명 수정)
- **암기하기**: 오늘의 카드와 단어 목록을 드래그/키보드로 크기 조절. 폭이 줄어들면 뜻을 한 줄로, 품사를 영문 약어로, 발음기호를 생략
- **게임**: 단어 퀴즈
- 단어 상세 모달 (품사별 여러 뜻, 반응형)

## 기술 스택

- Next.js 16 (App Router) / React 19
- Tailwind CSS v4, shadcn/ui 스타일 토큰, Base UI
- TypeScript

## 시작하기

```bash
pnpm install
pnpm dev
```

http://localhost:3000 에서 확인할 수 있습니다. npm, yarn으로도 실행할 수 있습니다.

```bash
pnpm build      # 프로덕션 빌드
pnpm start      # 프로덕션 서버 실행
pnpm typecheck  # 타입 검사
```

Node.js 20.9 이상이 필요합니다.

## 데이터

- 기본 단어 데이터는 `lib/words.json`에 있고, `lib/words.ts`에서 타입과 함께 불러옵니다.
- 세트와 학습 상태는 `lib/vocab-store.tsx`의 공통 스토어에서 관리합니다. 외부 DB나 환경 변수는 필요하지 않습니다.
- 단어를 추가하려면 `lib/words.json`을 수정하세요.

## 폴더 구조

```
app/                 라우트 (/, /words, /study, /game)
components/ui/       공통 UI (button, dialog)
components/vocab/    단어장 기능 컴포넌트
lib/                 스토어, 단어 데이터, 유틸
public/              아이콘
```

## 배포

Vercel에 GitHub 저장소를 연결하면 별도 설정 없이 배포됩니다.
