// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// The search box sends a name. Only a whole name counts, so a half-typed one never picks for us.
export function findBarangayByName<B extends { name: string }>(barangays: readonly B[], typed: string): B | undefined {
  const wanted = typed.trim().toLowerCase();
  return barangays.find((barangay) => barangay.name.toLowerCase() === wanted);
}
