# 유진 님 전용 비서실 🏢

음악·공고, 블로그·클립, 쿠팡·체험단, 청약·지원금·일정 — 네 팀의 현황을 한눈에 보는 작은 대시보드예요.
홍이가 매일 아침 정리한 내용을 이 페이지에 반영합니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 본문 (히어로 · 4개 팀 현황판 · 할 일/메모 · 요청 복사) |
| `styles.css` | 크림·우드·파스텔 핑크 톤 스타일 (모바일/데스크톱 대응) |
| `app.js` | 팀 카드 펼치기, 할 일·메모 저장(localStorage), 요청 문구 복사 |
| `assets/office.png` · `office.webp` | 비서실 히어로 이미지 |
| `manifest.webmanifest` | 홈 화면에 추가할 때 쓰는 설정 |

## 특징

- **정적 페이지**: 서버도 계정도 필요 없고, GitHub Pages로 바로 열립니다.
- **할 일 · 메모**: 이 브라우저(localStorage)에만 저장되고 어디로도 전송되지 않습니다.
- **요청 복사**: 자주 쓰는 요청을 눌러 복사한 뒤 메신저에 붙여넣으면 됩니다.
- **개인정보 없음**: 공개 페이지이므로 이름(유진), 팀 이름, 일반화된 업무 현황만 담았습니다. 연락처·주소·계정·예약 정보는 넣지 않았습니다.

## 현황 고치기

`index.html`의 각 `.team` 카드 안 `team__line`(한 줄 요약)과 `tasks` 목록(세부 항목)만 수정하면 됩니다.

## 배포 메모

- 공개 주소: <https://ionymusic-cmyk.github.io/Yujin-secretary-office/>
- GitHub Pages 소스: **`gh-pages` 브랜치 / 루트**. `main`에 올린 내용을 사이트에 반영하려면 `git push origin main:gh-pages`(필요하면 `--force`)까지 해 주세요.
- API로 Pages 설정을 바꾸는 권한은 없어서(Pages API 403) `gh-pages` 브랜치 방식으로 운영합니다.
- `styles.css` · `app.js`를 고치면 `index.html`의 `?v=` 숫자를 올려 캐시를 갱신하세요.
