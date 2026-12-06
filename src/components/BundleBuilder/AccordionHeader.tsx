import type { ReactNode } from "react";

type IconName = "camera" | "plan" | "sensor" | "shield";

interface AccordionHeaderProps {
  label: string;
  title: string;
  icon: IconName;
  isOpen: boolean;
  onToggle: () => void;
  controlsId: string;
  selectedCount: number;
}

const icons: Record<IconName, ReactNode> = {
  camera: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z" />
      <rect x="3" y="6" width="12" height="12" rx="2.5" />
      <circle cx="9" cy="12" r="2" />
    </svg>
  ),
  plan: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 4h7l4 4v10a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 4v4h4" />
    </svg>
  ),
  sensor: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3M4.93 4.93l2.12 2.12m9.9 9.9 2.12 2.12M3 12h3m12 0h3M4.93 19.07l2.12-2.12m9.9-9.9 2.12-2.12" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.5-2.99 7.74-7 9-4.01-1.26-7-4.5-7-9V6l7-3z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
    </svg>
  ),
};

const AccordionHeader = ({
  label,
  title,
  icon,
  isOpen,
  onToggle,
  controlsId,
  selectedCount,
}: AccordionHeaderProps) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls={controlsId}
      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-text-muted uppercase">
          {label}
        </p>
        <div className="mt-2 flex min-w-0 items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
              isOpen
                ? "border-primary/20 bg-primary/10 text-primary"
                : "border-chip-border bg-white text-text-muted"
            }`}
          >
            {icons[icon]}
          </span>
          <h2 className="min-w-0 text-[20px] font-semibold leading-tight text-text-heading sm:text-[24px]">
            {title}
          </h2>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        {selectedCount > 0 ? (
          <span
            className="inline-flex items-center rounded-full bg-primary/8 px-2.5 py-1 text-[12px] font-medium leading-none text-primary"
            aria-label={`${selectedCount} selected`}
          >
            {selectedCount} selected
          </span>
        ) : null}
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-heading transition-transform duration-300 ease-out ${
            isOpen ? "rotate-180 bg-primary/10 text-primary" : "rotate-0 bg-transparent"
          }`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
    </button>
  );
};

export default AccordionHeader;
