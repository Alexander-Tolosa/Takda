"use client";
// FEATURE: barangay-filter | OWNER: Nizon | STATUS: built
import { Select } from "./Select";
import { useT } from "@/lib/i18n/client";

// A plain GET form, so it works without JavaScript and the choice lives in the address. With
// JavaScript the choice applies as soon as it changes; Apply stays for older computers.
export function BarangayFilter({
  barangays,
  selected,
  keep,
}: {
  barangays: { id: string; name: string }[];
  selected: string | undefined;
  keep: Record<string, string | undefined>;
}) {
  const t = useT();
  return (
    <form method="get" className="flex min-w-0 flex-1 items-center gap-2">
      {Object.entries(keep).map(([name, value]) =>
        value ? <input key={name} type="hidden" name={name} value={value} /> : null,
      )}
      <div className="min-w-0 flex-1">
        <label htmlFor="barangay" className="sr-only">
          {t("board.filter.barangay")}
        </label>
        <Select id="barangay" name="barangay" defaultValue={selected ?? ""} className="font-semibold" onChange={(event) => event.currentTarget.form?.requestSubmit()}>
          <option value="">{t("board.filter.all")}</option>
          {barangays.map((barangay) => (
            <option key={barangay.id} value={barangay.id}>
              {barangay.name}
            </option>
          ))}
        </Select>
      </div>
      {/* With JavaScript the choice applies on change, so Apply only shows on setups without it. */}
      <noscript>
        <button type="submit" className="btn btn-quiet">
          {t("board.filter.apply")}
        </button>
      </noscript>
    </form>
  );
}
