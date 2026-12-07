import { useState } from "react";
import type { Product, StepId } from "../../../types";
import { makeSelectionKey, useBundle, type CartItemInput } from "../../../context/BundleContext";
import { resolveProductImage } from "../imageMap";

interface ProductCardProps {
  product: Product;
  stepId: StepId;
  stepTitle: string;
}

const ProductCard = ({ product, stepId, stepTitle }: ProductCardProps) => {
  const { getQuantity, setItemQuantity } = useBundle();
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id ?? "default",
  );
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  const activeKey = hasVariants ? selectedVariantId : "default";
  const selectionKey = makeSelectionKey(stepId, product.id, activeKey);
  const currentQty = getQuantity(selectionKey);
  const isSelected = currentQty > 0;

  const selectedVariant = hasVariants
    ? product.variants?.find((v) => v.id === selectedVariantId) ?? product.variants?.[0]
    : undefined;

  const displayImageName = selectedVariant?.image ?? product.image;
  const displayImage = resolveProductImage(displayImageName);
  const description = product.description ?? "";
  const canToggleDescription = description.length > 90;

  const setQty = (next: number) => {
    const item: CartItemInput = {
      key: selectionKey,
      stepId,
      stepTitle,
      productId: product.id,
      name: product.name,
      image: displayImageName,
      description: product.description ?? "",
      originalPrice: product.originalPrice ?? "",
      price: product.price ?? "",
      discount: product.discount ?? "",
      badge: product.badge ?? "",
      variantId: hasVariants ? activeKey : "",
      variantName: selectedVariant?.name ?? "",
      features: product.features ?? [],
    };
    setItemQuantity(item, next);
  };

  return (
    <article
      className={`flex min-w-0 w-full flex-col self-start rounded-[10px] border bg-white p-4 box-border transition-[border-color,box-shadow] duration-200 ${
        isSelected
          ? "border-primary shadow-[0_0_0_1px_rgba(78,47,210,0.28)]"
          : "border-[#d9dce2] shadow-[0_1px_2px_rgba(11,13,16,0.04)]"
      }`}
    >
      <div className="relative flex aspect-[4/3.2] w-full shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[#f6f7f9] md:aspect-[4/3.7]">
        {product.discount ? (
          <span className="absolute left-3 top-3 z-10 inline-flex max-w-[calc(100%-1.5rem)] items-center rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold leading-none tracking-[0.01em] text-white">
            <span className="truncate">{product.discount.trim()}</span>
          </span>
        ) : null}
        {displayImage ? (
          <img
            src={displayImage}
            alt={selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name}
            loading="lazy"
            className="block h-full max-h-full w-full max-w-full object-contain p-6 md:p-5"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-4 text-center text-sm text-text-muted">
            Image unavailable
          </div>
        )}
      </div>

      <div className="mt-4 flex min-w-0 flex-1 flex-col">
        <h3 className="min-h-[44px] break-words text-[18px] font-semibold leading-[1.25] tracking-[-0.01em] text-text-heading [overflow-wrap:anywhere]">
          {product.name}
        </h3>

        {description ? (
          <div className="min-w-0 mt-2">
            <p
              className={`break-words text-[13px] leading-[1.55] text-text-body [overflow-wrap:anywhere] ${
                isDescriptionExpanded ? "" : "line-clamp-3 min-h-[60px]"
              }`}
            >
              {description}
            </p>
            <div className="mt-1 min-h-[20px]">
              {canToggleDescription ? (
                <button
                  type="button"
                  onClick={() => setIsDescriptionExpanded((v) => !v)}
                  className="inline-flex max-w-full text-[13px] font-medium leading-[1.55] text-primary underline decoration-primary underline-offset-2 transition-colors hover:text-primary-soft"
                  aria-expanded={isDescriptionExpanded}
                >
                  {isDescriptionExpanded ? "Show Less" : "Learn More"}
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="mt-2 min-h-[80px]" aria-hidden="true" />
        )}

        {hasVariants ? (
          <div className="mt-4 min-w-0">
            <div className="flex flex-nowrap items-stretch gap-1" role="radiogroup" aria-label={`${product.name} color`}>
              {product.variants!.map((variant) => {
                const isActive = variant.id === selectedVariantId;
                const variantImage = resolveProductImage(variant.image);
                const variantQty = getQuantity(makeSelectionKey(stepId, product.id, variant.id));
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    aria-label={`${variant.name}${variantQty > 0 ? `, quantity ${variantQty}` : ""}`}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`flex min-w-0 flex-1 basis-0 items-center justify-center gap-1 rounded-[6px] border px-1 py-1.5 text-left transition-colors duration-150 ${
                      isActive
                        ? "border-primary bg-[#f6f4ff] text-text-heading shadow-[inset_0_0_0_1px_rgba(78,47,210,0.18)]"
                        : "border-[#d6d9df] bg-white text-text-body hover:border-[#bfc4cd]"
                    }`}
                  >
                    <span className="flex h-[20px] w-[20px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-[#f6f7f9]">
                      {variantImage ? (
                        <img
                          src={variantImage}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className="block h-full w-full max-w-full object-contain p-px"
                        />
                      ) : (
                        <span className="h-3 w-3 rounded-full bg-[#d1d5db]" aria-hidden="true" />
                      )}
                    </span>
                    <span className="whitespace-nowrap text-[11px] font-medium leading-none tracking-[-0.01em] text-inherit">
                      {variant.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-4 min-h-[38px]" aria-hidden="true" />
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-5">
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setQty(currentQty - 1)}
              disabled={currentQty === 0}
              aria-label={`Decrease quantity of ${selectedVariant ? `${product.name} ${selectedVariant.name}` : product.name}`}
              className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[4px] border border-[#d5d8de] bg-white text-[18px] leading-none text-text-heading transition-colors hover:border-[#b9bec8] hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:border-[#e3e5e9] disabled:bg-[#fbfbfc] disabled:text-[#c2c6ce]"
            >
              <span aria-hidden="true" className="-mt-px">−</span>
            </button>
            <span
              className="flex h-[30px] min-w-[34px] items-center justify-center px-1 text-[14px] font-medium leading-none tabular-nums text-text-heading"
              aria-live="polite"
              aria-label="Quantity"
            >
              {currentQty}
            </span>
            <button
              type="button"
              onClick={() => setQty(currentQty + 1)}
              aria-label={`Increase quantity of ${selectedVariant ? `${product.name} ${selectedVariant.name}` : product.name}`}
              className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[4px] border border-[#d5d8de] bg-white text-[18px] leading-none text-text-heading transition-colors hover:border-[#b9bec8] hover:bg-[#fafafa]"
            >
              <span aria-hidden="true" className="-mt-px">+</span>
            </button>
          </div>

          <div className="flex min-w-0 flex-wrap items-baseline justify-end gap-x-2 gap-y-1 text-right">
            {product.originalPrice ? (
              <span className="whitespace-nowrap text-[13px] leading-none text-[#8c9098] line-through decoration-[#9a9ea6]">
                {product.originalPrice}
              </span>
            ) : null}
            {product.price ? (
              <span className="whitespace-nowrap text-[18px] font-semibold leading-none tracking-[-0.01em] text-text-heading">
                {product.price}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
