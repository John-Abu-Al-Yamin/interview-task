# PROJECT CONTEXT — Security Bundle Builder

## 1. Project Overview

Security Bundle Builder is a React-based e-commerce application that allows customers to build a customized home security system by selecting different security products.

The application provides a multi-step product selection experience with a live review panel that updates automatically whenever the customer changes their configuration.

The main goal is to recreate the provided Figma design as accurately as possible while delivering a functional, maintainable, and production-quality React application.

### Main Features

- Multi-step product selection.
- Product cards generated dynamically from JSON data.
- Product variant selection.
- Independent quantities for each product variant.
- Live bundle review panel.
- Automatic price and discount calculations.
- Pre-populated initial configuration.
- Save and restore bundle configuration.
- Checkout confirmation.

---

## 2. Project References

### Figma Design

https://www.figma.com/design/JYf61etQVqeseX7oY5alGz/Frontend-Test-Figma?node-id=68-8088

### Variant Selector Requirements

https://app.notion.com/The-variant-selector-3809ca8db0d780bcbe9eed2ddd62b9d7

The Figma design is the primary visual reference for the application's layout, spacing, typography, colors, and component appearance.

---

## 3. Application Structure

The application consists of two main sections.

### 3.1 Bundle Builder

The left section contains a vertical accordion with four product selection steps.

#### Step 1 — Choose Your Cameras

Allows customers to browse and select available security cameras.

#### Step 2 — Choose Your Plan

Allows customers to select a subscription plan.

#### Step 3 — Choose Your Sensors

Allows customers to select security sensors.

#### Step 4 — Add Extra Protection

Allows customers to select additional protection products and accessories.

### Accordion Behavior

- Step 1 is expanded by default.
- Customers can expand or collapse accordion steps.
- Only the currently expanded step displays its content.
- Each step has a Next button.
- Clicking Next advances to the following step.
- Accordion headers display the step number, total steps, icon, title, selected-product count, and chevron.
- Expanded steps use an upward chevron.
- Collapsed steps use a downward chevron.

The selected-product counter represents the number of distinct selected products, not their combined quantities.

For example, selecting two different cameras with quantities of 2 and 3 should display a selected-product count of 2.

### 3.2 Review Panel

The right section displays a live summary of the customer's security system.

Panel title:

**Your security system**

Products are grouped into four categories:

- Cameras
- Sensors
- Accessories
- Plan

Each selected product line displays:

- Product thumbnail.
- Product name.
- Quantity stepper.
- Current price.

The panel also includes:

- Shipping information.
- Satisfaction guarantee.
- Financing information.
- Total price.
- Original price with strikethrough.
- Total savings.
- Checkout button.
- Save my system for later link.

The Review Panel must update immediately whenever a product, variant, or quantity changes.

The checkout functionality does not require payment integration. Display a confirmation message when the customer clicks Checkout.

---

## 4. Product Cards

Product cards are reusable UI components responsible for displaying product information and selection controls.

All product information must come from local JSON data.

A product card may contain:

- Discount badge.
- Product image.
- Product title.
- Short description.
- Learn More link.
- Variant selector.
- Quantity stepper.
- Original price.
- Current price.

Not every product has all these properties.

### Product Card Behavior

- Products with variants display a variant selector.
- Products without variants do not display a variant selector.
- Products with quantity greater than zero display their selected state.
- Products with quantity equal to zero display their unselected state.
- Product information must be rendered dynamically.
- Individual product cards must not be hardcoded separately.

The same reusable components should support different product types and configurations.

---

## 5. Variant Selection and Quantity Management

Variant selection is a critical business requirement.

Some products have multiple variants, such as different colors.

Every variant must maintain its own independent quantity.

### Example

Consider a camera with two variants:

- Red Camera
- Blue Camera

Expected behavior:

1. Select the Red variant.
2. Increase its quantity to 2.
3. Switch to the Blue variant.
4. The quantity stepper displays 0.
5. Increase the Blue variant quantity to 1.
6. The Review Panel displays two separate items:

   - Red Camera × 2
   - Blue Camera × 1

### Important Rules

- Every variant has an independent quantity.
- Switching variants must never reset another variant's quantity.
- The product card quantity stepper controls only the currently selected variant.
- The Review Panel displays every variant with a quantity greater than zero.
- Each selected variant appears as a separate review line.
- Changing the active variant must not remove previously selected variants.

Products without variants use a single quantity value associated with their product ID.

### Quantity Key Strategy

Use stable identifiers to distinguish product quantities from variant quantities.

For example:

- Products without variants use their product ID.
- Products with variants use a unique product-and-variant identifier.

