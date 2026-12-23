#!/bin/sh
# 서비스별 통계 보기: npm run stats  (wrangler 로그인 필요)
q() { echo "\n== $1"; npx wrangler d1 execute oldkk-stats --remote --json --command "$2" 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.table(JSON.parse(s)[0].results)}catch{console.log(s)}})'; }
export WRANGLER_HIDE_BANNER=true
q "서비스별 방문 · 시작 · 완료 · 공유" "SELECT host,
  SUM(event='view') 방문, SUM(event='start') 시작, SUM(event='finish') 완료,
  ROUND(100.0*SUM(event='finish')/MAX(SUM(event='start'),1),1) 완료율, SUM(event='share') 공유, SUM(event='save') 저장
  FROM events GROUP BY host"
q "날짜별 (최근 14일, 한국 시간)" "SELECT date(ts/1000,'unixepoch','+9 hours') 날짜, host,
  SUM(event='view') 방문, SUM(event='finish') 완료 FROM events
  WHERE ts > (strftime('%s','now')-14*86400)*1000 GROUP BY 1,2 ORDER BY 1 DESC, 2"
q "결과 타입 분포" "SELECT host, json_extract(data,'$.type') 타입, COUNT(*) 수, ROUND(AVG(json_extract(data,'$.correct')),1) 평균정답
  FROM events WHERE event='finish' GROUP BY 1,2 ORDER BY 1, 4"
q "문제 타입별 정답률" "SELECT json_extract(data,'$.kind') 타입, COUNT(*) 푼수,
  ROUND(100.0*SUM(json_extract(data,'$.ok'))/COUNT(*),1) 정답률, SUM(json_extract(data,'$.late')) 시간초과
  FROM events WHERE event='answer' GROUP BY 1 ORDER BY 3"
q "단어별 정답률 (어려운 순)" "SELECT json_extract(data,'$.word') 단어, COUNT(*) 푼수,
  ROUND(100.0*SUM(json_extract(data,'$.ok'))/COUNT(*),1) 정답률
  FROM events WHERE event='answer' GROUP BY 1 ORDER BY 3, 2 DESC"
q "유입 경로" "SELECT host, json_extract(data,'$.ref') 유입, SUM(json_extract(data,'$.vs')) 친구링크, COUNT(*) 방문
  FROM events WHERE event='view' GROUP BY 1,2 ORDER BY 4 DESC LIMIT 20"
