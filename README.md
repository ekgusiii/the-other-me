# THE OTHER ME
감정과 나 자신을 분리하는 인터랙티브 3D 경험. Three.js, 빌드 없이 정적 파일로 동작.

- `index.html` **하나의 공간** — 챕터 없이, 시간과 움직임에 따라 그림자와의 관계가 변한다 (이게 본편)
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
