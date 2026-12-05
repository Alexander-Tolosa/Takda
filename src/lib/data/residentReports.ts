// FEATURE: resident-dashboard | OWNER: Nizon | STATUS: built
// Server only. The reports table has no public access, so this uses the service role and filters
// by the hashed device id. The hash itself is never returned (CLAUDE.md rule 5).
import { z } from "zod";
import { sortBoard } from "../rules/board";
import { BoardReport } from "../schemas/report";
import { createAdminClient, createPublicClient } from "../supabase/server";

// Reports filed from one phone, each shown once as the open report it joined.
export async function listByDevice(deviceHash: string): Promise<BoardReport[]> {
  const mine = await createAdminClient().from("reports").select("id, duplicate_of").eq("device_hash", deviceHash);
  if (mine.error) throw new Error(`Could not read your reports: ${mine.error.message}`);
  const ids = [...new Set((mine.data ?? []).map((row) => row.duplicate_of ?? row.id))];
  if (ids.length === 0) return [];
  const board = await createPublicClient().from("public_board").select("*").in("id", ids);
  if (board.error) throw new Error(`Could not read your reports: ${board.error.message}`);
  return sortBoard(z.array(BoardReport).parse(board.data ?? []));
}
