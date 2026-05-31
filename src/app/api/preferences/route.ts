import { NextResponse } from "next/server";
import { getPreferences, upsertPreference } from "@/lib/supabase/preferences";

export async function GET() {
  try {
    const preferences = await getPreferences();
    return NextResponse.json({ success: true, preferences });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { key, value } = await req.json();
    if (!key || !value) {
      return NextResponse.json({ success: false, error: "Key and value are required" }, { status: 400 });
    }
    const data = await upsertPreference(key, value);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
