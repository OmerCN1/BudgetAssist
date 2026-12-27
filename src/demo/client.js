// Supabase istemcisinin, servislerin kullandığı kadarını bellekte taklit eder.
// Hiçbir şey sunucuya gitmez, sayfa yenilenince her şey baştan başlar.

const clone = (value) => structuredClone(value)

const newId = () =>
  crypto.randomUUID?.() || `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`

// Silinen bir satıra bağlı kayıtlar, şemadaki "on delete" kurallarına göre.
const ON_DELETE = {
  transactions: [{ table: "receipts", column: "transaction_id", action: "clear" }],
  receipts: [{ table: "receipt_items", column: "receipt_id", action: "delete" }],
  debts: [{ table: "debt_payments", column: "debt_id", action: "delete" }],
}

const compare = (a, b) => {
  if (a === b) return 0
  if (a == null) return 1
  if (b == null) return -1
  return a < b ? -1 : 1
}

class Query {
  constructor(db, table) {
    this.db = db
    this.table = table
    this.action = "select"
    this.filters = []
    this.orders = []
    this.columns = ""
    this.returning = false
    this.expect = "many"
  }

  select(columns = "*") {
    this.columns = columns
    this.returning = true
    return this
  }

  insert(rows) { return this.write("insert", rows) }
  update(values) { return this.write("update", values) }
  delete() { return this.write("delete") }
  upsert(rows, { onConflict = "id" } = {}) {
    this.conflict = onConflict.split(",")
    return this.write("upsert", rows)
  }

  write(action, payload) {
    this.action = action
    this.payload = payload
    return this
  }

  eq(column, value) { this.filters.push((row) => row[column] === value); return this }
  in(column, values) { this.filters.push((row) => values.includes(row[column])); return this }
  order(column, { ascending = true } = {}) { this.orders.push({ column, ascending }); return this }
  limit(count) { this.max = count; return this }
  single() { this.expect = "one"; return this }
  maybeSingle() { this.expect = "maybe"; return this }

  then(resolve, reject) {
    return Promise.resolve().then(() => this.run()).then(resolve, reject)
  }

  rows() { return (this.db[this.table] ||= []) }
  matches() { return this.rows().filter((row) => this.filters.every((test) => test(row))) }

  add(values) {
    const row = { id: newId(), created_at: new Date().toISOString(), ...clone(values) }
    this.rows().push(row)
    return row
  }

  change() {
    if (this.action === "select") return this.matches()
    if (this.action === "insert") return [this.payload].flat().map((values) => this.add(values))
    if (this.action === "update") return this.matches().map((row) => Object.assign(row, clone(this.payload)))
    if (this.action === "upsert") {
      return [this.payload].flat().map((values) => {
        const existing = this.rows().find((row) => this.conflict.every((column) => row[column] === values[column]))
        return existing ? Object.assign(existing, clone(values)) : this.add(values)
      })
    }

    const removed = this.matches()
    this.db[this.table] = this.rows().filter((row) => !removed.includes(row))
    const ids = removed.map((row) => row.id)
    for (const { table, column, action } of ON_DELETE[this.table] || []) {
      const linked = (this.db[table] || []).filter((row) => ids.includes(row[column]))
      if (action === "clear") linked.forEach((row) => { row[column] = null })
      else this.db[table] = this.db[table].filter((row) => !linked.includes(row))
    }
    return removed
  }

  run() {
    let rows = this.change()
    if (this.action !== "select" && !this.returning) return { data: null, error: null }

    if (this.orders.length > 0) {
      rows = [...rows].sort((a, b) => {
        for (const { column, ascending } of this.orders) {
          const result = compare(a[column], b[column])
          if (result !== 0) return ascending ? result : -result
        }
        return 0
      })
    }
    if (this.max != null) rows = rows.slice(0, this.max)

    let data = clone(rows)
    if (this.columns.includes("receipt_items(")) {
      data.forEach((row) => {
        row.receipt_items = clone((this.db.receipt_items || []).filter((item) => item.receipt_id === row.id))
      })
    }

    if (this.expect === "many") return { data, error: null }
    if (data.length === 1) return { data: data[0], error: null }
    if (data.length === 0 && this.expect === "maybe") return { data: null, error: null }
    return { data: null, error: { code: "PGRST116", message: `Tek kayıt bekleniyordu, ${data.length} bulundu.` } }
  }
}

function createStorage(files) {
  const urls = new Map()
  return {
    from: (bucket) => {
      const key = (path) => `${bucket}/${path}`
      return {
        async upload(path, file) {
          files.set(key(path), file)
          return { data: { path }, error: null }
        },
        async remove(paths) {
          paths.forEach((path) => {
            URL.revokeObjectURL(urls.get(key(path)))
            urls.delete(key(path))
            files.delete(key(path))
          })
          return { data: [], error: null }
        },
        async createSignedUrl(path) {
          const file = files.get(key(path))
          if (!file) return { data: null, error: new Error("Dosya bulunamadı.") }
          if (!urls.has(key(path))) urls.set(key(path), URL.createObjectURL(file))
          return { data: { signedUrl: urls.get(key(path)) }, error: null }
        },
      }
    },
  }
}

const OFF = "Bu özellik demo modunda kapalı."

export function createDemoClient({ user, tables, files = new Map(), functions = {}, onSignOut }) {
  const db = clone(tables)
  const session = { user, access_token: "demo", expires_at: null }
  const off = async () => ({ data: null, error: new Error(OFF) })

  return {
    from: (table) => new Query(db, table),
    // Servisler bu kodu görünce aynı işi tablolar üzerinden yapıyor.
    rpc: async () => ({ data: null, error: { code: "PGRST202", message: OFF } }),
    functions: {
      invoke: async (name, { body } = {}) => {
        if (!functions[name]) return off()
        return { data: await functions[name](body), error: null }
      },
    },
    storage: createStorage(files),
    auth: {
      getSession: async () => ({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => { onSignOut?.(); return { error: null } },
      signUp: off,
      signInWithPassword: off,
      mfa: {
        listFactors: async () => ({ data: { all: [], totp: [] }, error: null }),
        enroll: off,
        challenge: off,
        verify: off,
        unenroll: off,
      },
    },
  }
}
