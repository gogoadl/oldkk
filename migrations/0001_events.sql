-- 익명 사용 통계. 개인 정보(IP, 쿠키, 기기 식별자)는 저장하지 않는다
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,          -- 받은 시각 (ms)
  host TEXT NOT NULL,           -- 어느 서비스: oldkk.hyeonwoop-dev.workers.dev, gogoadl.github.io 등
  sid TEXT NOT NULL,            -- 페이지를 열 때마다 새로 만드는 임의 값. 한 번 방문 안의 이벤트를 묶는 데만 쓴다
  event TEXT NOT NULL,          -- view, start, answer, finish, share, save, again
  data TEXT                     -- 이벤트별 추가 정보 (JSON)
);
CREATE INDEX events_host_event ON events (host, event);
CREATE INDEX events_ts ON events (ts);
