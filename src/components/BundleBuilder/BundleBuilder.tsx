import {useState} from "react";
import stepsData from "../../data/products.json";
import type {AccordionStep, StepId} from "../../types";
import Accordion from "./Accordion";
import ReviewPanel from "../../review/ReviewPanel";

const steps = stepsData as AccordionStep[];

const nextStepById: Partial<Record<StepId, StepId>> = {
  cameras: "plans",
  plans: "sensors",
  sensors: "protection",
};

const nextButtonLabelById: Partial<Record<StepId, string>> = {
  cameras: "Next: Choose your plan",
  plans: "Next: Choose your sensor",
  sensors: "Next: Choose your protection",
};

const BundleBuilder = () => {
  const [openSteps, setOpenSteps] = useState<Record<StepId, boolean>>({
    cameras: true,
    plans: false,
    sensors: false,
    protection: false,
  });

  const handleToggle = (id: StepId) => {
    setOpenSteps((prev) => ({...prev, [id]: !prev[id]}));
  };

  const openStep = (id: StepId) => {
    setOpenSteps((prev) => (prev[id] ? prev : {...prev, [id]: true}));
  };

  return (
    <div className="">
      <div className="overflow-hidden rounded-xl border border-border-shell bg-white">
        {steps.map((step, index) => {
          const nextStepId = nextStepById[step.id];
          return (
            <div key={step.id}>
              <Accordion
                step={step}
                isOpen={openSteps[step.id]}
                onToggle={() => handleToggle(step.id)}
                nextButtonLabel={nextButtonLabelById[step.id]}
                onNext={nextStepId ? () => openStep(nextStepId) : undefined}
              />
              {index < steps.length - 1 ? (
                <div
                  className="mx-5 border-t border-border-divider sm:mx-6"
                  aria-hidden="true"
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <ReviewPanel />
    </div>
  );
};

export default BundleBuilder;
