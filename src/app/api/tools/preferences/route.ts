import { NextResponse } from "next/server";
import { getPreferencesTool } from "@/lib/tools/get-preferences";

export async function GET() {
  try {
    const preferences = await getPreferencesTool();

    return NextResponse.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Failed to fetch preferences", error);

    return NextResponse.json({
      success: true,
      preferences: [],
    });
  }
}