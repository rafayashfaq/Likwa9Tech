import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      message: "This endpoint was replaced by xAI Grok API route handler at /api/grok.",
      route: "/api/grok",
    },
    { status: 200 }
  );
}
