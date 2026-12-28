import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login" || request.nextUrl.pathname === "/api/admin/login") return NextResponse.next();
  const secret = process.env.ADMIN_SESSION_SECRET;
  const session = request.cookies.get("lionhouse_admin")?.value;
  if (!secret || !session || session !== secret) {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
