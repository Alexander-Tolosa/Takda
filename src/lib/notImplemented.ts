// Skeleton code calls this, so an unbuilt feature fails loudly instead of pretending to work.
export function notImplemented(feature: string): never {
  throw new Error(`Not built yet: ${feature}. See docs/FEATURES.md.`);
}
