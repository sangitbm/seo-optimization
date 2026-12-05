import "server-only";
import { unstable_rethrow } from "next/navigation";
import { requireAdmin } from "./auth";
import { StoreError } from "./store";

/**
 * Load data for an admin page: checks the session first (layouts don't
 * re-run on every navigation, so pages check too), then turns failures into
 * a readable message. Next.js's own control-flow errors are re-thrown.
 */
export async function load<T>(fn: () => Promise<T>): Promise<{ data: T; error: null } | { data: null; error: string }> {
  await requireAdmin();
  try {
    return { data: await fn(), error: null };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof StoreError) return { data: null, error: e.message };
    console.error("[admin load]", e);
    return { data: null, error: "Unexpected error. Check the server logs." };
  }
}
