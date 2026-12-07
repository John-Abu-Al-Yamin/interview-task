import type { CartItem } from "../context/BundleContext";
import { resolveProductImage } from "../components/BundleBuilder/imageMap";

interface ReviewItemProps {
  item: CartItem;
  onQuantityChange: (quantity: number) => void;
}

function parsePrice(value: string): number | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "free") return 0;
  const match = normalized.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

function displayPrice(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.toLowerCase() === "free") return "FREE";
  return trimmed;
}

function isMonthly(value: string): boolean {
  return /\/mo/i.test(value);
}

const ReviewItem = ({ item, onQuantityChange }: ReviewItemProps) => {
  const image = resolveProductImage(item.image);
  const unitPrice = parsePrice(item.price);
  const unitOriginal = parsePrice(item.originalPrice);
  const hasDiscount =
    unitOriginal !== null && unitPrice !== null && unitOriginal > unitPrice;
  const linePrice = unitPrice !== null ? unitPrice * item.quantity : null;
  const lineOriginal = unitOriginal !== null ? unitOriginal * item.quantity : null;
  const monthly = isMonthly(item.price) || isMonthly(item.originalPrice);
  const showFree = item.price.trim().toLowerCase() === "free";

  const nameParts = item.name === "Cam Unlimited" ? ["Cam ", "Unlimited"] : null;

  return (
    <div className="flex items-start gap-3 py-2 sm:items-center">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-white">
        {image ? (
          <img
            src={image}
            alt={item.variantName ? `${item.name} ${item.variantName}` : item.name}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-[#eef1f5]" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <p className="min-w-0 flex-1 truncate text-[15px] leading-6 text-text-strong sm:text-[16px]">
            {nameParts ? (
              <>
                <span>{nameParts[0]}</span>
                <span className="text-primary">{nameParts[1]}</span>
              </>
            ) : (
              item.name
            )}
            {item.variantName ? (
              <span className="text-text-muted"> ({item.variantName})</span>
            ) : null}
          </p>

          <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end sm:gap-4">
            <div className="flex items-center gap-2 text-[#6f7680]">
              <button
                type="button"
                onClick={() => onQuantityChange(item.quantity - 1)}
                aria-label={`Decrease quantity of ${item.name}`}
                className="flex h-5 w-5 items-center justify-center text-[16px] leading-none transition-colors hover:text-text-heading"
              >
                <span aria-hidden="true">−</span>
              </button>
              <span className="min-w-[12px] text-center text-[14px] leading-none tabular-nums text-[#5f6670]">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => onQuantityChange(item.quantity + 1)}
                aria-label={`Increase quantity of ${item.name}`}
                className="flex h-5 w-5 items-center justify-center text-[16px] leading-none transition-colors hover:text-text-heading"
              >
                <span aria-hidden="true">+</span>
              </button>
            </div>

            <div className="flex min-w-[96px] items-baseline justify-end gap-2 text-right sm:min-w-[132px] sm:gap-3">
              {hasDiscount && lineOriginal !== null ? (
                <span className="text-[13px] leading-none text-[#8f959d] line-through decoration-[#9aa0a6] sm:text-[14px]">
                  {formatMoney(lineOriginal)}
                  {monthly ? "/mo" : ""}
                </span>
              ) : null}
              {showFree ? (
                <span className="text-[15px] font-semibold leading-none text-primary sm:text-[16px]">FREE</span>
              ) : linePrice !== null ? (
                <span className={`text-[15px] font-semibold leading-none sm:text-[16px] ${hasDiscount || item.name === "Cam Unlimited" ? "text-primary" : "text-text-heading"}`}>
                  {formatMoney(linePrice)}
                  {monthly ? "/mo" : ""}
                </span>
              ) : (
                <span className="text-[15px] font-semibold leading-none text-text-heading sm:text-[16px]">
                  {displayPrice(item.price)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewItem;
