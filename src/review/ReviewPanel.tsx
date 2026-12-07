import {useMemo, useState} from "react";
import stepsData from "../data/products.json";
import type {AccordionStep, StepId} from "../types";
import {useBundle, type CartItem} from "../context/BundleContext";
import ReviewItem from "./ReviewItem";
import wyzeWarrantyPlus from "../images/image/wyze-warranty-plus.png";
import {toast} from "sonner";
const steps = stepsData as AccordionStep[];

const STEP_ORDER: StepId[] = ["cameras", "sensors", "protection", "plans"];
const SECTION_LABEL: Record<StepId, string> = {
  cameras: "CAMERAS",
  plans: "PLAN",
  sensors: "SENSORS",
  protection: "ACCESSORIES",
};

function parsePrice(value: string): number | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "free") return 0;
  const match = normalized.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

function isMonthly(value: string): boolean {
  return /\/mo/i.test(value);
}

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

const ReviewPanel = () => {
  const {items, setItemQuantity} = useBundle();
  const [saveMessage, setSaveMessage] = useState("");

  const stepTitleById = useMemo(() => {
    const map = new Map<StepId, string>();
    for (const s of steps) map.set(s.id, s.title);
    return map;
  }, []);

  const groups = useMemo(() => {
    const byStep = new Map<StepId, CartItem[]>();
    for (const stepId of STEP_ORDER) byStep.set(stepId, []);
    for (const item of items) {
      const list = byStep.get(item.stepId);
      if (list) list.push(item);
    }
    // preserve insertion order within step (items already in cart order)
    return STEP_ORDER.map((stepId) => ({
      stepId,
      label: SECTION_LABEL[stepId],
      title: stepTitleById.get(stepId) ?? stepId,
      items: byStep.get(stepId) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [items, stepTitleById]);

  const totals = useMemo(() => {
    let oneTimeOriginal = 0;
    let oneTimeFinal = 0;
    let monthlyOriginal = 0;
    let monthlyFinal = 0;
    let hasOneTime = false;
    let hasMonthly = false;

    for (const item of items) {
      const price = parsePrice(item.price);
      const original = parsePrice(item.originalPrice);
      if (price === null && original === null) continue;
      const finalUnit = price ?? original ?? 0;
      const originalUnit = original ?? price ?? 0;
      const lineFinal = finalUnit * item.quantity;
      const lineOriginal = originalUnit * item.quantity;
      const monthly = isMonthly(item.price) || isMonthly(item.originalPrice);

      if (monthly) {
        monthlyOriginal += lineOriginal;
        monthlyFinal += lineFinal;
        hasMonthly = true;
      } else {
        oneTimeOriginal += lineOriginal;
        oneTimeFinal += lineFinal;
        hasOneTime = true;
      }
    }

    const savings =
      Math.max(0, oneTimeOriginal - oneTimeFinal) +
      Math.max(0, monthlyOriginal - monthlyFinal);
    return {
      oneTimeOriginal,
      oneTimeFinal,
      monthlyOriginal,
      monthlyFinal,
      hasOneTime,
      hasMonthly,
      savings,
    };
  }, [items]);

  const handleSave = () => {
    try {
      // Data is already persisted by BundleProvider under "selectedProducts".
      // Re-write current state explicitly to honor the "Save my system" action.
      window.localStorage.setItem("selectedProducts", JSON.stringify(items));
      setSaveMessage(
        items.length > 0 ? "System saved." : "No items to save yet.",
      );
      toast.success("Your shopping list has been saved successfully.");
    } catch {
      setSaveMessage("Could not save your system.");
      toast.error("Could not save your system.");
    }
    window.setTimeout(() => setSaveMessage(""), 2500);
  };

  const showOriginal =
    totals.hasOneTime && totals.oneTimeOriginal > totals.oneTimeFinal;
  const isEmpty = items.length === 0;

  const financingPill = (
    <span className="inline-flex h-[30px] w-[140px] shrink-0 items-center justify-center rounded-[4px] bg-primary text-[12px] font-medium leading-none text-white">
      as low as $19.19/mo
    </span>
  );

  const priceSummary = (
    <div className="flex items-center gap-3">
      {showOriginal ? (
        <span className="text-[16px] leading-none text-[#8f959d] line-through decoration-[#9aa0a6] sm:text-[18px] lg:text-[24px]">
          {formatMoney(totals.oneTimeOriginal)}
        </span>
      ) : null}
      <span className="text-[28px] font-bold leading-none tracking-[-0.03em] text-primary sm:text-[34px] lg:text-[52px]">
        {formatMoney(totals.oneTimeFinal)}
      </span>
    </div>
  );

  return (
    <section
      className="mt-6 rounded-[var(--radius-panel)] bg-panel-blue px-[var(--spacing-container-padding)] py-6 sm:px-8 sm:py-8 lg:px-[var(--spacing-summary-padding)] lg:py-10"
      aria-label="Your security system summary"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,var(--container-summary-list))_minmax(280px,1fr)] lg:items-start lg:gap-[var(--spacing-summary-column)]">
        <div className="min-w-0 max-w-[var(--container-summary-list)]">
          <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-text-heading sm:text-[32px] sm:leading-[1.12] lg:text-[36px] lg:leading-[1.1]">
            Your security system
          </h2>
          <p className="mt-2 text-[15px] leading-6 text-text-subtitle sm:text-[16px] sm:leading-7">
            Build a custom system and get it shipped free today.
          </p>

          <div className="mt-8">
            {isEmpty ? (
              <p className="rounded-[8px] border border-dashed border-divider-summary bg-white/60 px-4 py-6 text-[14px] text-text-muted">
                Your selected products will appear here. Choose items above to
                build your system.
              </p>
            ) : (
              <div className="space-y-7">
                {groups.map((group) => (
                  <div key={group.stepId}>
                    <div className="flex items-center gap-4">
                      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-section-label">
                        {group.label}
                      </span>
                      <div
                        className="h-px flex-1 bg-divider-summary"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-3">
                      {group.items.map((item) => (
                        <ReviewItem
                          key={item.key}
                          item={item}
                          onQuantityChange={(quantity) =>
                            setItemQuantity(
                              {
                                key: item.key,
                                stepId: item.stepId,
                                stepTitle: item.stepTitle,
                                productId: item.productId,
                                name: item.name,
                                image: item.image,
                                description: item.description,
                                originalPrice: item.originalPrice,
                                price: item.price,
                                discount: item.discount,
                                badge: item.badge,
                                variantId: item.variantId,
                                variantName: item.variantName,
                                features: item.features,
                              },
                              quantity,
                            )
                          }
                        />
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-3 pt-1 text-[16px] text-text-strong">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#20b79a]"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-7 w-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 7h11v8H3zM14 10h4l3 3v2h-7v-5z"
                      />
                      <circle cx="7.5" cy="17.5" r="1.5" />
                      <circle cx="17.5" cy="17.5" r="1.5" />
                    </svg>
                  </span>
                  <span>Free shipping</span>
                  <span className="ml-auto text-[16px] font-semibold text-success">
                    FREE
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 lg:ml-auto lg:w-full lg:max-w-[var(--button-checkout-width)] lg:pl-2 lg:pt-1">
          <div className="flex items-center justify-between gap-4 lg:justify-start">
            <img
              src={wyzeWarrantyPlus}
              alt="Wyze Warranty Plus"
              className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24 lg:h-28 lg:w-28"
            />
            <div className="hidden text-lg font-normal leading-[1.4] text-text-body lg:block">
              <p className="mb-4 text-xl font-bold text-text-strong">
                30-day hassle-free returns
              </p>
              <p>
                If you&apos;re not totally in love with the product, we will refund you
                100%.
              </p>
            </div>
            <div className="flex flex-col items-center justify-between gap-2 lg:hidden">
              {financingPill}
              {priceSummary}
            </div>
          </div>
          <div className="mt-10 hidden items-center justify-between gap-4 lg:flex">
            {financingPill}
            {priceSummary}
          </div>

          <p className="mt-4 text-center text-[14px] leading-5 font-medium text-success sm:text-[16px] sm:leading-6">
            {totals.savings > 0
              ? `Congrats! You’ve saved ${formatMoney(totals.savings)} on your system.`
              : "Build your system and see your savings here."}
          </p>

          <button
            type="button"
            onClick={() =>
              toast.success("You will be redirected to the payment page.")
            }
            className="mt-1 inline-flex h-[var(--button-checkout-height)] w-full items-center justify-center rounded-[4px] bg-primary px-6 text-[18px] font-semibold text-white transition-colors hover:bg-primary-soft"
          >
            Checkout
          </button>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={handleSave}
              className="text-[16px] leading-6 text-text-strong underline decoration-[#7f868f] underline-offset-[3px] transition-colors hover:text-primary"
            >
              Save my system for later
            </button>
            {saveMessage ? (
              <p
                className="mt-2 text-[12px] text-text-muted"
                aria-live="polite"
              >
                {saveMessage}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewPanel;
