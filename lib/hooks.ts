"use client";

import { useEffect, useState } from "react";
import { createClient } from "./supabase";

export type UserProfile = {
  id: string;
  name: string;
  age: number;
  weight_kg: number;
  height_cm: number;
  sex: string;
  blood_group: string;
  allergies: string;
  medications: string;
  surgeries: string;
  phone_number: string;
  preferred_language: string;
};

/**
 * Fetches the currently authenticated user's profile from the `profiles` table.
 * Every feature in the app can call this hook without re-implementing the fetch.
 */
export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        if (data) setProfile(data as UserProfile);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { profile, loading };
}
