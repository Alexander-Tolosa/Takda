// FEATURE: ai | OWNER: Alexander | STATUS: skeleton
// The rule score is the floor. AI may only raise it for a hazard with confidence 0.8 or higher.
// Open question: the rule scores are not defined yet.
import { notImplemented } from "../notImplemented";
import type { ReportCategory } from "../schemas/report";

export const ruleUrgency: (category: ReportCategory) => number = () => notImplemented("ai");
