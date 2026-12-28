import { isAdmin } from "@/lib/admin/auth";
import { getAllTools } from "@/lib/live-tools";
import { toolsSignature } from "@/lib/tools-signature";

/**
 * The tools as the public site shows them. /admin/tools asks for this after a
 * save, to tell when the change is live.
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!(await isAdmin())) return Response.json({ error: "Not logged in" }, { status: 401, headers });
  return Response.json({ signature: toolsSignature(await getAllTools()) }, { headers });
}
