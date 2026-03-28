"use client";

import { useEffect, useState } from "react";
import { createClient } from "./supabase";
import type { Profile } from "./database.types";

// Re-export for convenience
export type { Profile as UserProfile };

/**
 * Fetches the currently authenticated user's profile from the `profiles` table.
 * Every feature in the app can call this hook without re-implementing the fetch.
 */
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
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
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        
        if (error) {
          console.error("Profile fetch error:", error);
        }
        if (data) setProfile(data);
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

/**
 * Returns the current Supabase user (lightweight, no profile data).
 */
export function useUser() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);
      setLoading(false);
    }
    load();
  }, []);

  return { userId, loading };
}
