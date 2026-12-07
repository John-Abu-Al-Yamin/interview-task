import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { StepId } from "../types";

export interface CartItem {
  key: string;
  stepId: StepId;
  stepTitle: string;
  productId: string;
  name: string;
  image: string;
  description: string;
  originalPrice: string;
  price: string;
  discount: string;
  badge: string;
  variantId: string;
  variantName: string;
  quantity: number;
  features: string[];
}

export type CartItemInput = Omit<CartItem, "quantity">;

interface BundleContextValue {
  items: CartItem[];
  quantities: Record<string, number>;
  setItemQuantity: (item: CartItemInput, quantity: number) => void;
  getQuantity: (key: string) => number;
  removeItem: (key: string) => void;
  totalQuantity: number;
}

const STORAGE_KEY = "selectedProducts";

const BundleContext = createContext<BundleContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string");
}

function normalizeItem(value: unknown): CartItem | null {
  if (!isRecord(value)) return null;
  const key = asString(value.key);
  const productId = asString(value.productId);
  const name = asString(value.name);
  const stepId = asString(value.stepId) as StepId;
  const quantityRaw = value.quantity;
  const quantity =
    typeof quantityRaw === "number" && Number.isFinite(quantityRaw)
      ? Math.floor(quantityRaw)
      : 0;

  if (!key || !productId || !name || quantity <= 0) return null;
  if (!["cameras", "plans", "sensors", "protection"].includes(stepId)) return null;

  return {
    key,
    stepId,
    stepTitle: asString(value.stepTitle),
    productId,
    name,
    image: asString(value.image),
    description: asString(value.description),
    originalPrice: asString(value.originalPrice),
    price: asString(value.price),
    discount: asString(value.discount),
    badge: asString(value.badge),
    variantId: asString(value.variantId),
    variantName: asString(value.variantName),
    quantity,
    features: asStringArray(value.features),
  };
}

function loadItems(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const items: CartItem[] = [];
    for (const entry of parsed) {
      const item = normalizeItem(entry);
      if (!item || seen.has(item.key)) continue;
      seen.add(item.key);
      items.push(item);
    }
    return items;
  } catch {
    return [];
  }
}

export function BundleProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadItems);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const value = useMemo<BundleContextValue>(() => {
    const quantities: Record<string, number> = {};
    let totalQuantity = 0;
    for (const item of items) {
      quantities[item.key] = item.quantity;
      totalQuantity += item.quantity;
    }

    return {
      items,
      quantities,
      totalQuantity,
      getQuantity: (key) => quantities[key] ?? 0,
      removeItem: (key) => {
        setItems((prev) => (prev.some((i) => i.key === key) ? prev.filter((i) => i.key !== key) : prev));
      },
      setItemQuantity: (item, quantity) => {
        setItems((prev) => {
          const nextQty = Math.max(0, Math.floor(quantity));
          const index = prev.findIndex((i) => i.key === item.key);

          if (nextQty === 0) {
            if (index === -1) return prev;
            return prev.filter((i) => i.key !== item.key);
          }

          if (index === -1) {
            return [...prev, { ...item, quantity: nextQty }];
          }

          const existing = prev[index];
          const nextItem: CartItem = { ...existing, ...item, quantity: nextQty };
          if (
            existing.quantity === nextItem.quantity &&
            existing.name === nextItem.name &&
            existing.image === nextItem.image &&
            existing.price === nextItem.price &&
            existing.originalPrice === nextItem.originalPrice &&
            existing.discount === nextItem.discount &&
            existing.description === nextItem.description &&
            existing.variantName === nextItem.variantName &&
            existing.stepTitle === nextItem.stepTitle
          ) {
            return prev;
          }

          const next = [...prev];
          next[index] = nextItem;
          return next;
        });
      },
    };
  }, [items]);

  return createElement(BundleContext.Provider, { value }, children);
}

export function useBundle() {
  const context = useContext(BundleContext);
  if (!context) {
    throw new Error("useBundle must be used within a BundleProvider");
  }
  return context;
}

export function makeSelectionKey(stepId: string, productId: string, variantId?: string) {
  return `${stepId}::${productId}::${variantId ?? "default"}`;
}
