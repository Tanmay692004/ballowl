import { NextResponse } from "next/server";
import { getSchedules, createSchedule, deleteSchedule } from "@/lib/supabase/schedules";

export async function GET() {
  try {
    const schedules = await getSchedules();
    return NextResponse.json({ success: true, schedules });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { title, day } = await req.json();
    if (!title || !day) {
      return NextResponse.json({ success: false, error: "Title and day are required" }, { status: 400 });
    }
    const data = await createSchedule(title, day);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { title, day } = await req.json();
    if (!title) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }
    const data = await deleteSchedule(title, day);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
