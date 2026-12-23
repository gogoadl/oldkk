# 늙크크 판독기

유행어 10개의 뜻을 맞히면 내 유행어 감각이 몇 년도에 멈췄는지 알려 주는 퀴즈. 결과는 그 시절 휴대폰 모양의 카드로 나오고, 친구에게 같은 문제 링크를 보내 비교할 수 있다.

원래 Claude 아티팩트로 만들어졌다: https://claude.ai/artifact/WkFmniafSY7KNQAZdwdsci

## 개발

```bash
npm install
npm run typecheck
npm run build   # dist/index.html 한 파일로 나온다
```

## 구조

- `index.html`: 마크업과 스타일. 빌드 때 `/*BUNDLE*/` 자리에 스크립트가 들어간다
- `src/copy.ts`: 유행어 문제와 판정 문구
- `src/quiz.ts`: 문제 뽑기(시드 고정), 몇 년도에 멈췄는지 판정, 친구 대결 링크
- `src/card.ts`, `src/pen.ts`: 결과 카드 캔버스 그리기
- `src/share.ts`: 카드 저장, 링크 복사
- `src/main.ts`: 화면 전환과 이벤트
