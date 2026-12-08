import { pause, read, write, setNetworkSimulation } from './storage.js'
const USERS = 'expanse_users'
const SESSION = 'expanse_session'
export const authService = {
  setSimulation(enabled) { setNetworkSimulation(enabled) },
  async current() { await pause(); return read(SESSION, null) },
  async register({ name, email, password, role = 'Personal' }) { await pause(420); const users = read(USERS, []); if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) throw new Error('An account with that email already exists.'); const user = { id: crypto.randomUUID(), name, email, password, role }; write(USERS, [...users, user]); const session = { id: user.id, name: user.name, email: user.email, role: user.role }; write(SESSION, session); return session },
  async login({ email, password }) { await pause(420); const user = read(USERS, []).find(item => item.email.toLowerCase() === email.toLowerCase() && item.password === password); if (!user) throw new Error('Email or password is incorrect.'); const session = { id: user.id, name: user.name, email: user.email, role: user.role || 'Personal' }; write(SESSION, session); return session },
  async updateProfile({ id, name, email, role }) { await pause(180); const users = read(USERS, []); const conflict = users.find(item => item.id !== id && item.email.toLowerCase() === email.toLowerCase()); if (conflict) throw new Error('That email is already used by another account.'); const updated = { id, name: name.trim(), email: email.trim(), role: role || 'Personal' }; const user = users.find(item => item.id === id); if (user) write(USERS, users.map(item => item.id === id ? { ...item, ...updated } : item)); write(SESSION, updated); return updated },
  async logout() { await pause(120); localStorage.removeItem(SESSION) },
  async demo() { await pause(300); const session = { id: 'demo-user', name: 'Alex Morgan', email: 'alex@expanse.demo', role: 'Personal' }; write(SESSION, session); return session },
}
