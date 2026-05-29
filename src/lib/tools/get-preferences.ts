import { getPreferences } from "../supabase/preferences";

export async function getPreferencesTool() {
  const prefs = await getPreferences();

  return prefs.map((pref) => ({
    key: pref.key,
    value: pref.value,
  }));
}