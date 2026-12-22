// FEATURE: photos | OWNER: Alexander | STATUS: built
// True only when Postgres itself said no: a rule we raised (P0), bad data (22), a constraint (23) or
// a permission (42). A timeout or a lost connection proves nothing, because the change may have been
// saved, so the photos of such a report must stay.
export const wasRefused = (error: { code?: string }): boolean => /^(P0|22|23|42)[0-9A-Z]{3}$/.test(error.code ?? "");
