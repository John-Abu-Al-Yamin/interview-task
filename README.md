# Security Bundle Builder — Project Documentation

A React + TypeScript single-page app for configuring a home-security bundle. The left side is a four-step accordion of products; the right side is a live review panel that recalculates prices as the user selects products, variants, and quantities. It is frontend-only (no backend or payment integration).

> This document reflects the actual source code. Where the original spec in `PROJECT_CONTEXT.md` differs from the implementation, that is noted.

---

## 1. Overview and Features

**Purpose:** Let a customer assemble a security system in one place while always seeing a consolidated, priced summary.

**Implemented features:**

- Four accordion steps loaded from JSON: Cameras, Plans, Sensors, Extra Protection.
- Data-driven product cards (no hardcoded cards).
- Product variants (e.g., White/Grey/Black cameras) with independent quantities per variant.
- Quantity steppers in both product cards and the review panel, sharing one state.
- Live review panel grouped as Cameras / Sensors / Accessories / Plan.
- Price parsing, line totals, one-time vs. monthly totals, and savings.
- LocalStorage persistence and a "Save my system for later" action.
- Checkout and save feedback via `sonner` toasts.
- Responsive layout.

**Not implemented (despite the spec):** a pre-populated `initialConfiguration.json`, external "Learn More" links, and single-open-only accordion behavior.

---

## 2. Technologies and Libraries

| Technology | Purpose |
|---|---|
| React 19 | UI components and hooks. |
| TypeScript | Typing of data, props, state, context. |
| Vite 8 (`@vitejs/plugin-react`) | Dev server and bundler. |
| React Compiler (`babel-plugin-react-compiler` via `@rolldown/plugin-babel`) | Automatic memoization, enabled in `vite.config.ts`. |
| Tailwind CSS 4 (`@tailwindcss/vite`) | Styling. Configured in CSS via `@theme`; there is no `tailwind.config.js`. |
| `react-icons` | The accordion chevron (`IoIosArrowDropdownCircle`). |
| `sonner` | Toast notifications (`<Toaster />` in `main.tsx`). |
| Browser `localStorage` | Persisting selected items. |
| Vite `import.meta.glob` | Mapping product image filenames to bundled URLs. |
| ESLint (typescript-eslint, react-hooks, react-refresh) | Linting via `npm run lint`. |

No test runner is installed.

---

## 3. Architecture

```
main.tsx
 └─ StrictMode
     ├─ App.tsx
     │   └─ BundleProvider  (global selection state)
     │       └─ <main class="page-container">
     │           └─ BundleBuilder
     │               ├─ Accordion[] → AccordionHeader + ProductGrid → ProductCard[]
     │               └─ ReviewPanel → ReviewItem[]
     └─ Toaster (sonner)
```

- **Global state:** selections/quantities live in `BundleProvider` (`src/context/BundleContext.ts`).
- **Local state:** accordion open flags (`BundleBuilder`), active variant and description expansion (`ProductCard`), save message (`ReviewPanel`).
- **Data:** `src/data/products.json` defines steps, products, and variants; it is cast to `AccordionStep[]`.
- **Data flow:** cards read/write context → context recomputes `items` → `Accordion` badges and `ReviewPanel` totals update → `useEffect` persists to LocalStorage.

**Responsive design:** Tailwind utilities with a mobile-first approach. Product grid goes 1 → 2 → 3 → 5 columns (`md`/`lg`/`xl`); the review panel stacks on mobile and becomes a two-column grid at `lg`. Page padding scales at `sm`/`lg`/`xl` in `index.css`.

---

## 4. Folder and File Structure

```
src/
├── main.tsx                 # Root render + <Toaster />
├── App.tsx                  # BundleProvider + page wrapper
├── index.css                # Tailwind import, @theme design tokens, page container
├── App.css                  # Empty, unused
├── data/products.json       # All steps, products, variants
├── types/index.ts           # StepId, ProductVariant, Product, AccordionStep
├── types/{product,configuration,review}.ts   # Empty placeholder files, unused
├── context/BundleContext.ts # Context, provider, useBundle, CartItem, persistence
├── components/BundleBuilder/
│   ├── BundleBuilder.tsx    # Renders accordions + review; owns open state/navigation
│   ├── Accordion.tsx        # One step: header, description, grid, Next button, count
│   ├── AccordionHeader.tsx  # Clickable header: icon, title, badge, chevron, ARIA
│   ├── imageMap.ts          # import.meta.glob filename → URL resolver
│   └── Products/
│       ├── ProductGrid.tsx  # Responsive grid / empty state
│       └── ProductCard.tsx  # Product display, variants, stepper, Learn More
├── review/
│   ├── ReviewPanel.tsx      # Grouping, totals, checkout/save actions
│   └── ReviewItem.tsx       # One selected line with stepper and pricing
├── images/image/*.png       # Product images (resolved by imageMap)
├── images/icons/*.svg       # Unused
└── assets/*                 # Unused (hero.png, react.svg, vite.svg)
```

