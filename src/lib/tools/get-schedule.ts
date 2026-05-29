import { getSchedules } from "../supabase/schedules";

export async function getScheduleTool() {
  const schedules = await getSchedules();

  return schedules.map((item) => ({
    title: item.title,
    day: item.day,
  }));
}