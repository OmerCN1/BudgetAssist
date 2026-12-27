import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { startDemo, stopDemo } from ".."
import { buildDemoData, DEMO_USER } from "../data"
import { hasSupabaseConfig, supabase } from "../../lib/supabase"
import * as budget from "../../services/budgetService"
import { loadAssetPortfolio, recordAssetSnapshots, saveAssetTransaction } from "../../services/assetService"
import { loadStoredNotifications, markStoredNotificationRead } from "../../services/notificationService"

const id = DEMO_USER.id
const load = () => budget.loadBudgetData(DEMO_USER)

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:demo")
  URL.revokeObjectURL = vi.fn()
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Demo sunucuya istek atmamalı") }))
  startDemo()
})

afterEach(() => {
  expect(fetch).not.toHaveBeenCalled()
  stopDemo()
  vi.unstubAllGlobals()
})

describe("demo verisi", () => {
  // Ayın başı, sonu, yıl dönümü ve artık yıl
  it.each(["2026-12-27", "2027-01-01", "2027-03-31", "2028-02-29", "2027-10-15"])("%s gününde tutarlıdır", (day) => {
    const { tables } = buildDemoData(new Date(`${day}T10:00:00`))
    const categories = new Set(tables.categories.map((row) => row.id))

    expect(tables.transactions.length).toBeGreaterThan(80)
    expect(tables.transactions.every((row) => row.transaction_date <= day && categories.has(row.category_id) && row.amount > 0)).toBe(true)
    expect(tables.transactions.some((row) => row.transaction_date.startsWith(day.slice(0, 7)))).toBe(true)
    expect(tables.recurring_rules.every((row) => row.next_date > day)).toBe(true)
    expect(tables.receipts).toHaveLength(2)
    expect(Object.values(tables).flat().every((row) => row.user_id === id && row.created_at)).toBe(true)

    for (const card of tables.credit_cards) {
      expect(card.current_debt).toBeLessThan(card.credit_limit)
    }
  })

  it("aynı tekrarlı kaydı iki kez yazmaz", async () => {
    const first = await load()
    const second = await load()
    expect(second.txs).toHaveLength(first.txs.length)
    const keys = first.txs.filter((tx) => tx.recurringRuleId).map((tx) => `${tx.recurringRuleId}:${tx.date}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe("demo modu servislerle çalışır", () => {
  it("bütün hesabı yükler", async () => {
    const data = await load()
    expect(data.profile.display_name).toBe("Deniz Örnek")
    expect(data.subscription.planId).toBe("premium")
    expect(data.cats).toHaveLength(9)
    expect(data.goals).toHaveLength(3)
    expect(data.receipts[0].items.length).toBeGreaterThan(0)
    expect(data.txs[0].date >= data.txs.at(-1).date).toBe(true)
  })

  it("işlem ekler, düzenler, siler", async () => {
    const before = (await load()).txs.length
    const draft = { type: "expense", amount: 100, date: "2026-12-01", cat: "c4", desc: "Deneme" }
    const saved = await budget.saveTransaction(id, draft)
    const edited = await budget.saveTransaction(id, { ...draft, amount: 150 }, saved.id)
    expect(edited).toMatchObject({ id: saved.id, amount: 150 })
    expect((await load()).txs).toHaveLength(before + 1)

    const many = await budget.saveTransactions(id, [draft, draft])
    const ids = [saved.id, ...many.map((tx) => tx.id)]
    const moved = await budget.updateTransactions(id, ids, { cat: "c5" })
    expect(moved.every((tx) => tx.cat === "c5")).toBe(true)
    await budget.deleteTransactions(id, ids)
    expect((await load()).txs).toHaveLength(before)
  })

  it("kartla harcama kart borcunu artırır, ödeme düşürür", async () => {
    const debtOf = async () => (await budget.loadCreditCardData(id)).creditCards.find((card) => card.id === "card-1").currentDebt
    const before = await debtOf()
    await budget.saveTransaction(id, { type: "expense", amount: 500, date: "2026-12-01", cat: "c4", desc: "Kart", creditCardId: "card-1" })
    expect(await debtOf()).toBe(before + 500)
    await budget.saveCreditCardPayment(id, { creditCardId: "card-1", amount: 200 })
    expect(await debtOf()).toBe(before + 300)
  })

  it("hedef, borç, varlık, kural ve bildirim işlemlerini yapar", async () => {
    await budget.addGoalContribution(id, { goalId: "goal-1", amount: 1000, date: "2026-12-01" })
    expect((await load()).goals.find((goal) => goal.id === "goal-1").currentAmount).toBe(47000)

    await budget.addDebtPayment(id, { debtId: "debt-1", amount: 500, paymentDate: "2026-12-01" })
    expect((await budget.settleDebt(id, "debt-2")).isSettled).toBe(true)
    await budget.deleteDebt(id, "debt-1")
    const debts = await budget.loadDebts(id)
    expect(debts.debts.map((debt) => debt.id)).not.toContain("debt-1")
    expect(debts.debtPayments).toHaveLength(0)

    const moved = await saveAssetTransaction(id, { assetId: "asset-2", transactionType: "buy", quantity: 50, unitPrice: 40 })
    expect(moved.asset.quantity).toBe(500)
    const snapshot = { assetId: "asset-2", snapshotDate: "2026-12-01", assetType: "currency", quantity: 500, totalValueTRY: 1 }
    await recordAssetSnapshots(id, [snapshot])
    await recordAssetSnapshots(id, [{ ...snapshot, totalValueTRY: 2 }])
    expect((await loadAssetPortfolio(id)).snapshots).toMatchObject([{ totalValueTRY: 2 }])

    const rule = (await load()).recurringRules[0]
    await budget.createTransactionFromRule(id, rule)

    const [note] = await loadStoredNotifications(id)
    expect((await markStoredNotificationRead(id, note.id)).isRead).toBe(true)
  })

  it("fiş yükler, açar, siler; otomatik okuma kapalıdır", async () => {
    const file = new File(["x"], "market.png", { type: "image/png" })
    await expect(budget.extractReceiptFromImage("data:", file.name)).rejects.toThrow("demo modunda kapalı")
    const receipt = await budget.saveReceiptFile(id, file, { merchant: "Market", amount: 10 })
    expect(await budget.getReceiptUrl(id, receipt)).toBe("blob:demo")
    await budget.deleteReceiptFile(id, receipt)
    expect((await load()).receipts).toHaveLength(2)
  })

  it("AI koç yapay zekâ gibi davranmaz", async () => {
    const answer = await budget.sendCoachMessage(id, "Nasıl gidiyor?", { totals: { income: 10, expense: 5, net: 5 } })
    expect(answer.reply).toContain("yapay zekâ bağlı değil")
    expect(answer.reply).not.toContain("deploy")
    expect((await load()).aiMessages).toHaveLength(2)
  })

  it("her açılışta sıfırdan başlar, kapanınca gerçek istemciye döner", async () => {
    await budget.deleteGoal(id, "goal-1")
    startDemo()
    expect((await load()).goals.some((goal) => goal.id === "goal-1" && !goal.isArchived)).toBe(true)

    const demo = supabase
    expect(hasSupabaseConfig).toBe(true)
    stopDemo()
    expect(supabase).not.toBe(demo)
  })
})
