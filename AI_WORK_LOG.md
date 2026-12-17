# AI 작업 기록

## 실제 사용자 요청

1. “지금 이 폴더에 있는 prd를 확인하고서 이대로 웹사이트를 만들어줘”
2. 중단 후 “실수로 눌렀음 이어서 해줘”

## 작업

- 로컬 `Argument_Lab_PRD (1).pdf`를 읽고 요구사항을 확인했습니다.
- React, TypeScript, Vite 프로젝트와 명제논리 파서를 새로 작성했습니다.
- 홈, 분석기, 논리 라이브러리를 구현하고 크림색·네이비·청록색 기반 반응형 스타일을 적용했습니다.
- 외부 서비스 없이 전수 할당을 평가하는 엔진과 제한된 수정 후보 탐색을 구현했습니다.
- Vitest 35개 테스트 및 Playwright 사용자 흐름 검증을 작성·실행했습니다.

## 실제 발견한 문제와 수정

1. **수정 후보의 표현 선택**: 첫 테스트에서 후건 긍정의 수정 후보 `Q → P` 대신 더 복잡한 동치 표현이 먼저 중복 제거에 남았습니다. 중복 제거 전에 구문 길이순으로 정렬하여 간단한 표현을 우선 선택하도록 수정했습니다.
2. **홈 예제 버튼 클릭**: 브라우저 검증에서 떠 있는 반례 카드가 예제 버튼의 클릭을 가로챘습니다. 장식 카드의 포인터 이벤트를 끄고 모바일 배치를 내려 버튼을 가리지 않도록 조정했습니다.
3. **의존성 점검**: 최초 테스트 도구 버전의 하위 의존성에 audit 경고가 있었습니다. Vitest를 갱신했고 설치 후 audit에서 취약점 0건을 확인했습니다.
4. **외부 글꼴 요청**: 글꼴을 Fontsource 패키지로 프로젝트에 포함해 Google Fonts 런타임 요청을 제거했습니다.
5. **본문 바로가기**: 해시 내비게이션과 충돌하지 않도록 본문으로 키보드 포커스를 직접 이동하도록 구현했습니다.
6. **가독성**: 실제 화면을 확인한 뒤 설명 텍스트 대비와 분석 결과 글자 크기를 보완했습니다.

## 완료 범위

로컬 구현과 검증, 정적 빌드, Vercel 설정과 README를 작성했습니다. GitHub 원격 업로드·Vercel 공개 배포는 수행하지 않았습니다. 이후 아래 추가 요청에 따라 규칙 기반 자연어 변환을 구현했습니다. 외부 LLM 보조 및 논증 그래프는 포함하지 않았습니다.

## 추가 요청: 일반 문장 입력

사용자 요청: “일반 문장을 논리식으로 바꾸는 기능도 넣어줘”

- 분석기 위쪽에 한국어·영어 일반 문장 입력란을 추가했습니다.
- 변수 정의와 전제·결론 변환안을 원문과 함께 보여 주고 사용자가 수정하도록 했습니다.
- 규칙 기반 로컬 제안이며 미검증이라는 점을 표시하고, 사용자 확인 체크 후에만 분석기에 적용합니다.
- 원문 변경은 재변환을 요구하고, 변환안 수정은 재확인을 요구합니다.
- 양화사 등 지원하지 않는 표현은 오류로 안내하고, 활용형·시제·표현 차이에 대한 확인 메시지를 제공합니다.
- 변환 테스트 26개를 추가해 전체 61개 테스트를 통과했습니다. Playwright에서 확인 전 입력 보존, 한국어·영어 변환, 편집·확인·적용, 오류 안내 및 반응형 화면을 검증했습니다.

## 최종 품질 개선 요청

사용자 요청: “Perform a final quality improvement and validation pass on the existing Argument Lab application.”

- 원본 PDF 요구사항을 다시 읽고 `PRD_COMPLIANCE.md`에 항목별 상태를 정리했습니다.
- 여섯 지원 추론 규칙을 정확한 수식 구조와 실제 타당성·일관성이 맞을 때만 인식하고, 설명을 결과에 표시했습니다. 지원하지 않는 구조에는 특정 오류 이름을 붙이지 않습니다.
- 자연어 반박 글의 반복 전제 나열과 어색한 조사·중첩 인용을 줄였고, 핵심 반례와 필요한 가정을 설명하도록 수정했습니다.
- 수정 후보마다 반례가 없어지는 이유, 수정된 전제의 일관성, 추가 전제의 독립적인 정당화 필요성을 표시했습니다.
- 추가 회귀 테스트에서 반례·진리표·SAT 일치와 수정 후보의 비순환성 등을 확인했습니다. 전체 자동 테스트 99개 통과, Playwright 기능·반응형·브라우저 콘솔 오류 검사 통과, 프로덕션 빌드 성공, 프로덕션 의존성 audit 0건을 확인했습니다.
- 현재 폴더는 Git 저장소가 아니며 공개 Vercel 배포는 하지 않았습니다. 이 두 항목은 원본 PRD의 미완료 요구사항으로 기록했습니다.

## Final local verification and Git preparation

The statement above records the repository state at the time of that earlier review. Subsequent work initialized a local Git repository on `main`; no remote, push, or deployment was created.

- The final recorded local run passed **115 Vitest tests**. Browser checks also passed, including navigation, mobile layouts, natural-language confirmation, the exact Korean Modus Tollens case, sequential inference-pattern switching without a refresh, and applying a repair that leaves the argument valid and consistent.
- The production build completed successfully with `npm run build`.
- The current specification is `PRD.md` (renamed from `PRD (7).md`). The original v1.0 PDF is retained locally as development history and excluded from Git. The source ZIP and unfinished submission PDF are also excluded.
- `PRD_COMPLIANCE.md` documents that GitHub publication and Vercel deployment remain outstanding. Preparing a local commit does not complete either external step.
