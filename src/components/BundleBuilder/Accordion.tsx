import type { AccordionStep } from "../../types";
import { useBundle, makeSelectionKey } from "../../context/BundleContext";
import AccordionHeader from "./AccordionHeader";
import ProductGrid from "./Products/ProductGrid";

interface AccordionProps {
  step: AccordionStep;
  isOpen: boolean;
  onToggle: () => void;
  nextButtonLabel?: string;
  onNext?: () => void;
}

const Accordion = ({ step, isOpen, onToggle, nextButtonLabel, onNext }: AccordionProps) => {
  const contentId = `accordion-panel-${step.id}`;
  const { quantities } = useBundle();

  const selectedCount = step.products.reduce((count, product) => {
    if (product.variants && product.variants.length > 0) {
      return (
        count +
        product.variants.filter(
          (variant) => (quantities[makeSelectionKey(step.id, product.id, variant.id)] ?? 0) > 0,
        ).length
      );
    }
    return count + ((quantities[makeSelectionKey(step.id, product.id)] ?? 0) > 0 ? 1 : 0);
  }, 0);

  return (
    <section
      className={`overflow-hidden rounded-panel border transition-colors duration-300 ${
        isOpen
          ? "border-border-panel bg-panel-blue"
          : "border-transparent bg-white"
      }`}
    >
      <AccordionHeader
        label={step.label}
        title={step.title}
        icon={step.icon}
        isOpen={isOpen}
        onToggle={onToggle}
        controlsId={contentId}
        selectedCount={selectedCount}
      />

      <div
        id={contentId}
        role="region"
        aria-label={step.title}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border-panel-inner px-5 pb-6 pt-5 sm:px-6 sm:pb-7">
            <p className="mb-4 text-xs-plus leading-5 text-text-body">
              {step.id === "cameras" && "Pick the cameras that fit your home. Mix and match any models."}
              {step.id === "plans" && "Choose the subscription that gives you the right level of coverage."}
              {step.id === "sensors" && "Add sensors to detect entry, motion, and emergencies around your home."}
              {step.id === "protection" && "Round out your setup with accessories and extra protection."}
            </p>
            <ProductGrid products={step.products} stepId={step.id} stepTitle={step.title} />
            {nextButtonLabel && onNext ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={onNext}
                  className="h-9 w-44 max-w-full rounded-lg border border-primary bg-transparent text-xs font-medium text-primary transition-colors duration-200 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:h-10 sm:w-56 sm:text-sm"
                >
                  {nextButtonLabel}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Accordion;
