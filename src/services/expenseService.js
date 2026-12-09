import { pause, read, write, mediaDelete, setNetworkSimulation } from './storage.js'
const key = userId => `expanse_data_${userId}`
const now = new Date()
const day = n => { const date = new Date(now); date.setDate(date.getDate() - n); return date.toISOString().slice(0, 10) }
const demoTransactions = [
  { id: 'd1', title: 'Studio rent', category: 'Bills', type: 'expense', amount: 14500, method: 'Bank transfer', date: day(0), recurring: true },
  { id: 'd2', title: 'Product design sprint', category: 'Work', type: 'income', amount: 32000, method: 'Bank transfer', date: day(1) },
  { id: 'd3', title: 'Weekend in Goa', category: 'Travel', type: 'expense', amount: 8500, method: 'Credit card', date: day(2), media: { id: 'sample-trip', name: 'goa-weekend.jpg', type: 'image/jpeg', sample: true } },
  { id: 'd4', title: 'Coffee & breakfast', category: 'Food', type: 'expense', amount: 180, method: 'Apple Pay', date: day(2) },
  { id: 'd5', title: 'Monthly salary', category: 'Work', type: 'income', amount: 48000, method: 'Bank transfer', date: day(4), recurring: true },
  { id: 'd6', title: 'Noise cancelling headphones', category: 'Tech', type: 'expense', amount: 2799, method: 'Credit card', date: day(5), media: { id: 'sample-tech', name: 'headphones.jpg', type: 'image/jpeg', sample: true } },
  { id: 'd7', title: 'Dinner with Maya', category: 'Food', type: 'expense', amount: 640, method: 'Credit card', date: day(6) },
  { id: 'd8', title: 'Streaming bundle', category: 'Entertainment', type: 'expense', amount: 499, method: 'Credit card', date: day(8), recurring: true },
  { id: 'd9', title: 'Electricity', category: 'Bills', type: 'expense', amount: 863, method: 'Bank transfer', date: day(10) },
  { id: 'd10', title: 'Vintage jacket', category: 'Shopping', type: 'expense', amount: 1150, method: 'Apple Pay', date: day(12) },
  { id: 'd11', title: 'Freelance illustration', category: 'Work', type: 'income', amount: 7600, method: 'Bank transfer', date: day(14) },
  { id: 'd12', title: 'Groceries', category: 'Food', type: 'expense', amount: 925, method: 'Debit card', date: day(17) },
  { id: 'd13', title: 'Local train and bus', category: 'Travel', type: 'expense', amount: 315, method: 'Apple Pay', date: day(19) },
]
const defaultCategories = ['Food', 'Tech', 'Travel', 'Bills', 'Entertainment', 'Shopping', 'Work', 'Health', 'Other']
const demoData = { transactions: demoTransactions, categories: defaultCategories, budgets: { Food: 5000, Travel: 12000, Shopping: 4000, Tech: 6000, Bills: 8000, Entertainment: 1500 }, currency: 'INR', currencyPreferenceSet: true }
export const expenseService = {
  setSimulation(enabled) { setNetworkSimulation(enabled) },
  async getData(userId) {
    await pause()
    const current = read(key(userId), null)
    if (current) {
      const migrated = { ...current, categories: current.categories || defaultCategories }
      if (!migrated.currencyPreferenceSet) {
        if (!migrated.currency || migrated.currency === 'USD') migrated.currency = 'INR'
        migrated.currencyPreferenceSet = true
      }
      write(key(userId), migrated)
      return migrated
    }
    const initial = userId === 'demo-user' ? demoData : { transactions: [], categories: defaultCategories, budgets: { Food: 5000, Travel: 12000, Shopping: 4000, Tech: 6000, Bills: 8000, Entertainment: 1500 }, currency: 'INR', currencyPreferenceSet: true }
    write(key(userId), initial)
    return initial
  },
  async saveData(userId, data) { await pause(160); write(key(userId), data); return data },
  async addTransaction(userId, transaction) { await pause(220); const data = await this.getData(userId); const next = { ...transaction, id: crypto.randomUUID() }; data.transactions = [next, ...data.transactions]; write(key(userId), data); return next },
  async updateTransaction(userId, transaction) { await pause(220); const data = await this.getData(userId); data.transactions = data.transactions.map(item => item.id === transaction.id ? transaction : item); write(key(userId), data); return transaction },
  async deleteTransaction(userId, id) { await pause(180); const data = await this.getData(userId); const tx = data.transactions.find(item => item.id === id); if (tx?.media && !tx.media.sample) await mediaDelete(tx.media.id); data.transactions = data.transactions.filter(item => item.id !== id); write(key(userId), data) },
  async exportBackup(userId) { await pause(120); return { format: 'expanse-backup-v1', exportedAt: new Date().toISOString(), data: await this.getData(userId) } },
  async importBackup(userId, backup) { await pause(220); const data = backup?.data ?? backup; if (!Array.isArray(data?.transactions)) throw new Error('This backup does not contain a valid transactions list.'); write(key(userId), data); return data },
}
export const categories = defaultCategories
