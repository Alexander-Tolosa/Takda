// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// Turns rows into CSV for a spreadsheet. Pure, so it is tested without a server.

// A cell that starts with = + - @ (or a tab or carriage return) can run as a formula when the file
// is opened in a spreadsheet. Resident notes are untrusted text, so such a cell gets a leading
// apostrophe, which spreadsheets show as plain text.
export function csvCell(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function toCsv(header: readonly string[], rows: readonly (readonly (string | number | null)[])[]): string {
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
