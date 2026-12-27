// Demo hesabının kayıtları. Tarihler bugüne göre hesaplanır, tutarlar sabittir.
import { INIT_CATS } from "../constants/seedData"

export const DEMO_USER = {
  id: "demo-user",
  email: "demo@example.com",
  user_metadata: { display_name: "Deniz Örnek" },
  created_at: "2026-01-05T09:00:00.000Z",
}

const CATEGORIES = [
  // Kira tek kalem; bütçesi tam kira kadar olunca her ay "aşıldı" uyarısı veriyor.
  ...INIT_CATS.map((category) => (category.id === "c3" ? { ...category, budget: 25000 } : category)),
  { id: "health", name: "Sağlık", color: "#ff9db0", isIncome: false, budget: 800, icon: "💊" },
]
const HISTORY_MONTHS = 6
const pad = (value) => String(value).padStart(2, "0")
const iso = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const dayInMonth = (today, monthOffset, day) => {
  const lastDay = new Date(today.getFullYear(), today.getMonth() + monthOffset + 1, 0).getDate()
  return new Date(today.getFullYear(), today.getMonth() + monthOffset, Math.min(day, lastDay))
}

const daysFrom = (today, days) => iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days))

// Kendiliğinden yazılan aylık kayıtlar: [ad, kategori, tutar, gün, ödeme]
const RULES = [
  ["Maaş", "c1", 58000, 1, "Banka"],
  ["Kira", "c3", 18500, 2, "Banka"],
  ["İnternet", "c6", 690, 8, "Banka"],
  ["Netflix", "c7", 229, 10, "Kart"],
  ["Telefon", "c6", 620, 12, "Kart"],
  ["Spotify", "c7", 99, 12, "Kart"],
  ["Spor salonu", "c7", 1250, 15, "Kart"],
]

// Elle girilmiş gibi duran harcamalar: [gün, açıklama, kategori, ödeme, kart, etiket, son aydan geriye tutarlar]
const SPENDING = [
  [3, "Migros", "c4", "Kart", "card-1", "market", [2340, 2180, 1960, 2410, 2050, 1890]],
  [4, "İstanbulkart yükleme", "c5", "Dijital", null, "ulaşım", [600, 600, 500, 600, 500, 500]],
  [5, "Kahve ve tatlı", "c8", "Kart", "card-2", "sosyal", [285, 310, 240, 265, 220, 295]],
  [6, "Elektrik faturası", "c6", "Banka", null, "fatura", [1120, 980, 870, 820, 910, 1040]],
  [7, "Pazar alışverişi", "c4", "Nakit", null, "market", [780, 720, 690, 810, 640, 700]],
  [9, "Akaryakıt", "c5", "Kart", "card-1", "ulaşım", [1450, 1380, 1290, 0, 1240, 1190]],
  [11, "A101", "c4", "Kart", "card-2", "market", [640, 590, 710, 560, 610, 580]],
  [13, "Arkadaşlarla yemek", "c8", "Kart", "card-1", "sosyal", [1480, 1120, 960, 1340, 880, 1050]],
  [16, "CarrefourSA", "c4", "Kart", "card-1", "market", [1860, 1740, 1920, 1650, 1580, 1710]],
  [17, "Doğalgaz faturası", "c6", "Banka", null, "fatura", [1380, 1040, 520, 240, 190, 180]],
  [18, "Sinema", "c8", "Dijital", null, "sosyal", [460, 0, 420, 0, 440, 0]],
  [19, "Eczane", "health", "Kart", "card-2", "sağlık", [345, 0, 280, 190, 0, 410]],
  [21, "Haftalık market", "c4", "Kart", "card-1", "market", [1290, 1410, 1180, 1320, 1240, 1150]],
  [22, "Taksi", "c5", "Kart", "card-2", "ulaşım", [320, 280, 0, 410, 260, 0]],
  [24, "Kitap ve kırtasiye", "c8", "Dijital", null, "kültür", [540, 0, 690, 380, 0, 460]],
  [26, "Doğum günü yemeği", "c8", "Kart", "card-1", "sosyal", [980, 640, 0, 760, 590, 0]],
]

const CARDS = [
  { id: "card-1", name: "Market kartı", bank_name: "Örnek Banka", card_type: "Mastercard", credit_limit: 60000, statement_day: 20, due_day: 5, color: "#4edea3" },
  { id: "card-2", name: "Yedek kart", bank_name: "Deneme Bank", card_type: "Troy", credit_limit: 25000, statement_day: 12, due_day: 27, color: "#4cd7f6" },
]

// Son ödeme günü geçmiş ekstreler ödenmiş sayılır; kartta yalnızca sonrası görünür.
function lastClosedStatement(card, today) {
  for (let offset = 1; ; offset -= 1) {
    const statement = dayInMonth(today, offset, card.statement_day)
    const due = dayInMonth(today, card.due_day > card.statement_day ? offset : offset + 1, card.due_day)
    if (iso(due) <= daysFrom(today, 1)) return iso(statement)
  }
}

