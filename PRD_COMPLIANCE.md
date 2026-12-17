# PRD 구현 대조표

현재 제출용 명세는 `PRD.md` (Version 1.2)입니다. 원본 `Argument_Lab_PRD (1).pdf` (Version 1.0)는 로컬 개발 기록으로 보존하고 Git에서 제외합니다. 아래 평가는 이 폴더의 소스와 로컬 테스트 결과 기준입니다. 외부 서비스 배포 여부는 검증하지 못했습니다.

PRD에서 **Should-have**와 **Nice-to-have**로 지정한 항목은 선택 요구사항(Optional)입니다. 표에는 선택 여부와 별개로 실제 구현 상태를 표시했습니다.

| PRD 요구사항 | 상태 | 근거·범위 |
| --- | --- | --- |
| Home, Analyzer, Logic Library와 상시 이동 메뉴 | Fully implemented | `src/App.tsx`, Playwright 이동 검사 |
| 전제 추가·수정·삭제, 결론 입력, 구문 오류 | Fully implemented | 분석기 입력 폼과 오류 메시지, 브라우저 검사 |
| NOT/AND/OR/→/↔/괄호 AST 파서, 최대 10개 변수 | Fully implemented | `src/logic.ts`, 최종 기록된 115개 자동 테스트 중 파서·한도 검증 |
| 모든 진리값 할당, SAT, 항진식·모순식·우연식 및 만족 행 필터 | Fully implemented | 진리표와 분류, SAT/진리표 일치 테스트 |
| 타당성, 전제 일관성, 반례, 공허한 타당성 경고 | Fully implemented | `src/logic.ts`, 분석기 결과, 반례·불일치 테스트 |
| 반례가 왜 추론을 깨는지 설명 | Fully implemented | 분석기와 `src/proseFeedback.ts`; 지원하는 자연어 형식에서 산문 설명 |
| 제한된 수정 후보, 일관성·타당성 재검증, 적용·재분석 | Fully implemented | 리터럴·단순 함의 탐색, 후보별 모델 수, 브라우저 적용 검사 |
| 논리 라이브러리의 연결사·진리표·타당성·일관성·추론 예시 | Fully implemented | 개념 카드와 7개 예제, 예제 불러오기 |
| 형식적 타당성과 사실적 진실 구분 | Fully implemented | 입력·결과·수정·자연어 경고 및 README |
| React, TypeScript, Vite, 정적 클라이언트 실행 | Fully implemented | `package.json`, 프로덕션 빌드 |
| 계정·DB·외부 API·훈련 데이터 없이 핵심 분석 | Fully implemented | 로컬 파서·평가·후보 탐색; 외부 AI API 없음 |
| 반응형 2열/1열, 색상 외 상태 텍스트, 포커스, 진리표 가로 스크롤 | Fully implemented | `src/styles.css`, 390/768/1024px Playwright 검사 |
| 공개 접근 가능한 Vercel 배포 | Not implemented | `vercel.json`과 빌드는 준비됨. 공개 배포 URL과 실제 배포 검증 없음 |
| GitHub 저장소에 소스 유지 | Partially implemented | 로컬 Git 저장소가 `main`에 초기화됨. GitHub 원격 저장소·푸시는 아직 없음 |
| PRD의 배포 후 공개 사이트 확인 | Not implemented | 공개 배포가 없어 수행 불가 |
| 형식적 오류 패턴 및 중복 전제 검사 (Should-have) | Fully implemented | 여섯 지원 규칙 구조 인식, 개별 전제 제거 검사 |
| 수식 동치 비교 (Should-have) | Fully implemented | Logic Library 비교 도구와 브라우저 검사 |
| 전제→결론 구조 시각화 (Should-have) | Partially implemented | 입력·결과 패널과 예제 흐름은 있으나 별도의 그래프 없음 |
| 자연어 보조 (Nice-to-have) | Partially implemented | 한국어·영어의 제한된 규칙 기반 제안, 사용자 확인, 미검증 표시. 자유로운 자연어 전체나 의미적 사실 판단은 지원하지 않음 |
| README 및 실제 AI 요청·수정 기록 | Fully implemented | `README.md`, `AI_WORK_LOG.md` |

최종 기록된 로컬 검증에서는 `npm test`가 115개 테스트를 통과했고, `npm run test:browser` 및 `npm run build`도 통과했습니다. 브라우저 검사는 로컬 개발 서버가 실행된 상태에서 동작합니다. 로컬 Git 초기화와 첫 커밋은 GitHub 게시나 Vercel 배포를 의미하지 않습니다. 두 외부 단계는 아직 수행되지 않았습니다.
