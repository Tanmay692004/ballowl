import { NextResponse } from "next/server";
import { getPreferencesTool } from "@/lib/tools/get-preferences";

export async function GET() {
  const preferences = await getPreferencesTool();

  return NextResponse.json({
    success: true,
    preferences,
  });
}