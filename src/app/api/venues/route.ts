import { NextResponse } from "next/server";
import { getAllVenues } from "@/data";

export async function GET() {
  const venues = getAllVenues();
  return NextResponse.json({ count: venues.length, venues });
}