function buildTransactions(today) {
  const todayIso = iso(today)
  const closed = Object.fromEntries(CARDS.map((card) => [card.id, lastClosedStatement(card, today)]))
  const rows = []
  const add = (date, values) => {
    if (date > todayIso) return
    rows.push({ id: `tx-${rows.length + 1}`, transaction_date: date, created_at: `${date}T09:00:00.000Z`, original_currency: "TRY", ...values })
  }

  for (let back = HISTORY_MONTHS - 1; back >= 0; back -= 1) {
    RULES.forEach(([name, category, amount, day, method], index) => {
      add(iso(dayInMonth(today, -back, day)), {
        category_id: category, type: category === "c1" ? "income" : "expense", amount, description: name,
        payment_method: method, tags: ["tekrarlı"], source: "recurring", recurring_rule_id: `rule-${index + 1}`,
      })
    })
    SPENDING.forEach(([day, description, category, method, card, tag, amounts]) => {
      const date = iso(dayInMonth(today, -back, day))
      if (!amounts[back]) return
      add(date, {
        category_id: category, type: "expense", amount: amounts[back], description,
        payment_method: method, tags: [tag], source: "manual", credit_card_id: card && date > closed[card] ? card : null,
      })
    })
    if (back % 2 === 1) {
      add(iso(dayInMonth(today, -back, 18)), {
        category_id: "c2", type: "income", amount: 6500, description: "Ek proje ödemesi",
        payment_method: "Banka", tags: ["ek gelir"], source: "manual",
      })
    }
  }
  return rows
}

const RECEIPTS = [
  { description: "Migros", items: [["Süt 1 L", 4, 42], ["Zeytinyağı 1 L", 1, 465], ["Beyaz peynir 600 g", 2, 215], ["Tavuk but", 3, 189], ["Deterjan", 1, 398], ["Meyve ve sebze", 1, 312]] },
  { description: "Eczane", items: [["Vitamin D", 1, 210], ["Burun spreyi", 1, 135]] },
]

const escapeXml = (value) => String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char])

