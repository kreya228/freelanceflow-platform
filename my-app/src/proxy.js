import { NextResponse } from "next/server";
import {
  getSession,
  SESSION_COOKIE_NAME,
} from "./lib/auth";
import connectDB from "./lib/db";

const protectedPrefixes = [
  "/dashboard",
  "/clients",
  "/projects",
  "/tasks",
  "/deliverables",
  "/payments",
  "/reports",
  "/notifications",
];
const authPages = ["/login", "/signup", "/forgot-password"];

function matchesPath(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const protectedPage =
    pathname === "/" || protectedPrefixes.some((prefix) => matchesPath(pathname, prefix));
  const authPage = authPages.includes(pathname);

  if (!protectedPage && !authPage) return NextResponse.next();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (protectedPage && !token) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }
  if (authPage && !token) return NextResponse.next();

  try {
    await connectDB();
    const session = await getSession(token);

    if (protectedPage && !session) {
      const loginUrl = new URL("/login", request.url);
      if (pathname !== "/") loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (authPage && session) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  } catch (error) {
    console.error("Authentication check failed.", error);
    return NextResponse.json(
      { success: false, message: "Authentication service is unavailable." },
      { status: 503 },
    );
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
