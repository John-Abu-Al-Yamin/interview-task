import { useState } from "react";
import stepsData from "../../data/products.json";
import type { AccordionStep, StepId } from "../../types";
import Accordion from "./Accordion";

const steps = stepsData as AccordionStep[];

const BundleBuilder = () => {
  const [openSteps, setOpenSteps] = useState<Record<StepId, boolean>>({
    cameras: true,
    plans: false,
    sensors: false,
    protection: false,
  });

  const handleToggle = (id: StepId) => {
    setOpenSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      {/* <header className="mb-8 max-w-3xl">
        <p className="text-[12px] font-semibold tracking-[0.14em] text-primary uppercase">
          Build your bundle
        </p>
        <h1 className="mt-3 text-[32px] font-bold leading-tight tracking-[-0.02em] text-text-heading sm:text-[40px]">
          Create your perfect home security setup
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-text-body">
          Choose cameras, a monitoring plan, sensors, and extra protection. Open any step at any
          time to compare options.
        </p>
      </header> */}

      <div className="overflow-hidden rounded-[12px] border border-[#d9dde2] bg-white">
        {steps.map((step, index) => (
          <div key={step.id}>
            <Accordion
              step={step}
              isOpen={openSteps[step.id]}
              onToggle={() => handleToggle(step.id)}
            />
            {index < steps.length - 1 ? (
              <div className="mx-5 border-t border-[#d7dadd] sm:mx-6" aria-hidden="true" />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BundleBuilder;
