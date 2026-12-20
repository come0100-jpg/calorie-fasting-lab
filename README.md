# Daily Calorie, Fasting & Hydration Lab — 칼로리 · 간헐적 단식 · 물 섭취 계산기 (유틸리티 11호)

Mifflin-St Jeor 공식 기반 BMR·TDEE·목표 칼로리·탄단지 계산, 16:8·14:10·18:6·20:4·5:2 간헐적 단식 시간표, 체중·운동·기후를 반영한 물 섭취량과 시간대별 루틴을 제공하는 무료 정적 웹앱(PWA)입니다. 모든 계산은 브라우저 안에서만 이루어지며 입력한 값은 어디에도 전송되지 않습니다.

- 라이브: https://come0100-jpg.github.io/calorie-fasting-lab/
- 저장소: https://github.com/come0100-jpg/calorie-fasting-lab (공개, `main` 브랜치 `/(root)` GitHub Pages)

## 탭 구성

| # | 탭 | 해시 | 내용 |
|---|---|---|---|
| 01 | 칼로리·탄단지 | `#calories` | 성별·나이·키(cm)·몸무게(kg)·활동량 5단계(×1.2~×1.9)·목표(감량 −500 / 완만한 감량 −300 / 유지 0 / 증량 +300 kcal)·탄단지 프리셋(균형 40/30/30·고단백 35/35/30·저탄수 25/40/35·직접 입력). Mifflin-St Jeor BMR, TDEE, 목표 칼로리, 탄수화물·단백질·지방 g수와 kcal, 주당 예상 체중 변화(kg/주, 7,700 kcal/kg). 예시 버튼 2종(`30세 남성 · 175cm · 72kg`, `35세 여성 · 162cm · 58kg`) |
| 02 | 간헐적 단식 | `#fasting` | 16:8·14:10·18:6·20:4·5:2. 첫 식사 시작 시각 / 마지막 식사 종료 시각 기준으로 식사·단식 윈도우와 대사 전환 참고 타임라인(0·4·8·12·16·18시간) 생성. 5:2는 비연속 저열량일 2일과 500/600 kcal 한도, 저열량일 시간표. 주간 플랜 텍스트 복사 |
| 03 | 물 섭취량 | `#hydration` | 몸무게(×30ml/kg) + 운동(분×10ml) + 더위·건조(기본량의 15%) + 커피·차(잔×100ml) = 총 수분(ml·L·250ml 컵). 기상~취침 시간대별 물 마시기 루틴 표(7개 시간대 + 운동 보충 행) |
| 04 | 하루 목표 리포트 | `#summary` | 1~3탭 결과를 한 장의 일일 루틴 카드로 요약. 클립보드 복사·인쇄, 하루 루틴 체크리스트 |

해시 딥링크 `#calories`, `#fasting`, `#hydration`, `#summary`, `?lang=ko` / `?lang=en`(URL 파라미터가 `localStorage` 저장값보다 우선), `?tab=fasting`을 지원합니다. 최근 입력값은 `localStorage`(`cfl-data`)에 저장됩니다.

## 계산 기준

- **BMR (Mifflin-St Jeor, 1990)**: 남성 `10×체중 + 6.25×키 − 5×나이 + 5`, 여성 `10×체중 + 6.25×키 − 5×나이 − 161`
- **TDEE**: `BMR × 활동계수` (1.2 / 1.375 / 1.55 / 1.725 / 1.9)
- **목표 칼로리**: `TDEE + 목표 조정(−500 / −300 / 0 / +300)` — 여성 1,200 미만·남성 1,500 미만 또는 BMR 미만이면 경고 표시
- **탄단지**: 목표 칼로리 × 비율(%), 탄수·단백질 4 kcal/g, 지방 9 kcal/g. 직접 입력 비율 합계가 100%가 아니면 자동 정규화
- **주당 체중 변화**: `목표 조정 × 7 ÷ 7,700` kg
- **단식**: 14:10 / 16:8 / 18:6 / 20:4의 식사·단식 시간과 앵커 시각으로 윈도우 계산. 타임라인은 마지막 식사 이후 0·4·8·12·16·18시간(해당 단식 시간 이내)의 일반적 참고 범위. 5:2는 저열량일 2일(기본 월·목)과 500/600 kcal, 40/40/20 배분 예시
- **수분**: `체중×30ml` + `운동 분×10ml` + `더위·건조 시 기본량×15%` + `커피·차 잔×100ml`, 10ml 단위 반올림. 루틴은 기상~취침(기본 07:00~23:00) 7개 시간대에 체중 기준량+더위+카페인을 15/12/15/14/14/15/15%로 배분하고 운동 보충을 별도 행으로 표시
- 모든 결과는 일반 건강·생활 참고용 추정치이며 의학적 진단·처방이 아닙니다(EN/KR 고지).

