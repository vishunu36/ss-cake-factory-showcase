import { supabase } from "./supabase";

export async function checkAdminAccess() {
  if (!supabase) {
    throw new Error("Supabase authentication is not configured.");
  }

  const { data, error } = await supabase.rpc("sscf_is_admin");
  if (error) throw error;

  return data === true;
}
