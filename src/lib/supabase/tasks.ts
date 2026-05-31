import { supabase } from "./client";

export async function getTasks() {
  const { data, error } = await supabase
    .from("tasks")
    .select("title, status")
    .order("title", { ascending: true });

  if (error) throw error;

  return data;
}