## 주요 기능

- 한국어(기본) / English 전환, 다크 모드, 390px 모바일 반응형
- 결과 복사, 인쇄용 리포트(`#print-summary`, `@media print`), 주간 플랜 복사
- PWA: `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `sw.js`(same-origin network-first + 오프라인 캐시 fallback, 외부 요청 비캐시)
- GA4(`G-DNGVSZ3SN9`): `calories_calculate`, `fasting_calculate`, `hydration_calculate`, `tab_switch`, `example_preset_click`, `copy_summary`, `print_summary`, `affiliate_click`(파라미터 `affiliate_tracking_id: utility-calorie-fasting`), `gumroad_click`, `lang_switch`, `theme_switch`
- Search Console 메타 인증 태그, `sitemap.xml`, `robots.txt`, `privacy.html`, `terms.html`, `contact.html`
- 알리익스프레스 어필리에이트 트래킹 ID `utility-calorie-fasting` — 식단·수분·운동 보조 용품 5종, `rel="sponsored nofollow noopener"` + EN/KR 고지문
- 푸터에 기존 유틸리티 10곳 + 네이버·영문 블로그 + Gumroad 스토어·상품 링크

## 제휴 상품 (알리익스프레스, Ship to Korea + United States 경고 없음 확인)

| # | 상품 | item | 제휴 링크 |
|---|---|---|---|
| 1 | 5kg/1g 디지털 주방 저울 | 1005012790390806 | https://s.click.aliexpress.com/e/_c3liiXs1 |
| 2 | 1000ml 타임마커 냉동 물병 | 1005005169976738 | https://s.click.aliexpress.com/e/_c4qUGJnR |
| 3 | 600ml 휘핑볼 단백질 셰이커 | 1005012240175346 | https://s.click.aliexpress.com/e/_c4Lr1pu1 |
| 4 | 밀폐 식품 보관 용기 세트 (밀프렙 26피스) | 1005013690648073 | https://s.click.aliexpress.com/e/_c3GCPLsv |
| 5 | 식품 칼로리 계산 스마트 주방 저울 (앱 연동, 5kg/1g) | 1005011898430390 | https://s.click.aliexpress.com/e/_c3fXOEfj |

- 체성분 체중계 후보 5종(1005010654499020, 1005012863339711, 1005012580869961, 1005007782532163, 1005011851653153)은 Link Generator에서 미국 판매 불가 경고가 떠 제외하고, 같은 칼로리 주제에 더 맞는 식품 칼로리 계산 스마트 주방 저울로 교체했습니다.

## 파일

- `index.html` · `style.css` · `app.js` — 사이트 본체 (빌드 도구 없음)
- `privacy.html` · `terms.html` · `contact.html` — 정책·문의 페이지 (KR/EN)
- `manifest.webmanifest` · `sw.js` · `icon-192.png` · `icon-512.png` — PWA
- `robots.txt` · `sitemap.xml` · `.nojekyll`
- `deploy-preview.png` · `evidence/` — 배포 검증 스크린샷·기록

## 캐시 메모

자산을 수정하면 `index.html`의 `?v=`와 `sw.js`의 `CACHE_NAME`·`APP_SHELL` 버전을 함께 올려 배포합니다. GitHub Pages의 `max-age=600` 때문에 배포 직후 최대 10분간 이전 자산이 보일 수 있습니다(PWA는 network-first라 다음 로드에 최신 반영).
