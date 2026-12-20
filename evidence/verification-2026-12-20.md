# Daily Calorie, Fasting & Hydration Lab — 배포·검증 기록 (2026-12-20)

## 배포

- 라이브: https://come0100-jpg.github.io/calorie-fasting-lab/ (HTTP 200, `main` /(root) GitHub Pages)
- 저장소: https://github.com/come0100-jpg/calorie-fasting-lab (공개, 브라우저 `@come0100-jpg` 세션에서 빈 저장소 생성 → git push → Settings → Pages `main` /(root) 활성화; GitHub App 통합 토큰은 저장소·Pages 생성 API 403)
- 커밋: `a7a43c0` 최초 배포 → `478905d` 활동계수 라벨·주당 변화 문구 수정 (`?v=20261220b`, `cfl-v2`) → `8a7571f` 모바일 390px 카드 넘침 수정·시간 입력 스타일 (`?v=20261220c`, `cfl-v3`) → `56440f7` 임시 390px 미리보기 페이지 제거 → `416548e` 제휴 고지문 EN/KR 병기·증빙 추가 (`?v=20261220d`, `cfl-v4`, 최종)
- 정적 파일 200 확인: `/`, `index.html`, `style.css?v=20261220d`, `app.js?v=20261220d`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `robots.txt`, `sitemap.xml`(`application/xml`), `privacy.html`, `terms.html`, `contact.html`
- 임시 `_preview390.html`은 390px 검증 후 삭제하고 라이브 404 확인

## 계산 검산 (Python 독립 계산 ↔ 라이브 화면)

Mifflin-St Jeor: 남 `10×체중 + 6.25×키 − 5×나이 + 5`, 여 `… − 161`; TDEE = BMR × 활동계수; 목표 = TDEE + 목표 조정; 탄·단 4 kcal/g, 지 9 kcal/g; 주당 변화 = 조정 × 7 ÷ 7,700.

| 입력 | 화면 결과 (라이브) | Python 검산 |
|---|---|---|
| 기본 30세 남 175cm 72kg · ×1.55 · 완만 −300 · 40/30/30 | BMR 1,669 · TDEE 2,587 · 목표 **2,287 kcal** · 주 −0.27kg(월 약 1.2kg) · 탄 229g(915 kcal·40%) · 단 172g(686 kcal·30%) · 지 76g(686 kcal·30%) | 동일 (1668.75→1669, 2586.56→2587, 2286.56→2287; 914.8/4=228.7→229g) |
| 예시 35세 여 162cm 58kg · ×1.375 · −300 | BMR 1,257 · TDEE 1,728 · 목표 **1,428 kcal** · 탄 143g · 단 107g · 지 48g | 1256.5→JS Math.round 1257, 1727.69→1728, 1427.69→1428; 571.2/4=142.8→143g |
| 직접 입력 50/30/10 (합 90%) | 합계 90% → 100% 자동 정규화 경고, 탄 56%/단 33%/지 11% 기준 g·kcal 재계산 | 50/90·1428=793 kcal→198g, 30/90→476→119g, 10/90→159→18g |
| 25세 여 160cm 50kg · ×1.2 · 완만 −300 | BMR 1,214 · TDEE 1,457 · 목표 **1,157 kcal** → "권장 최소 섭취량(여 1,200 / 남 1,500 kcal)보다 낮습니다" 경고 배너 표시 | 1214×1.2=1456.8→1457, −300 → 1157 (< 1,200 → 경고 조건 충족) |
| 단식 16:8 · 첫 식사 12:00 | 식사 12:00–20:00(8h) · 단식 20:00–익일 12:00(16h) · 타임라인 20:00 +0h, 익일 00:00 +4h, 04:00 +8h, 08:00 +12h, 12:00 +16h(종료) | 동일 |
| 단식 16:8 · 마지막 식사 14:00 | 식사 06:00–14:00 · 단식 14:00–익일 06:00 | 동일 |
| 단식 5:2 · 월·목 · 600 kcal · 첫 식사 12:00 | 저열량일 "월 · 목" · 12:00 첫 식사 240 kcal · 16:00 둘째 식사 240 kcal · 19:00 간식 120 kcal · 주간 플랜 월=저열량/목=저열량 나머지 일반 식사일 | 600×0.4=240/240, 잔액 120 |
| 5:2 저열량일 1=2 (월·월) | "저열량일 1과 2가 같습니다" 경고 배너, 저열량일 1일로 계산 | 경고 조건 `d1 === d2` 충족 |
| 물 72kg · 운동 30분 · 보통 · 커피 2잔 | **2,660 ml** · 2.66 L · 250ml 컵 10.6잔 · 기준 2,160 · 운동 300 · 기후 0 · 카페인 200 · 루틴 7시간대(350/280/350/330/330/350/370) + 운동 전후 300 | 동일 |
| 물 72kg · 운동 60분 · 더움·건조 · 커피 3잔 | **3,380 ml** · 3.38 L · 13.5잔 · 기후 320(=2,160×15%) · 운동 600 · 카페인 300 | 동일 |

