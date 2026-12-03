# THE OTHER ME
감정과 나 자신을 분리하는 인터랙티브 3D 경험. Three.js, 빌드 없이 정적 파일로 동작.

- `index.html` **하나의 공간** — 챕터 없이, 시간과 움직임에 따라 그림자와의 관계가 변한다 (이게 본편 — 그림자가 20초 뒤 나타남 · 도망갈수록 달라붙고 가만히 있으면 멀어짐 · 멈춤의 구역 · 유혹의 빛 · 캐릭터 A~F 상태 변화)
- `lab.html` 프로토타입 메뉴 (아래 페이지들은 실험용으로 남겨 둠)
- `observe.html` 01 그림자 관찰하기 — 앉아서 그림자의 변화를 바라본다
- `stay.html` 02 그림자가 다가오기 — 도망치거나, 가만히 기다린다
- `choice.html` 03 거리 두기 — 멈추면 그림자가 떨어지고, 움직이면 함께 간다 (SPACE 점프 · SHIFT 달리기)
- `stage01.html` STAGE 01 — 걸어 다니는 기본 버전
- `character.html` 캐릭터 A~F 테스트 (몸 · 그림자를 따로 전환)
- `figure.js` 하나의 캐릭터 + 여섯 가지 겉모습
- `engine.js` 공통 (씬 · 조명 · Figure · 오디오)

그림자는 보이지 않는 분신(ghost)이 드리운다 → 몸과 별개로 위치 · 크기 · 자세 · 방향을 제어.

`observe.html` · `stay.html`은 `?hero=C&shadow=F` 처럼 몸 · 그림자 상태를 URL로 고를 수 있다.

## 상태 대응표 (`index.html`의 `mode`)
| 기획 상태 | 코드 |
|---|---|
| S0 시작 / 그림자 없음 | `void` (약 20초) |
| S1 기본 추종 | `arrive` → `follow` (겹치는 순간 조명이 깜빡임) |
| S2 어긋남 | `follow` + 시간이 지나면 지연·크기 변화 (`sFx`, 접촉 12초 뒤부터) |
| S3 회피 / 추격 | `grip`↑ (달리기·급한 방향 전환) → 밀착, `cover` (커지고 뒤덮음) |
| S4 정지 / 수용 | `grip`↓ (3초 뒤부터 서서히) → 그림자가 천천히 떨어짐 |
| S5 독립 현상 | `own` `opposite` `ahead` `cross` `distant` |
| S6 분열 현상 | `startExtras` (다른 사건과 별도로 발생) |
| S7 거대한 그림자 | `approach` (`accept`가 9초에 걸쳐 오르며 압박 → 수용) |
| S8 공존 | `settle` → `companion` → `leave` |
| S9 열린 결말 | `ending` (alone / clinging / together / distant / apart — 플레이 기록으로 결정) |

캐릭터 A~F는 `updateHeroStyle()`이 `grip` · 모드 · 정지 시간 · 구역 등을 종합해 정한다.
