import { supabase } from "./client";

export async function getSchedules() {
  const { data, error } = await supabase
    .from("schedules")
    .select("title, day")
    .order("day", { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function createSchedule(
  title: string,
  day: string
) {
  const { data, error } = await supabase
    .from("schedules")
    .insert([
      {
        title,
        day,
      },
    ])
    .select();

  if (error) {
    throw error;
  }

  return data;
}