---

## 5. Main Components

| Component | Responsibility |
|---|---|
| **App** | Provides `BundleProvider` and the `.page-container` layout. |
| **BundleBuilder** | Imports JSON; holds `openSteps: Record<StepId, boolean>` (Cameras open by default). Toggles panels and uses `nextStepById` / `nextButtonLabelById` maps to open the next step. Multiple panels can be open at once. |
| **Accordion** | Receives `step`, `isOpen`, `onToggle`, optional `nextButtonLabel`/`onNext`. Derives a selected count from context: one per selected variant, or one per non-variant product. Animates with CSS grid row transitions. |
| **AccordionHeader** | Renders step label, icon (inline SVG map), title, "N selected" badge, and a chevron that rotates when open. Sets `aria-expanded`/`aria-controls`. |
| **ProductGrid** | Maps products to `ProductCard`s; shows an empty-state message if none. |
| **ProductCard** | Displays image, discount badge, name, description, prices. Holds local `selectedVariantId` and `isDescriptionExpanded`. Supports variant selection (radiogroup), quantity stepper, and a "Learn More" description toggle (shown when description > 90 chars). Writes selections to context. |
| **ReviewPanel** | Reads `items`; groups them in `STEP_ORDER` (cameras → sensors → protection → plans); computes one-time/monthly totals and savings with `useMemo`; handles checkout toast and save-to-LocalStorage. |
| **ReviewItem** | Shows one line: thumbnail, name (+ variant), quantity stepper, line price, struck original price, and `/mo` suffix when applicable. |

---

## 6. TypeScript Usage

All real types are in `src/types/index.ts`; `CartItem` and context types are in `BundleContext.ts`.

**Core types:**

```ts
export type StepId = "cameras" | "plans" | "sensors" | "protection";

export interface ProductVariant { id: string; name: string; image: string; }

export interface Product {
  id: string; name: string; image: string;
  price?: string; originalPrice?: string; discount?: string;
  badge?: string; description?: string; features?: string[];
  variants?: ProductVariant[];
}

export interface AccordionStep {
  id: StepId; stepNumber: number; totalSteps: number;
  label: string; title: string;
  icon: "camera" | "plan" | "sensor" | "shield";
  products: Product[];
}
```

**Context types:**

```ts
export interface CartItem { key: string; stepId: StepId; /* ...fields... */ quantity: number; features: string[]; }
export type CartItemInput = Omit<CartItem, "quantity">;

interface BundleContextValue {
  items: CartItem[];
  quantities: Record<string, number>;
  setItemQuantity: (item: CartItemInput, quantity: number) => void;
  getQuantity: (key: string) => number;
  removeItem: (key: string) => void;
  totalQuantity: number;
}
```

- **Props:** each component declares a local interface (e.g., `ProductCardProps`, `AccordionProps`, `ReviewItemProps`).
- **State:** `useState<CartItem[]>`, `useState<Record<StepId, boolean>>`, plus inferred `string`/`boolean` states.
- **Optional properties:** most display fields use `?`, so rendering is guarded (e.g., `{product.price ? ... : null}`).
- **Union types:** `StepId` and `icon` are string-literal unions (enums are avoided because `erasableSyntaxOnly` is enabled).
- **Utility types:** `Omit` for `CartItemInput`; `Partial<Record<StepId, StepId>>` for the next-step map; `Record<...>` for exhaustive lookups.
- **Type guards:** `isRecord`, `asString`, `asStringArray`, and `normalizeItem(): CartItem | null` safely validate untrusted LocalStorage data (`unknown`).
- **Casts:** `products.json as AccordionStep[]` and `import.meta.glob(...) as Record<string, string>` are compile-time assertions, not runtime validation.
- **Config:** `verbatimModuleSyntax` requires `import type`; `noUnusedLocals`/`noUnusedParameters` enforce cleanliness; `jsx: "react-jsx"`.

---

## 7. State Management and LocalStorage

**Hooks used:** `useState`, `useEffect`, `useMemo`, `useContext`, `createContext`. No `useReducer`.

**How selections are modelled:**

- `BundleProvider` keeps `items: CartItem[]` as the single source of truth.
- Quantity updates go through `setItemQuantity(item, quantity)`, which clamps to integers, removes the item at 0, appends new items, and skips no-op updates by returning the previous array.
- Selection keys are built by `makeSelectionKey(stepId, productId, variantId?)`, e.g. `cameras::cam-v4::white`, so every variant keeps an independent quantity. Switching variants never resets another variant.
- Selection is implicit: an item is selected when its quantity is > 0.
- Derived values are not stored separately: accordion counts come from `quantities`, review groups/totals come from `items` via `useMemo`.

**LocalStorage:**

- Key: `"selectedProducts"` (a JSON array of `CartItem`).
- **Load:** `useState<CartItem[]>(loadItems)` lazily reads storage, parses safely, validates each entry with `normalizeItem`, and deduplicates by `key`.
- **Save:** a `useEffect` writes `items` on every change. The "Save my system for later" button also writes explicitly and shows a toast.
- **Invalid data:** parse errors, non-arrays, and invalid/duplicate entries are ignored, so the app never crashes on bad storage data.
- No cross-tab sync (`storage` event) is implemented.

