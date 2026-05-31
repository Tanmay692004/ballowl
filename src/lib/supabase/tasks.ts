import { supabase } from "./client";

export async function getTasks() {
  const { data, error } = await supabase
    .from("tasks")
    .select("title, status")
    .order("title", { ascending: true });

  if (error) throw error;

  return data;
}

export async function createTask(title: string, status: string = "pending") {
  const { data, error } = await supabase
    .from("tasks")
    .insert([{ title, status }])
    .select();

  if (error) throw error;
  return data;
}

export async function updateTask(title: string, status: string) {
  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("title", title)
    .select();

  if (error) throw error;
  return data;
}

export async function deleteTask(title: string) {
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("title", title)
    .select();

  if (error) throw error;
  return data;
}