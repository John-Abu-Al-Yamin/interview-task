import type { Product, StepId } from "../../../types";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  stepId: StepId;
  stepTitle: string;
}

const ProductGrid = ({ products, stepId, stepTitle }: ProductGridProps) => {
  if (products.length === 0) {
    return (
      <p className="rounded-[8px] border border-dashed border-chip-border bg-white/70 px-4 py-6 text-sm text-text-muted">
        No products available for this step.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} stepId={stepId} stepTitle={stepTitle} />
      ))}
    </div>
  );
};

export default ProductGrid;
