import { NextResponse } from "next/server";
import { getScheduleTool } from "@/lib/tools/get-schedule";

export async function GET() {
  try {
    const schedules = await getScheduleTool();

    return NextResponse.json({
      success: true,
      schedules,
    });
  } catch (error) {
    console.error("Failed to fetch schedules", error);

    return NextResponse.json({
      success: true,
      schedules: [],
    });
  }
}