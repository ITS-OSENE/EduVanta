import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((request) => {
  if (!request.auth?.user) {
    const loginUrl = new URL("/login", request.nextUrl.origin);
    loginUrl.searchParams.set(
      "callbackUrl",
      request.nextUrl.pathname + request.nextUrl.search,
    );
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: [
    "/((?!about(?:/|$)|terms(?:/|$)|privacy(?:/|$)|cookies(?:/|$)|login(?:/|$)|api/auth(?:/|$)|api/seasonal-theme(?:/|$)|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
