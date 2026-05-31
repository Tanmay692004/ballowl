import { NextResponse } from "next/server";
import { getTasks, createTask, updateTask, deleteTask } from "@/lib/supabase/tasks";

export async function GET() {
  try {
    const tasks = await getTasks();
    return NextResponse.json({ success: true, tasks });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { title, status } = await req.json();
    if (!title) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }
    const data = await createTask(title, status || "pending");
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { title, status } = await req.json();
    if (!title || !status) {
      return NextResponse.json({ success: false, error: "Title and status are required" }, { status: 400 });
    }
    const data = await updateTask(title, status);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { title } = await req.json();
    if (!title) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }
    const data = await deleteTask(title);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
