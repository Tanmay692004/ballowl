import { supabase } from "@/lib/supabase/client";

export async function getPreferences() {
    const { data, error } = await supabase
        .from("preferences")
        .select("*");

    if (error) throw error;

    return data;
}

export async function upsertPreference(key: string, value: string) {
  const { data: existing, error: fetchError } = await supabase
    .from("preferences")
    .select("key")
    .eq("key", key);

  if (fetchError) throw fetchError;

  if (existing && existing.length > 0) {
    const { data, error } = await supabase
      .from("preferences")
      .update({ value })
      .eq("key", key)
      .select();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from("preferences")
      .insert([{ key, value }])
      .select();
    if (error) throw error;
    return data;
  }
}

export async function deletePreference(key: string) {
  const { data, error } = await supabase
    .from("preferences")
    .delete()
    .eq("key", key)
    .select();

  if (error) throw error;

  return data;
}