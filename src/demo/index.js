import { switchToDemoClient, switchToRealClient } from "../lib/supabase"
import { buildLocalCoachResponse } from "../services/budgetService"
import { createDemoClient } from "./client"
import { buildDemoData, DEMO_USER } from "./data"

const COACH_NOTE = {
  intro: "Demo modunda yapay zekâ bağlı değil. Bu cevabı kayıtlardan hesapladım.",
  insight: {
    type: "setup",
    title: "Demo modu",
    body: "Gerçek kurulumda bu soruyu Groq üzerinden bir dil modeli cevaplar.",
    severity: "info",
  },
}

export function startDemo({ onSignOut, today } = {}) {
  switchToDemoClient(createDemoClient({
    user: DEMO_USER,
    ...buildDemoData(today),
    functions: { "ai-coach": ({ message, summary }) => buildLocalCoachResponse(message, summary, COACH_NOTE) },
    onSignOut,
  }))
}

export const stopDemo = switchToRealClient
