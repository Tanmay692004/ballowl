import { NextResponse } from "next/server";
import { getTasksTool } from "@/lib/tools/get-tasks";

export async function GET() {
  try {
    const tasks = await getTasksTool();

    return NextResponse.json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.error("Failed to fetch tasks", error);

    return NextResponse.json({
      success: true,
      tasks: [],
    });
  }
}