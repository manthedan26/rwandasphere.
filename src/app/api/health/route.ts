import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ app: "RwandaSphere", status: "ok" });
}