This ensures that each selection maintains its own quantity.

---

## 6. State Management

The application must use centralized and predictable state management.

React useState or useReducer can be used depending on the complexity of the implementation.

Keep product definitions separate from customer selections.

The configuration state should support:

- Product quantities.
- Variant quantities.
- Currently selected variant for each product.
- Expanded accordion step.
- Initial configuration.
- Saving and restoring configurations.

Both quantity steppers, in the product cards and Review Panel, must update the same underlying configuration state.

Avoid duplicated state.

### Derived Values

The following values should be calculated from the configuration state:

- Selected products.
- Selected variants.
- Selected-product counts.
- Review Panel items.
- Subtotal.
- Original total.
- Total savings.
- Final total.

Calculated values should not be stored in separate state when they can be derived from existing configuration data.

---

## 7. JSON Data Architecture

The application must follow a data-driven architecture.

Product definitions and initial customer selections must be stored separately in local JSON files.

Suggested structure:

    src/
      data/
        products.json
        initialConfiguration.json

### Product Data

Each product may contain:

- id
- category
- name
- description
- image
- price
- compareAtPrice
- discountBadge
- learnMoreUrl
- variants
- defaultVariant
- displayOrder

### Variant Data

Each variant may contain:

- id
- name
- color
- image

The data architecture must support:

1. Products with multiple variants.
2. Products without variants.
3. Products with discount badges.
4. Products without discount badges.
5. Products with different pricing information.

Product definitions must remain independent of customer configuration.

---

## 8. Initial Configuration

The application must load with an initial configuration that matches the provided Figma reference.

The initial Review Panel must contain pre-selected:

- Sensors.
- Accessories.
- Subscription plan.

These products are already selected in the reference design, even if the corresponding view does not provide add-controls.

The Review Panel must not start empty.

The initial configuration must be defined separately from product definitions in:

    src/data/initialConfiguration.json

The initial state should populate the Review Panel immediately when the application loads.

---

## 9. Pricing and Calculations

The application must calculate pricing dynamically using the selected products and their quantities.

The pricing system should support:

- Current product prices.
- Original product prices.
- Product quantities.
- Total subtotal.
- Original total.
- Total savings.
- Final bundle price.

The Review Panel must reflect all pricing changes immediately.

Products without a compare-at price should not display an artificial original price or discount.

---

## 10. Saving and Restoring Configurations

The application should support saving the current bundle configuration and restoring it later.

The saved configuration should preserve:

- Selected products.
- Selected variants.
- Independent quantities.

Restoring a configuration must update the product selection interface and Review Panel consistently.

A backend is not required for this functionality unless needed by the existing implementation.

---

## 11. Design and User Experience

The application should closely reproduce the provided Figma reference.

Important design considerations:

- Accurate layout and proportions.
- Consistent spacing.
- Typography hierarchy.
- Color consistency.
- Product image sizing.
- Card borders and corner radiuses.
- Buttons and interactive states.
- Accordion transitions.
- Quantity stepper appearance.
- Review Panel alignment.
- Responsive behavior.

The desktop experience uses a two-column layout.

The application should also remain usable on smaller screens, with an appropriate responsive layout.

Visual accuracy is an important part of the project evaluation.

---

## 12. Functional Requirements Summary

The completed application must support:

1. Four-step accordion navigation.
2. Product selection and deselection.
3. Dynamic product cards.
4. Variant selection.
5. Independent quantity management for each variant.
6. Quantity updates from both product cards and Review Panel.
7. Live Review Panel updates.
8. Product categorization.
9. Dynamic price calculations.
10. Original price and savings display.
11. Initial pre-populated configuration.
12. Saving and restoring configurations.
13. Checkout confirmation.
14. Responsive interface.

---

## 13. Development Objective

Build a clean, reusable, maintainable, and production-quality React application.

Prioritize:

- Reusable components.
- Separation of concerns.
- Centralized state management.
- Data-driven rendering.
- Consistent product and variant identifiers.
- Accurate calculations.
- Reliable user interactions.
- Visual consistency with Figma.

The final result should feel like a real e-commerce product configuration experience rather than a static design reproduction.

---

## 14. Important Project Rules

- Treat this document as the primary functional reference.
- Use the Figma design as the primary visual reference.
- Keep product information in JSON files.
- Do not hardcode individual product cards.
- Do not duplicate quantity state.
- Never reset quantities when switching variants.
- Keep all selected variants visible in the Review Panel.
- Do not initialize the Review Panel as empty.
- Ensure all displayed prices are calculated from actual product data.
- Maintain a clear separation between product data, application state, and UI components.