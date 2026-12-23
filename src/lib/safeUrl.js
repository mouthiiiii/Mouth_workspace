// 只允許 http(s) 網址，以及網站自己的檔案路徑（例如 /demo/cover.svg，會自動加上 basePath）
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function safeUrl(u) {
  if (typeof u === "string" && u.startsWith("/") && !u.startsWith("//")) return BASE + u;
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch {
    return "";
  }
}
