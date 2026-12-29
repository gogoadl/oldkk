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

// 지금까지 판독받은 사람 수. 못 불러오면 0
export async function tested(): Promise<number> {
  if (!on) return 0;
  try {
    const r = await fetch(ENDPOINT.replace("/api/e", "/api/count"));
    return r.ok ? Number(((await r.json()) as { tested: number }).tested) || 0 : 0;
  } catch {
    return 0;
  }
}

// 유입 경로: 어느 사이트/앱에서 왔는지. 전체 user agent는 보내지 않고 앱 이름만 뽑는다
const APPS: [RegExp, string][] = [
  [/KAKAOTALK/i, "카카오톡"], [/Instagram/i, "인스타그램"], [/Barcelona|Threads/i, "스레드"],
  [/FBAN|FBAV/i, "페이스북"], [/NAVER\(inapp/i, "네이버앱"], [/DaumApps/i, "다음앱"],
  [/everytimeApp/i, "에브리타임"], [/Line\//, "라인"], [/musical_ly|TikTok/i, "틱톡"], [/Twitter/i, "X"],
];

export function source() {
  const u = new URLSearchParams(location.search);
  const ua = navigator.userAgent;
  const ref = document.referrer ? new URL(document.referrer).hostname : "";
  return {
    ref,
    app: APPS.find(([re]) => re.test(ua))?.[1] ?? "",
    utm: u.get("utm_source") ?? "",
    medium: u.get("utm_medium") ?? "",
    campaign: u.get("utm_campaign") ?? "",
    device: /Mobi|Android|iPhone|iPad/i.test(ua) ? "모바일" : "PC",
  };
}
