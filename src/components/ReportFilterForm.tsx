// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { T } from "@/lib/i18n/server";
import type { ReportFilters } from "@/lib/rules/reportFilter";
import { ReportCategory, ReportStatus } from "@/lib/schemas/report";
import { STATUS_LABEL_KEY } from "./StatusStamp";

// A plain GET form, so it works without JavaScript and the filters live in the address.
// "keep" carries values (such as the tab) that the form must not lose.
export function ReportFilterForm({
  t,
  filters,
  barangays,
  keep,
  action,
  clearHref,
  showStatus = true,
}: {
  t: T;
  filters: ReportFilters;
  // Null for barangay staff, who only ever see their own barangay.
  barangays: { id: string; name: string }[] | null;
  keep: Record<string, string | undefined>;
  action: string;
  clearHref: string;
  showStatus?: boolean;
}) {
  return (
    <form method="get" action={action} aria-label={t("filter.title")} className="grid gap-3 border-y-2 border-ink py-4 sm:grid-cols-2 lg:grid-cols-4">
      {Object.entries(keep).map(([name, value]) => (value ? <input key={name} type="hidden" name={name} value={value} /> : null))}
      {showStatus ? (
        <div>
          <label htmlFor="f-status" className="label">{t("filter.status")}</label>
          <select id="f-status" name="status" defaultValue={filters.status ?? ""} className="field">
            <option value="">{t("filter.any")}</option>
            {ReportStatus.options.map((status) => (
              <option key={status} value={status}>{t(STATUS_LABEL_KEY[status])}</option>
            ))}
          </select>
        </div>
      ) : null}
      <div>
        <label htmlFor="f-category" className="label">{t("filter.category")}</label>
        <select id="f-category" name="category" defaultValue={filters.category ?? ""} className="field">
          <option value="">{t("filter.any")}</option>
          {ReportCategory.options.map((category) => (
            <option key={category} value={category}>{t(`category.${category}`)}</option>
          ))}
        </select>
      </div>
      {barangays ? (
        <div>
          <label htmlFor="f-barangay" className="label">{t("board.filter.barangay")}</label>
          <select id="f-barangay" name="barangay" defaultValue={filters.barangayId ?? ""} className="field">
            <option value="">{t("filter.any")}</option>
            {barangays.map((barangay) => (
              <option key={barangay.id} value={barangay.id}>{barangay.name}</option>
            ))}
          </select>
        </div>
      ) : null}
      <div>
        <label htmlFor="f-sort" className="label">{t("filter.sort")}</label>
        <select id="f-sort" name="sort" defaultValue={filters.newestFirst ? "newest" : "oldest"} className="field">
          <option value="oldest">{t("filter.sort.oldest")}</option>
          <option value="newest">{t("filter.sort.newest")}</option>
        </select>
      </div>
      <div className="sm:col-span-2 lg:col-span-2">
        <label htmlFor="f-q" className="label">{t("filter.search")}</label>
        <input id="f-q" name="q" type="search" maxLength={80} defaultValue={filters.q ?? ""} className="field" />
      </div>
      <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-2">
        <button type="submit" className="btn btn-primary">{t("filter.apply")}</button>
        <a href={clearHref} className="btn btn-quiet">{t("filter.clear")}</a>
      </div>
    </form>
  );
}
