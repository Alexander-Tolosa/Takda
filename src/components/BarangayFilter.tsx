"use client";
// FEATURE: barangay-filter | OWNER: Nizon | STATUS: built (demo data)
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
    <form method="get" className="flex flex-1 basis-60 flex-wrap items-end gap-2">
      {Object.entries(keep).map(([name, value]) =>
        value ? <input key={name} type="hidden" name={name} value={value} /> : null,
      )}
      <div className="min-w-48 flex-1">
        <label htmlFor="barangay" className="label">
          {t("board.filter.barangay")}
        </label>
        <select
          id="barangay"
          name="barangay"
          defaultValue={selected ?? ""}
          className="field"
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
        >
          <option value="">{t("board.filter.all")}</option>
          {barangays.map((barangay) => (
            <option key={barangay.id} value={barangay.id}>
              {barangay.name}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-quiet">
        {t("board.filter.apply")}
      </button>
    </form>
  );
}
