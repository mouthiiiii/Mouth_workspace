// 功能開關：還沒準備好上線的頁面先在線上版隱藏，本機開發（npm run dev）照常顯示。
// 要正式上線時，把對應的值改成 true。
const isDev = process.env.NODE_ENV === "development";

export const SHOW_EXPERIENCE = isDev; // 經歷頁：內容還在補
