import { ADMIN_COOKIE, destroyAdminSession, getCookie, serializeCookie } from "@/lib/server/admin-auth";
import { error, json } from "@/lib/server/http";

export async function action({ request }: { request: Request }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  const token = getCookie(request, ADMIN_COOKIE);
  destroyAdminSession(token);
  return json(
    { ok: true },
    {
      headers: {
        "Set-Cookie": serializeCookie(ADMIN_COOKIE, "", {
          httpOnly: true,
          sameSite: "strict",
          path: "/",
          maxAge: 0,
        }),
      },
    }
  );
}
