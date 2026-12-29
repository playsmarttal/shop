const KEY = "playsmart-checkout";

function read(): { id: string; order: string } | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

/** The same order keeps its ID across retries and reloads. A changed order gets a new one. */
export function checkoutIdFor(order: unknown): string {
  const text = JSON.stringify(order);
  const saved = read();
  if (saved?.order === text) return saved.id;
  const id = crypto.randomUUID();
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ id, order: text }));
  } catch {
    // Without storage the shop still works. Only the retry protection is lost.
  }
  return id;
}

export function finishCheckout(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was saved.
  }
}