function receiptPicture(receipt, items) {
  const money = (value) => `${value.toLocaleString("tr-TR")} TL`
  const line = (y, left, right, extra = "") =>
    `<text x="28" y="${y}" ${extra}>${escapeXml(left)}</text><text x="332" y="${y}" text-anchor="end" ${extra}>${escapeXml(right)}</text>`
  const rows = items.map((item, i) => line(132 + i * 30, item.quantity > 1 ? `${item.name} x${item.quantity}` : item.name, money(item.total_price))).join("")
  const end = 132 + items.length * 30
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="${end + 74}" font-family="monospace" font-size="15" fill="#0b2219"><rect width="100%" height="100%" fill="#fff"/><text x="180" y="48" text-anchor="middle" font-size="24" font-weight="700">${escapeXml(receipt.merchant)}</text><text x="180" y="78" text-anchor="middle">${receipt.receipt_date} · ÖRNEK FİŞ</text><path d="M28 98H332M28 ${end}H332" stroke="#0b2219" stroke-dasharray="6 5"/>${rows}${line(end + 36, "TOPLAM", money(receipt.amount), 'font-size="20" font-weight="700"')}</svg>`
}

function buildReceipts(transactions) {
  const receipts = []
  const receiptItems = []
  const files = new Map()

  RECEIPTS.forEach(({ description, items }, index) => {
    const transaction = transactions.findLast((row) => row.description === description)
    if (!transaction) return
    const id = `receipt-${index + 1}`
    const rows = items.map(([name, quantity, unitPrice], i) => ({
      id: `${id}-item-${i + 1}`, receipt_id: id, name, quantity, unit_price: unitPrice, total_price: quantity * unitPrice, created_at: transaction.created_at,
    }))
    const amount = rows.reduce((total, row) => total + row.total_price, 0)
    transaction.amount = amount
    const receipt = {
      id, transaction_id: transaction.id, file_path: `${DEMO_USER.id}/${id}.svg`, file_name: `${description.toLocaleLowerCase("tr-TR")}-fisi.svg`,
      file_type: "image/svg+xml", merchant: description, amount, receipt_date: transaction.transaction_date,
      payment_method: "Kart", notes: "Örnek fiş", scan_confidence: 0.94, created_at: transaction.created_at,
    }
    const file = new Blob([receiptPicture(receipt, rows)], { type: receipt.file_type })
    receipt.file_size = file.size
    files.set(`receipts/${receipt.file_path}`, file)
    receipts.push(receipt)
    receiptItems.push(...rows)
  })

  return { receipts, receiptItems, files }
}

export function buildDemoData(today = new Date()) {
  const createdAt = `${daysFrom(today, -200)}T09:00:00.000Z`
  const transactions = buildTransactions(today)
  const { receipts, receiptItems, files } = buildReceipts(transactions)

  const nextDate = (day) => {
    const thisMonth = iso(dayInMonth(today, 0, day))
    return thisMonth > iso(today) ? thisMonth : iso(dayInMonth(today, 1, day))
  }

  const tables = {
    profiles: [{
      id: "demo-profile", display_name: "Deniz Örnek", currency: "TRY", seeded_at: null, monthly_income_target: 60000,
      locale: "tr-TR", timezone: "Europe/Istanbul", two_factor_enabled: false, notification_email: true, notification_push: true,
      notification_sms: false, phone_number: null, avatar_url: null, role: "user", is_banned: false,
    }],
    user_subscriptions: [{
      id: "demo-plan", plan_id: "premium", status: "active", billing_interval: "monthly", provider: "manual",
      current_period_start: daysFrom(today, -12), current_period_end: daysFrom(today, 18), cancel_at_period_end: false,
    }],
    categories: CATEGORIES.map((category) => ({
      id: category.id, name: category.name, color: category.color, is_income: category.isIncome,
      monthly_budget: category.budget, icon: category.icon, is_archived: false,
    })),
    transactions,
    recurring_rules: RULES.map(([name, category, amount, day, method], index) => ({
      id: `rule-${index + 1}`, name, type: category === "c1" ? "income" : "expense", amount, category_id: category, frequency: "monthly",
      day_of_month: day, next_date: nextDate(day), description: name, payment_method: method, is_active: true,
    })),
    goals: [
      { id: "goal-1", name: "Acil durum fonu", target_amount: 120000, current_amount: 46000, target_date: iso(dayInMonth(today, 9, 1)), color: "#4edea3", is_archived: false },
      { id: "goal-2", name: "Yaz tatili", target_amount: 65000, current_amount: 24500, target_date: iso(dayInMonth(today, 6, 15)), color: "#4cd7f6", is_archived: false },
      { id: "goal-3", name: "Yeni kulaklık", target_amount: 7500, current_amount: 6900, target_date: iso(dayInMonth(today, 1, 10)), color: "#f59e0b", is_archived: false },
    ],
    goal_contributions: [
      { id: "gc-1", goal_id: "goal-1", amount: 10000, contribution_date: daysFrom(today, -64), note: "Maaştan ayrılan tutar" },
      { id: "gc-2", goal_id: "goal-1", amount: 12000, contribution_date: daysFrom(today, -33), note: "Aylık düzenli katkı" },
      { id: "gc-3", goal_id: "goal-2", amount: 6500, contribution_date: daysFrom(today, -26), note: "Ek gelirden ayrıldı" },
      { id: "gc-4", goal_id: "goal-3", amount: 1500, contribution_date: daysFrom(today, -6), note: "Kahve parası" },
    ],
    debts: [
      { id: "debt-1", person_name: "Ece", amount: 4500, direction: "i_owe", description: "Tatil evi payı", due_date: daysFrom(today, 12), is_settled: false },
      { id: "debt-2", person_name: "Kaan", amount: 1800, direction: "owed_to_me", description: "Konser bileti", due_date: daysFrom(today, 5), is_settled: false },
      { id: "debt-3", person_name: "Selin", amount: 950, direction: "owed_to_me", description: "Akşam yemeği", due_date: daysFrom(today, -20), is_settled: true },
    ],
    debt_payments: [
      { id: "dp-1", debt_id: "debt-1", amount: 1500, payment_date: daysFrom(today, -9), note: "İlk ödeme" },
    ],
    assets: [
      { id: "asset-1", name: "Altın birikimi", asset_type: "gold", gold_unit: "gram", quantity: 12, unit_cost: 5200, note: "Her ay 1 gram", is_archived: false },
      { id: "asset-2", name: "Dolar hesabı", asset_type: "currency", currency_code: "USD", quantity: 450, unit_cost: 46, is_archived: false },
      { id: "asset-3", name: "Vadesiz hesap", asset_type: "bank", quantity: 21500, is_archived: false },
    ],
    asset_transactions: [],
    asset_price_snapshots: [],
    credit_cards: CARDS.map((card) => ({
      ...card, min_payment_rate: 20, is_archived: false,
      current_debt: transactions.filter((row) => row.credit_card_id === card.id).reduce((total, row) => total + row.amount, 0),
    })),
    credit_card_statements: [],
    credit_card_payments: [],
    receipts,
    receipt_items: receiptItems,
    notifications: [
      { id: "note-1", type: "broadcast", title: "Demoya hoş geldiniz", message: "Kayıt ekleyip silebilirsiniz. Sayfa yenilenince örnek veriler geri gelir.", is_read: false },
    ],
    ai_insights: [],
    ai_messages: [],
    ai_conversations: [],
  }

  for (const rows of Object.values(tables)) {
    rows.forEach((row, index) => {
      row.user_id = DEMO_USER.id
      row.created_at ||= new Date(Date.parse(createdAt) + index * 1000).toISOString()
    })
  }
  return { tables, files }
}
