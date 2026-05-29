import { NextResponse } from "next/server";
import { getTasksTool } from "@/lib/tools/get-tasks";

export async function GET() {
  const tasks = await getTasksTool();

  return NextResponse.json({
    success: true,
    tasks,
  });
}