import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canViewAnalytics } from "./app/lib/analytics-auth";

export function proxy(request: NextRequest) {
  const headers = {
    "Cache-Control": "private, no-store",
  };

  // Allow unrestricted analytics access during local development.
  if (process.env.NODE_ENV === "development") {
    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "private, no-store"
    );
    return response;
  }

  // Require authorization in production.
  if (!canViewAnalytics(request.headers.get("authorization"))) {
    return new NextResponse(
      "Analytics access requires authorization.",
      {
        status: 401,
        headers: {
          ...headers,
          "WWW-Authenticate":
            'Basic realm="ReviewBlind analytics", charset="UTF-8"',
        },
      }
    );
  }

  const response = NextResponse.next();

  response.headers.set(
    "Cache-Control",
    "private, no-store"
  );

  return response;
}

export const config = {
  matcher: "/analytics/:path*",
};