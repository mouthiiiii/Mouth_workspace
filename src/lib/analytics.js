// 網站分析：Umami Cloud（不用 cookie，不需要同意視窗）
// 只有在正式網址（mouthiiiii.github.io）才會送資料，本機開發不會被算進去。
export const UMAMI_WEBSITE_ID = "6a532ad9-d5a7-4f84-a827-50e431c086cc";
export const UMAMI_DOMAINS = "mouthiiiii.github.io";

// 自訂事件。追蹤碼還沒載入或被擋掉時就什麼都不做。
export function track(name, data) {
  if (typeof window !== "undefined" && typeof window.umami?.track === "function") {
    window.umami.track(name, data);
  }
}