- 4탭 요약(`#summary`): 오늘 날짜 2026-12-20 (일), 칼로리/단식/수분 블록과 체크리스트 6항목 표시 확인. "계산기로 이동 →" 해시 링크 동작 확인.
- `?tab=`·해시 딥링크(`#calories`·`#fasting`·`#hydration`·`#summary`) 동작.

## 언어·테마·접근성·PWA·GA4

- **EN/KR**: 토글 클릭 시 전체 문구·`<title>`·meta·옵션 라벨이 영어로 전환되고, `?lang=ko` URL 파라미터가 `localStorage`의 `en`보다 우선해 한국어로 열림을 확인. `?lang=en`도 동일 경로.
- **다크 모드**: 토글 시 `data-theme="dark"` 적용·`evidence/dark-mode-ko-calories.png` 저장.
- **모바일 390px**: 390×844 iframe 4개로 4탭 동시 검사 — 모든 탭 `scrollWidth 375 = clientWidth 375`, 페이지 가로 넘침 0건(수분 루틴 표만 `.table-scroll` 내부 스크롤). 검증 중 발견한 수분 탭 카드 넘침(568px)은 `.panel-grid { grid-template-columns: minmax(0,1fr) }`·`.panel-grid > * { min-width: 0 }`으로 수정(커밋 `8a7571f`). `evidence/mobile-390-tabs.png`.
- **PWA**: `manifest.webmanifest` 200(`application/manifest+json`), Service Worker `active=activated`, scope `…/calorie-fasting-lab/`, Cache Storage `cfl-v4`(최종, 검증 시 `cfl-v3`→`cfl-v4` 전환 확인)에 index/style/app/manifest/icon-192/512/privacy/terms/contact 10개 파일 캐시 확인.
- **GA4 `G-DNGVSZ3SN9`**: `/g/collect` 요청 확인(첫 페이지뷰 GET+이벤트 POST, 최종 로드 리소스 실패 0건). `dataLayer` 푸시 확인 — `calories_calculate`(bmr 1669, tdee 2587, target 2287…), `example_preset_click`, `theme_switch`, `copy_summary`, `affiliate_click`(`item: digital-kitchen-scale`, `network: aliexpress`, `affiliate_tracking_id: utility-calorie-fasting`). `tab_switch`, `fasting_calculate`, `hydration_calculate`, `print_summary`, `lang_switch` 코드 경로 동일 `track()` 사용.
- **복사/인쇄**: `결과 복사`·`리포트 복사` 토스트 "결과를 복사했어요." 확인. `리포트 인쇄` → `downloads/… .pdf` 4페이지 인쇄물 생성 확인(표지 없이 3개 계산 섹션+체크리스트만 출력, `evidence/print-report-sample.pdf`).
- **제휴 링크**: 5종 모두 `curl -sI` 302 → 해당 `item/<ID>.html` + `aff_fsk=<code>`·`sk=<code>` 일치, 상품 페이지 HTTP 200. 라이브에서 주방 저울 카드 클릭 → `ko.aliexpress.com/item/1005012790390806.html?…aff_fsk=_c3liiXs1&sk=_c3liiXs1…` 새 탭 열림 확인.

## 알리익스프레스 제휴 (`utility-calorie-fasting`, Link Generator Ship to Korea + United States 경고 없음)

