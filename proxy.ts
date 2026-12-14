/**
 * Gives an unknown incident address a real 404. With Cache Components the page's
 * shell is already sent with a 200 before the page can call `notFound()`.
 */
import { NextResponse, type NextRequest } from "next/server";

import data from "@/content/incidents/incidents.json";

const KNOWN = new Set(["feed.xml", ...data.incidents.map((i) => i.id)]);

export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split("/")[2];
  if (KNOWN.has(id)) return NextResponse.next();
  // No route matches this path, so it renders the site's not-found page with a 404.
  return NextResponse.rewrite(new URL("/not-found", request.url));
}

export const config = { matcher: "/incidents/:id" };
