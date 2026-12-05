import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "lcr_session";
const PROTECTED = ["/dashboard", "/contracts", "/flags", "/renewals", "/profile", "/notifications", "/admin"];

function isProtected(pathname: string) {
  return PROTECTED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE)?.value;
  const secretValue = process.env.JWT_SECRET;
  let valid = false;

  if (token && secretValue) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secretValue));
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (isProtected(pathname) && !valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(COOKIE);
    return response;
  }

  if ((pathname === "/login" || pathname === "/register") && valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
