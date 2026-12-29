import {
  serviceHeaders,
  warehouseBaseUrl,
  type WarehouseCatalogItem,
  type WarehouseOrderRequest,
} from "@playsmart/contract";

async function warehouseJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${warehouseBaseUrl()}${path}`, {
    ...init,
    headers: { ...serviceHeaders(), ...(init?.headers ?? {}) },
    cache: "no-store",
    signal: AbortSignal.timeout(60_000),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? `Warehouse ${response.status}`);
  return data;
}

export async function fetchCatalog(): Promise<WarehouseCatalogItem[]> {
  const data = await warehouseJson<{ products: WarehouseCatalogItem[] }>("/api/warehouse/catalog");
  return data.products ?? [];
}

/** Also matches on this side, because an older warehouse ignores the filter and returns recent orders. */
export async function findOrder(externalId: string): Promise<{ id: string; externalId: string } | null> {
  const data = await warehouseJson<{ orders: Array<{ id: string; externalId: string }> }>(
    `/api/warehouse/orders?externalId=${encodeURIComponent(externalId)}`,
  );
  const found = data.orders.find((order) => order.externalId === externalId);
  return found ? { id: found.id, externalId: found.externalId } : null;
}

export async function createOrder(body: WarehouseOrderRequest & { externalId: string; recipientEmail?: string | null }) {
  return warehouseJson<{ order: { id: string; externalId: string }; allocation: unknown; duplicate?: boolean }>(
    "/api/warehouse/orders",
    { method: "POST", body: JSON.stringify(body) },
  );
}
