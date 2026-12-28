const url = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '') + '/api/products/catalog';
const key = 'forma:catalog:' + url;
let pending;

// Show recent public listings while refreshing prices and stock on every visit.
export function cachedCatalog() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    if (Date.now() - cached?.time < 60000 && Array.isArray(cached.products)) return cached.products;
  } catch {
    // Storage may be blocked or unavailable.
  }
  return null;
}

export function loadCatalog() {
  if (!pending) {
    pending = fetch(url, { signal: AbortSignal.timeout?.(60000) })
      .then(async (response) => {
        if (!response.ok) throw new Error('Catalog request failed');
        const products = await response.json();
        if (!Array.isArray(products)) throw new Error('Invalid catalog response');
        try {
          sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), products }));
        } catch {
          // A full storage quota should never prevent shopping.
        }
        return products;
      })
      .finally(() => { pending = undefined; });
  }
  return pending;
}
