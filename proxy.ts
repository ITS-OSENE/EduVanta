import { auth } from "@/auth";

export const proxy = auth((request) => {
  // The About page and authentication endpoints are the only public app routes.
  // All other pages (including the homepage) require a signed-in student.
  if (!request.auth) {
    const signInUrl = new URL("/login", request.nextUrl);
    signInUrl.searchParams.set("callbackUrl", request.nextUrl.pathname + request.nextUrl.search);
    return Response.redirect(signInUrl);
  }
});

export const config = {
  matcher: [
    "/((?!_not-found(?:/|$)|about(?:/|$)|login(?:/|$)|api/auth(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js)$).*)",
  ],
};
