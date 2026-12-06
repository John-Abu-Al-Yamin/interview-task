export type StepId = "cameras" | "plans" | "sensors" | "protection";

export interface ProductVariant {
  id: string;
  name: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  image: string;
  price?: string;
  originalPrice?: string;
  discount?: string;
  badge?: string;
  description?: string;
  features?: string[];
  variants?: ProductVariant[];
}

export interface AccordionStep {
  id: StepId;
  stepNumber: number;
  totalSteps: number;
  label: string;
  title: string;
  icon: "camera" | "plan" | "sensor" | "shield";
  products: Product[];
}
