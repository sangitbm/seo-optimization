import { isAdmin } from "@/lib/admin/auth";
import { allTools } from "@/lib/tools-data";
import { toolsSignature } from "@/lib/tools-signature";

/**
 * The tools as this deployment shows them. /admin/tools asks for this after a
 * save, to tell when the change has reached the live site.
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!(await isAdmin())) return Response.json({ error: "Not logged in" }, { status: 401, headers });
  return Response.json({ signature: toolsSignature(allTools) }, { headers });
}
