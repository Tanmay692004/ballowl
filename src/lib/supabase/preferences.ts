import { supabase } from "@/lib/supabase/client";

export async function getPreferences() {
    const { data, error } = await supabase
        .from("preferences")
        .select("*");

    if (error) throw error;

    return data;
}