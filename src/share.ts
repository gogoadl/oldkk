// Claude 아티팩트 런타임의 다운로드 기능. 아티팩트 밖에서는 없다
interface Downloads {
  save(file: { filename: string; data: Blob }): Promise<void>;
}

declare global {
  interface Window {
    claude?: { use?(name: "downloads"): Promise<Downloads> };
  }
}

let dl: Downloads | null = null;
window.claude?.use?.("downloads").then((d) => {
  dl = d;
}).catch(() => {});

// 아티팩트 안에서는 location이 샌드박스 주소라 아티팩트 링크를 쓴다 (build.mjs --artifact)
declare const ARTIFACT: boolean;
export const pageUrl = () => ARTIFACT ? "https://claude.ai/artifact/WkFmniafSY7KNQAZdwdsci" : location.origin + location.pathname;

// "manual"이면 사용자가 직접 저장하도록 이미지를 띄워야 한다
export async function saveImage(c: HTMLCanvasElement, name: string): Promise<"done" | "manual"> {
  const data = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
  if (!dl || !data) return "manual";
  try {
    await dl.save({ filename: name, data });
    return "done";
  } catch {
    return "manual";
  }
}

export async function shareLink(text: string, u: string): Promise<"copied" | "manual"> {
  try {
    await navigator.clipboard.writeText(text + "\n" + u);
    return "copied";
  } catch {
    return "manual";
  }
}
