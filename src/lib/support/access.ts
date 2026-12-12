import { HttpError, requireUser } from "@/lib/companyAccess";

// Only systemRole ADMIN passes. Use inside the try/catch with handleError.
export async function requireAdmin() {
  const user = await requireUser();
  if (user.systemRole !== "ADMIN") throw new HttpError(403, "Acesso negado");
  return user;
}
