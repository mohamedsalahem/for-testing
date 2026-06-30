const CACHE_TTL = parseInt(process.env.CACHE_TTL_SECONDS || '300', 10)

const store = new Map()
const timers = new Map()

function get(key) {
  const entry = store.get(key)
  if (!entry) return undefined
  if (entry.expiresAt < Date.now()) {
    store.delete(key)
    timers.delete(key)
    return undefined
  }
  return entry.value
}

function set(key, value, ttlSeconds = CACHE_TTL) {
  store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 })
  if (timers.has(key)) clearTimeout(timers.get(key))
}

function del(key) {
  store.delete(key)
  if (timers.has(key)) {
    clearTimeout(timers.get(key))
    timers.delete(key)
  }
}

function clear() {
  store.clear()
  for (const t of timers.values()) clearTimeout(t)
  timers.clear()
}

const MAX_CACHE_KEYS = parseInt(process.env.CACHE_MAX_KEYS || '200', 10)

function setWithLimit(key, value, ttlSeconds = CACHE_TTL) {
  if (!store.has(key) && store.size >= MAX_CACHE_KEYS) {
    const oldest = store.keys().next().value
    if (oldest) del(oldest)
  }
  set(key, value, ttlSeconds)
}

function wrap(fn, keyFn, ttlSeconds) {
  return async (...args) => {
    const key = typeof keyFn === 'function' ? keyFn(...args) : keyFn
    const cached = get(key)
    if (cached !== undefined) return cached
    const result = await fn(...args)
    setWithLimit(key, result, ttlSeconds)
    return result
  }
}

module.exports = { get, set, del, clear, setWithLimit, wrap, store }
