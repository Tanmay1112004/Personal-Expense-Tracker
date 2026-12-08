import { pause, read, write, mediaDelete, setNetworkSimulation } from './storage.js'
const key = userId => `expanse_data_${userId}`
const now = new Date()
const day = n => { const date = new Date(now); date.setDate(date.getDate() - n); return date.toISOString().slice(0, 10) }
const demoTransactions = [
  { id: 'd1', title: 'Studio rent', category: 'Bills', type: 'expense', amount: 1450, method: 'Bank transfer', date: day(0), recurring: true },
  { id: 'd2', title: 'Product design sprint', category: 'Work', type: 'income', amount: 3200, method: 'Bank transfer', date: day(1) },
  { id: 'd3', title: 'Weekend in Lisbon', category: 'Travel', type: 'expense', amount: 428.5, method: 'Credit card', date: day(2), media: { id: 'sample-trip', name: 'lisbon-weekend.jpg', type: 'image/jpeg', sample: true } },
  { id: 'd4', title: 'Coffee & croissant', category: 'Food', type: 'expense', amount: 18.4, method: 'Apple Pay', date: day(2) },
  { id: 'd5', title: 'Monthly salary', category: 'Work', type: 'income', amount: 4800, method: 'Bank transfer', date: day(4), recurring: true },
  { id: 'd6', title: 'Noise cancelling headphones', category: 'Tech', type: 'expense', amount: 279, method: 'Credit card', date: day(5), media: { id: 'sample-tech', name: 'headphones.jpg', type: 'image/jpeg', sample: true } },
  { id: 'd7', title: 'Dinner with Maya', category: 'Food', type: 'expense', amount: 64.2, method: 'Credit card', date: day(6) },
  { id: 'd8', title: 'Streaming bundle', category: 'Entertainment', type: 'expense', amount: 24.99, method: 'Credit card', date: day(8), recurring: true },
  { id: 'd9', title: 'Electricity', category: 'Bills', type: 'expense', amount: 86.3, method: 'Bank transfer', date: day(10) },
  { id: 'd10', title: 'Vintage jacket', category: 'Shopping', type: 'expense', amount: 115, method: 'Apple Pay', date: day(12) },
  { id: 'd11', title: 'Freelance illustration', category: 'Work', type: 'income', amount: 760, method: 'Bank transfer', date: day(14) },
  { id: 'd12', title: 'Groceries', category: 'Food', type: 'expense', amount: 92.75, method: 'Debit card', date: day(17) },
  { id: 'd13', title: 'Train to Brooklyn', category: 'Travel', type: 'expense', amount: 31.5, method: 'Apple Pay', date: day(19) },
]
const defaultCategories = ['Food', 'Tech', 'Travel', 'Bills', 'Entertainment', 'Shopping', 'Work', 'Health', 'Other']
const demoData = { transactions: demoTransactions, categories: defaultCategories, budgets: { Food: 500, Travel: 700, Shopping: 450, Tech: 600, Bills: 900, Entertainment: 250 }, currency: 'USD' }
export const expenseService = {
  setSimulation(enabled) { setNetworkSimulation(enabled) },
  async getData(userId) { await pause(); const current = read(key(userId), null); if (current) return { ...current, categories: current.categories || defaultCategories }; const initial = userId === 'demo-user' ? demoData : { transactions: [], categories: defaultCategories, budgets: { Food: 500, Travel: 700, Shopping: 450, Tech: 600, Bills: 900, Entertainment: 250 }, currency: 'USD' }; write(key(userId), initial); return initial },
  async saveData(userId, data) { await pause(160); write(key(userId), data); return data },
  async addTransaction(userId, transaction) { await pause(220); const data = await this.getData(userId); const next = { ...transaction, id: crypto.randomUUID() }; data.transactions = [next, ...data.transactions]; write(key(userId), data); return next },
  async updateTransaction(userId, transaction) { await pause(220); const data = await this.getData(userId); data.transactions = data.transactions.map(item => item.id === transaction.id ? transaction : item); write(key(userId), data); return transaction },
  async deleteTransaction(userId, id) { await pause(180); const data = await this.getData(userId); const tx = data.transactions.find(item => item.id === id); if (tx?.media && !tx.media.sample) await mediaDelete(tx.media.id); data.transactions = data.transactions.filter(item => item.id !== id); write(key(userId), data) },
  async exportBackup(userId) { await pause(120); return { format: 'expanse-backup-v1', exportedAt: new Date().toISOString(), data: await this.getData(userId) } },
  async importBackup(userId, backup) { await pause(220); const data = backup?.data ?? backup; if (!Array.isArray(data?.transactions)) throw new Error('This backup does not contain a valid transactions list.'); write(key(userId), data); return data },
}
export const categories = defaultCategories
