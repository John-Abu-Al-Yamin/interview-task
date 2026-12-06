import { createContext, createElement, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type Quantities = Record<string, number>;

interface BundleContextValue {
  quantities: Quantities;
  setQuantity: (key: string, quantity: number) => void;
  getQuantity: (key: string) => number;
}

const STORAGE_KEY = "bundle-selection-v1";

const BundleContext = createContext<BundleContextValue | null>(null);

function loadQuantities(): Quantities {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const result: Quantities = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        result[key] = Math.floor(value);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function BundleProvider({ children }: { children: ReactNode }) {
  const [quantities, setQuantities] = useState<Quantities>(loadQuantities);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      // ignore storage errors
    }
  }, [quantities]);

  const value = useMemo<BundleContextValue>(
    () => ({
      quantities,
      setQuantity: (key, quantity) => {
        setQuantities((prev) => {
          const nextQty = Math.max(0, Math.floor(quantity));
          if (nextQty === 0) {
            if (!(key in prev)) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
          }
          if (prev[key] === nextQty) return prev;
          return { ...prev, [key]: nextQty };
        });
      },
      getQuantity: (key) => quantities[key] ?? 0,
    }),
    [quantities],
  );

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