---

## 8. Main Workflow and Business Logic

1. **Startup:** `BundleProvider` restores saved items (or starts empty). Cameras step is open; review panel shows an empty-state message if nothing is saved.
2. **Selection:** user picks a variant and increments quantity; the card is highlighted and the step badge updates.
3. **Variant independence:** each variant maps to a distinct key, so quantities remain separate and all selected variants appear as separate review lines.
4. **Navigation:** Next buttons open the following step without closing the current one. The last step has no Next button.
5. **Pricing:** `parsePrice` converts price strings (treating "Free" as 0). `ReviewItem` computes line price = unit price × quantity. `ReviewPanel` accumulates one-time and monthly totals separately (monthly detected by `/mo`), then computes savings as the sum of positive (original − final) differences.
6. **Review panel:** groups only non-empty sections and shows free shipping, a hardcoded financing pill, total, struck original, and savings.
7. **Actions:** Checkout shows a success toast (no navigation). Save persists to LocalStorage and shows feedback.
8. **Refresh:** the saved selection is restored automatically.

---

## 9. Installation and Running

```bash
npm install        # install dependencies
npm run dev        # start Vite dev server
npm run build      # type-check (tsc -b) and build to dist/
npm run preview    # preview the production build
npm run lint       # run ESLint
```

- Requires Node.js and npm (`package-lock.json` is present).
- There is no separate `typecheck` or `test` script. Type-checking runs inside `npm run build`; no automated tests exist.

---

## 10. Technical Interview Questions

**1. What does this project do?**
A React + TypeScript, frontend-only security-bundle configurator. Users select products/variants/quantities in a four-step accordion and see a live, priced summary. Product data comes from `products.json`; state comes from `BundleContext`.

**2. How is state organized?**
Global selections live in `BundleProvider` (`items`). Accordion open flags are local to `BundleBuilder`; active variant and description state are local to `ProductCard`; the save message is local to `ReviewPanel`.

**3. Why React Context here?**
Both the product cards and the review panel read/write the same quantities. Context avoids prop-drilling and guarantees a single source of truth. The value is memoized with `useMemo`.

**4. How do variants keep independent quantities?**
`makeSelectionKey(stepId, productId, variantId)` creates a unique key per product/variant. Each keyed `CartItem` stores its own quantity; `getQuantity(key)` and `setItemQuantity(item, qty)` operate per key. Changing the active variant only changes which key the card reads.

**5. How is the "N selected" count computed?**
In `Accordion`, by reducing over products: variant products count the number of variants with quantity > 0; non-variant products count once if quantity > 0. It counts distinct selections, not summed quantities.

**6. How does LocalStorage work?**
`loadItems()` is a lazy `useState` initializer that reads/validates `"selectedProducts"`; a `useEffect` writes on every change; the Save button writes explicitly. Invalid and duplicate entries are dropped via `normalizeItem`.

**7. How are prices calculated?**
`parsePrice` extracts a number (Free = 0). `ReviewItem` multiplies unit price by quantity. `ReviewPanel` separates one-time and monthly totals using `isMonthly` (`/mo`) and computes savings as the sum of positive discounts. Product cards show raw JSON price strings.

**8. What TypeScript features are used?**
String-literal unions (`StepId`), interfaces, optional properties, `Record`/`Partial<Record>` maps, `Omit`, generic hooks (`useState<CartItem[]>`), user-defined type guards over `unknown`, and `import type` (required by `verbatimModuleSyntax`).

**9. How does image loading work?**
`imageMap.ts` uses `import.meta.glob("../../images/image/*", { eager: true, import: "default" })` to map every image to its bundled URL, then `resolveProductImage(fileName)` finds the entry by filename. Missing images show a placeholder.

**10. What are the main limitations or improvements?**
Add a real initial configuration, enforce single-open accordion, centralize active-variant state, show monthly totals in the price summary, fix the missing `plan-cam-plus.png` and the wrong `warranty-plus` image reference, remove unused type files, improve collapsed-panel accessibility, reduce context re-renders, and add automated tests.

---

## 11. Known Limitations

- No `initialConfiguration.json`; the review panel starts empty unless LocalStorage has data.
- The active variant is card-local rather than centralized (spec suggested centralized state).
- Multiple accordion panels can be open at once.
- `plan-cam-plus.png` is missing (card shows "Image unavailable"); the `warranty-plus` JSON image points to the motion sensor image.
- Monthly totals are computed but not shown in the main price summary; the financing pill is hardcoded.
- Unused files: `types/product.ts`, `types/configuration.ts`, `types/review.ts`, `App.css`, `assets/*`, `images/icons/*`. `totalQuantity` and `removeItem` are exposed but unused.
- No automated tests or error boundary; collapsed accordion content remains focusable.
