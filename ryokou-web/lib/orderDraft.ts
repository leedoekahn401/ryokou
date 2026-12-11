"use client";

import { useSyncExternalStore } from "react";
import { PRODUCTS } from "@/lib/data";

type ProductDef = import("@/lib/data").ProductDef;

export interface DraftLine {
  product: ProductDef;
  qty: number;
}

type StoredLine = { productId: string; qty: number };

const STORAGE_KEY = "ryokou_order_draft";
export const TAX_RATE = 0.1;

const EMPTY: DraftLine[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedLines: DraftLine[] = EMPTY;

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// Returns the same array until the stored draft changes, as useSyncExternalStore requires.
function getSnapshot(): DraftLine[] {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    const stored: StoredLine[] = raw ? JSON.parse(raw) : [];
    cachedLines = stored.flatMap(({ productId, qty }) => {
      const product = PRODUCTS.find((item) => item.id === productId);
      return product && qty > 0 ? [{ product, qty }] : [];
    });
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other tabs in sync.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function write(lines: DraftLine[]) {
  const stored: StoredLine[] = lines.map((l) => ({ productId: l.product.id, qty: l.qty }));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage unavailable (private mode etc.): the draft just won't persist.
  }
  listeners.forEach((listener) => listener());
}

export function useOrderDraft() {
  const lines = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  // Adds qty to the product's line, never going past what is in stock.
  const add = (product: ProductDef, qty: number) => {
    const current = getSnapshot();
    const existing = current.find((l) => l.product.id === product.id);
    const nextQty = Math.min((existing?.qty ?? 0) + qty, product.stockQuantity);
    if (nextQty <= 0) return;
    write(
      existing
        ? current.map((l) => (l.product.id === product.id ? { ...l, qty: nextQty } : l))
        : [...current, { product, qty: nextQty }]
    );
  };

  // Sets a line's quantity outright, kept between 1 and the stock on hand.
  const setQty = (productId: string, qty: number) =>
    write(
      getSnapshot().map((l) =>
        l.product.id === productId
          ? { ...l, qty: Math.min(Math.max(qty, 1), l.product.stockQuantity) }
          : l
      )
    );

  const remove = (productId: string) =>
    write(getSnapshot().filter((l) => l.product.id !== productId));

  const clear = () => write([]);

  const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const tax = Math.floor(subtotal * TAX_RATE);
  const total = subtotal + tax;

  return { lines, add, setQty, remove, clear, totalQty, subtotal, tax, total };
}
