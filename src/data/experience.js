// 經歷頁的內容。由新到舊排列，輪播會照這個順序顯示。
// 新增一筆：複製一個物件改內容即可。
//   year：左側顯示的年份（可以是 "2018–2019" 這種區間）
//   kind：分類標籤（工作／學歷／校隊…）
//   image：放在 public/experience/ 底下的圖片，例如 "/experience/badminton.jpg"；還沒有照片就留 null，會顯示預留圖
//   tabs：同一段經歷底下的多個面向（例如大學裡的社團、校隊），右上角會出現標籤切換
export const experiences = [
  {
    id: "job-judian",
    year: "2024.06–2026.07",
    kind: "工作",
    title: "聚典資訊",
    role: "前端工程師",
    summary: "", // 工作內容之後補
    highlights: [],
    image: null,
    imageAlt: "聚典資訊",
  },
  {
    id: "job-mingrun",
    year: "2023.03–2023.11",
    kind: "工作",
    title: "明潤電腦",
    role: "Web 前端工程師",
    summary: "", // 工作內容之後補
    highlights: [],
    image: null,
    imageAlt: "明潤電腦",
  },
  {
    id: "job-guanwei",
    year: "2022.03–2022.09",
    kind: "工作",
    title: "冠緯電腦",
    role: "前端工程師",
    summary: "", // 工作內容之後補
    highlights: [],
    image: null,
    imageAlt: "冠緯電腦",
  },
  {
    id: "ndhu",
    year: "2016–2021",
    kind: "學歷",
    title: "國立東華大學",
    imageAlt: "國立東華大學",
    // 右上角的標籤：切換時，年份、文字、圖片換成該標籤的內容（沒寫的欄位沿用上面的）
    tabs: [
      {
        label: "電機系",
        role: "電機工程學系",
        summary: "", // 想補一句（例如相關的專題或課程）就寫在這裡
        highlights: [],
        image: null,
      },
      {
        label: "電機系系羽創辦人",
        year: "2017",
        kind: "社團",
        role: "電機系系羽 創辦人",
        summary: "",
        highlights: ["找教練", "主持訓練", "安排系隊參加比賽", "系隊一路運作到我 2021 年畢業"],
        image: null,
        imageAlt: "電機系系羽",
      },
      {
        label: "乙組羽球校隊",
        year: "2018–2019",
        kind: "校隊",
        role: "乙組羽球隊 隊長（隊員 4 年）",
        summary: "擔任隊長期間負責帶隊比賽、主辦賽事與日常訓練。",
        highlights: [
          "帶隊拿下 2018 木鐸盃冠軍",
          "主辦 2018 東華盃，共 85 支隊伍參賽",
          "帶隊前往廣西桂林移地訓練，含教練共 19 人、為期 5 天",
          "主持日常訓練",
        ],
        image: null,
        imageAlt: "羽球隊合照",
      },
      {
        label: "英美系系羽教練",
        year: "2020–2021",
        kind: "教練",
        role: "英美系系羽 教練",
        summary: "",
        highlights: ["指導 40 人的系隊"],
        image: null,
        imageAlt: "英美系系羽",
      },
    ],
  },
];
