// Landing sayfasındaki bütün rakamlar bu örnek aydan hesaplanır:
// fiş, kategori sahnesi ve ay grafiği aynı veriyi gösterir.
export const SALARY = 58000

export const MONTHS = [
  { tr: "Mayıs", en: "May" },
  { tr: "Haziran", en: "June" },
  { tr: "Temmuz", en: "July" },
]

export const CATEGORIES = [
  { id: "home", tr: "Ev", en: "Home", color: "#cbb8ff", ink: "#0b2219" },
  { id: "market", tr: "Market", en: "Groceries", color: "#ff5c3e", ink: "#0b2219" },
  { id: "transport", tr: "Ulaşım", en: "Transport", color: "#ffd23f", ink: "#0b2219" },
  { id: "food", tr: "Yeme içme", en: "Eating out", color: "#45d69b", ink: "#0b2219" },
  { id: "subs", tr: "Abonelik", en: "Subscriptions", color: "#ffffff", ink: "#0b2219" },
]

// amounts: [Mayıs, Haziran, Temmuz]
export const ITEMS = [
  { day: 1, cat: "home", tr: "Kira", en: "Rent", amounts: [18500, 18500, 18500], rent: true },
  { day: 2, cat: "market", tr: "Market", en: "Groceries", amounts: [2340, 1980, 2410] },
  { day: 4, cat: "transport", tr: "Akaryakıt", en: "Fuel", amounts: [2100, 1850, 2600] },
  { day: 5, cat: "subs", tr: "Dizi ve müzik", en: "TV and music", amounts: [520, 520, 520] },
  { day: 7, cat: "food", tr: "Restoran", en: "Restaurant", amounts: [1480, 1720, 2150] },
  { day: 9, cat: "home", tr: "Elektrik", en: "Electricity", amounts: [1120, 980, 1340] },
  { day: 10, cat: "subs", tr: "Spor salonu", en: "Gym", amounts: [1250, 1250, 1250], marked: true },
  { day: 12, cat: "market", tr: "Market", en: "Groceries", amounts: [1860, 2050, 1740] },
  { day: 14, cat: "food", tr: "Yemek siparişi", en: "Takeaway", amounts: [960, 740, 1180] },
  { day: 15, cat: "home", tr: "İnternet", en: "Internet", amounts: [690, 690, 690] },
  { day: 17, cat: "subs", tr: "Bulut depolama", en: "Cloud storage", amounts: [490, 490, 490] },
  { day: 20, cat: "market", tr: "Market", en: "Groceries", amounts: [1290, 1460, 1120] },
  { day: 22, cat: "home", tr: "Doğalgaz", en: "Gas", amounts: [840, 410, 280] },
  { day: 24, cat: "food", tr: "Kahve, öğle", en: "Coffee, lunch", amounts: [1150, 1020, 890] },
  { day: 27, cat: "transport", tr: "Toplu taşıma", en: "Transit", amounts: [750, 750, 600] },
]

export const spentIn = (month) => ITEMS.reduce((sum, item) => sum + item.amounts[month], 0)

export const money = (value, language) =>
  `₺${Math.round(value).toLocaleString(language === "en" ? "en-US" : "tr-TR")}`

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
