// 익명 사용 통계. 쿠키나 저장소를 쓰지 않고, 페이지를 열 때마다 새 임의 값(sid)으로 이벤트를 묶는다
declare const ARTIFACT: boolean;

const ENDPOINT = "https://oldkk.hyeonwoop-dev.workers.dev/api/e";
const sid = Math.random().toString(36).slice(2, 12);
// 아티팩트와 로컬 파일로 연 페이지는 보내지 않는다
const on = !ARTIFACT && location.protocol.startsWith("http");

export function track(event: string, data?: Record<string, unknown>) {
  if (!on) return;
  const body = JSON.stringify({ sid, event, data });
  try {
    if (!navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "text/plain" }))) {
      void fetch(ENDPOINT, { method: "POST", body, keepalive: true, mode: "cors" }).catch(() => {});
    }
  } catch {
    // 통계 실패는 무시
  }
}
