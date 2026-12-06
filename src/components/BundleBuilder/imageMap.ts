const images = import.meta.glob("../../images/image/*", {
  eager: true,
  import: "default",
}) as Record<string, string>;

export function resolveProductImage(fileName: string): string {
  const entry = Object.entries(images).find(([path]) =>
    path.endsWith(`/${fileName}`)
  );
  return entry?.[1] ?? "";
}