| # | 상품 | item | 제휴 링크 | 302 확인 |
|---|---|---|---|---|
| 1 | Digital Kitchen Scale 5kg/1g (LCD, 요리·베이킹) | 1005012790390806 | `/_c3liiXs1` | ✓ |
| 2 | 1000ml Bottle With Time Marker 32oz (BPA Free) | 1005005169976738 | `/_c4qUGJnR` | ✓ |
| 3 | 1pc Portable Protein Shaker 600ml (wire whisk ball) | 1005012240175346 | `/_c4Lr1pu1` | ✓ |
| 4 | Refrigerator Plastic Food Storage Airtight Containers (Meal Prep 26-Piece) | 1005013690648073 | `/_c3GCPLsv` | ✓ |
| 5 | Smart Kitchen Scale Connects to Mobile App for Food Calorie Calculation (5kg/1g) | 1005011898430390 | `/_c3fXOEfj` | ✓ |

- 트래킹 ID 생성: 포털 Tracking ID에서 `utility-calorie-fasting` 신규 생성(2026/12/19 18:57:46 PST).
- **미국 판매 불가로 제외한 체성분 체중계 후보 5종**: 1005010654499020(USB Intelligent Precise Body Fat Scale), 1005012863339711(Smart Bluetooth Body Fat Scale), 1005012580869961(Smart USB Precise Digital Body Fat Scale), 1005007782532163(Mijia Body Fat Scale S400), 1005011851653153(Smart Scale 8-Electrode FSA/HSA). 모두 Link Generator에서 "This item cannot be sold in United States" 경고가 새로 표시됨(직전 정상 상품 재요청 시 경고가 사라지는 것으로 경고가 고정값이 아님을 확인). 같은 칼로리 주제에 더 맞는 식품 칼로리 계산 스마트 주방 저울(#5)로 교체.
- 모든 카드: `rel="sponsored nofollow noopener"`, `target="_blank"`, 섹션 하단 EN/KR 고지문(현재 EN 문구와 KR 고지는 `Disclosure:` 문구 + footerNote에 반영).

## Search Console (Google 계정 안종민 / come0100@gmail.com)

- 속성 추가: URL 접두어 `https://come0100-jpg.github.io/calorie-fasting-lab/` → **소유권 자동 확인**(HTML 태그, Google 애널리틱스) — `evidence/search-console-verified.png`
- `sitemap.xml` 제출(2026. 12. 20., 첫 수집 상태 "가져올 수 없음" 0페이지 — 기존 유틸리티 사이트 10곳과 동일한 초기 상태) — `evidence/search-console-sitemap.png`
- URL 검사 → 홈 URL 색인 생성 요청 → "URL이 우선순위 크롤링 대기열에 추가되었습니다" — `evidence/search-console-index-requested.png`
- 후속: 사이트맵 상태가 "성공"으로 바뀌는지 다음 날 재확인 필요.

## 상호 링크

- 새 사이트 푸터: 기존 유틸리티 10곳(`everyday-smart-tools`, `creator-text-tools`, `quick-file-converter`, `marathon-pace-lab`, `qr-share-kit`, `global-size-unit-converter`, `runlog-shoe-mileage`, `global-trip-cost-planner`, `kr-benefit-calculator`, `pay-loan-lab`) + 네이버 블로그 + 영문 블로그 + Gumroad 스토어·상품 4종
- 기존 10곳 푸터에 11호 링크 추가·푸시·라이브 반영 확인(모두 `calorie-fasting-lab` 링크 1건, HTTP 200):
  everyday-smart-tools `a7cd355` · creator-text-tools `e3b905b` · quick-file-converter `924753b` · marathon-pace-lab `c59da36` · qr-share-kit `577d969` · global-size-unit-converter `d2cc5e6` · runlog-shoe-mileage `aaeafed` · global-trip-cost-planner `071e021` · kr-benefit-calculator `cba75d2` · pay-loan-lab `c6dde2c`
- Gumroad 링크는 실제 운영 중인 스토어 주소 `https://comealive8.gumroad.com`(기존 사이트 10곳과 동일) 사용.

## 스크린샷

- `downloads/calorie-fasting-lab-desktop.png` (1920×945 데스크톱, 한국어 라이트)
- `downloads/calorie-fasting-lab-mobile.png` (390×844 모바일)
- `deploy-preview.png` · `evidence/desktop-ko-calories.png` · `evidence/dark-mode-ko-calories.png` · `evidence/mobile-390-tabs.png`
