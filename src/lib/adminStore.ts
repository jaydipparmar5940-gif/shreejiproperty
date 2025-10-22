import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];
type PropertyInsert = Database["public"]["Tables"]["properties"]["Insert"];
type PropertyUpdate = Database["public"]["Tables"]["properties"]["Update"];

export const adminStore = {
  async list(): Promise<Property[]> {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .order("updated_at", { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async get(id: string): Promise<Property | null> {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async create(input: PropertyInsert): Promise<Property> {
    const { data, error } = await supabase
      .from("properties")
      .insert(input)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async update(id: string, updates: PropertyUpdate): Promise<Property> {
    const { data, error } = await supabase
      .from("properties")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<boolean> {
    const { error } = await supabase
      .from("properties")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },
};
