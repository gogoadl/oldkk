# 늙크크 판독기

요즘 10대가 쓰는 말 10개의 뜻을 맞히는 퀴즈. 맞힌 개수에 따라 화석, 원조 늙크크, 늙크크, 예비 늙크크, 영크크, 찐 10대 중 한 타입이 휴대폰 모양 카드로 나오고, 친구에게 같은 문제 링크를 보내 비교할 수 있다.

웹 페이지:

- https://oldkk.yogitok.com/ (대표 주소. Cloudflare Workers. 예전 주소 https://oldkk.hyeonwoop-dev.workers.dev/ 도 계속 열린다. 레포가 Cloudflare에 연결돼 있어 master에 푸시하면 자동 빌드/배포. 직접 배포는 `npm run deploy`)
- https://gogoadl.github.io/oldkk/ (GitHub Pages. master에 푸시하면 자동 배포)

원래 Claude 아티팩트로 만들어졌다: https://claude.ai/artifact/WkFmniafSY7KNQAZdwdsci. 아티팩트용은 `npm run build:artifact`로 빌드한다(공유 링크가 아티팩트 주소를 가리킴).

## 개발

```bash
npm install
npm run typecheck
npm run build   # dist/index.html 한 파일로 나온다
```

## 구조

- `index.html`: 마크업과 스타일. 빌드 때 `/*BUNDLE*/` 자리에 스크립트가 들어간다
- `src/copy.ts`: 10대 말 문제와 결과 타입 문구
- `src/quiz.ts`: 문제 뽑기(시드 고정), 정답 수로 타입 고르기, 친구 대결 링크
- `src/card.ts`, `src/pen.ts`: 결과 카드 캔버스 그리기
- `src/share.ts`: 카드 저장, 링크 복사
- `src/main.ts`: 화면 전환과 이벤트
- `public/`: 그대로 복사되는 정적 파일. `og.png`는 링크 미리보기(카카오톡 등) 이미지

## 링크 미리보기 이미지 다시 만들기

`npm run og`로 `og/og.html`을 띄운 뒤 http://127.0.0.1:8123/og/og.html 을 1200x630 창에서 캡처해 `public/og.png`로 저장한다.

## 이용 통계

두 웹 페이지(Cloudflare, GitHub Pages)에서 익명 이벤트(view, start, answer, finish, share, save, again)를 `https://oldkk.yogitok.com/api/e`로 보내고, Worker(`worker/index.ts`)가 D1 데이터베이스 `oldkk-stats`에 서비스(host)별로 저장한다. IP, 쿠키, 기기 식별자는 저장하지 않는다. 첫 화면의 "지금까지 N명 판독 완료"는 `GET /api/count`가 finish 이벤트를 방문(sid) 단위로 센 값이다. 아티팩트와 로컬 파일로 연 페이지는 보내지 않는다.

```sh
npm run stats   # 서비스별 방문·완료율, 날짜별 추이, 결과 타입 분포, 문제 타입·단어별 정답률, 버튼 클릭 순위, 유입 경로(카카오톡·인스타 등 앱, 사이트, utm_source), 유입별 완료율, 기기, 유입 경로
```

테이블을 바꿀 때는 `migrations/`에 SQL을 추가하고 `npx wrangler d1 migrations apply oldkk-stats --remote`.
