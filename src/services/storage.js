let networkSimulation = true
export const setNetworkSimulation = enabled => { networkSimulation = Boolean(enabled) }
export const pause = (ms = 220) => new Promise(resolve => setTimeout(resolve, networkSimulation ? ms : 0))
export const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
export const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const DB_NAME = 'expanse-media-v1'
export function openMediaDb() { return new Promise((resolve, reject) => { if (!('indexedDB' in window)) return reject(new Error('IndexedDB is unavailable in this browser.')); const request = indexedDB.open(DB_NAME, 1); request.onupgradeneeded = () => request.result.createObjectStore('media'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error) }) }
export async function mediaPut(id, file) { const db = await openMediaDb(); return new Promise((resolve, reject) => { const tx = db.transaction('media', 'readwrite'); tx.objectStore('media').put({ blob: file, name: file.name, type: file.type, size: file.size }, id); tx.oncomplete = () => resolve(id); tx.onerror = () => reject(tx.error) }) }
export async function mediaGet(id) { const db = await openMediaDb(); return new Promise((resolve, reject) => { const tx = db.transaction('media', 'readonly'); const req = tx.objectStore('media').get(id); req.onsuccess = () => resolve(req.result ?? null); req.onerror = () => reject(req.error) }) }
export async function mediaDelete(id) { const db = await openMediaDb(); return new Promise((resolve, reject) => { const tx = db.transaction('media', 'readwrite'); tx.objectStore('media').delete(id); tx.oncomplete = resolve; tx.onerror = () => reject(tx.error) }) }
