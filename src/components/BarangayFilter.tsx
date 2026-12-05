"use client";
// FEATURE: barangay-filter | OWNER: Nizon | STATUS: built (demo data)
import { ChevronDown } from "lucide-react";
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
      <div className="relative min-w-0 max-w-xs">
        <label htmlFor="barangay" className="sr-only">
          {t("board.filter.barangay")}
        </label>
        <select
          id="barangay"
          name="barangay"
          defaultValue={selected ?? ""}
          className="min-h-11 w-full cursor-pointer appearance-none truncate bg-transparent pr-7 font-semibold text-river underline underline-offset-4"
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
        >
          <option value="">{t("board.filter.all")}</option>
          {barangays.map((barangay) => (
            <option key={barangay.id} value={barangay.id}>
              {barangay.name}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" size={18} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-river" />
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
