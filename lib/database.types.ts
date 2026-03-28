/**
 * Database type definitions matching supabase/schema.sql exactly.
 * Use these throughout the app for type safety.
 */

// ─── Profiles ────────────────────────────────────────────────
export type Profile = {
  id: string;                       // uuid, FK to auth.users
  name: string;
  age: number | null;
  weight_kg: number | null;
  height_cm: number | null;
  sex: "male" | "female" | "other" | null;
  blood_group: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | null;
  allergies: string;
  medications: string;
  surgeries: string;
  phone_number: string;
  preferred_language: "hi" | "en" | "mr";
  created_at: string;
  updated_at: string;
};

export type ProfileInsert = Partial<Omit<Profile, "id" | "created_at" | "updated_at">> & {
  id: string;
};

export type ProfileUpdate = Partial<Omit<Profile, "id" | "created_at">>;

// ─── Reports ─────────────────────────────────────────────────
export type ReportStatus = "processing" | "done" | "error";

export type ReportParameter = {
  name: string;
  value: string;
  unit: string;
  status: "normal" | "low" | "high";
  hindi_summary: string;
  severity: "ok" | "watch" | "urgent";
};

export type ReportParsedJSON = {
  parameters: ReportParameter[];
  overall_summary_hindi: string;
  overall_summary_english: string;
};

export type Report = {
  id: string;                       // uuid
  user_id: string;                  // FK to profiles.id
  uploaded_at: string;
  file_path: string;                // Supabase Storage path: {user_id}/{timestamp}.pdf
  raw_text: string;
  parsed_json: ReportParsedJSON | null;
  status: ReportStatus;
  error_message: string | null;
  created_at: string;
};

export type ReportInsert = {
  user_id: string;
  file_path: string;
  raw_text?: string;
  parsed_json?: ReportParsedJSON;
  status?: ReportStatus;
  error_message?: string;
};

// ─── Roadmaps ────────────────────────────────────────────────
export type RoadmapAction = {
  action: string;
  category: "home" | "lifestyle" | "doctor";
  priority: 1 | 2 | 3;
  hindi: string;
};

export type Roadmap = {
  id: string;                       // uuid
  report_id: string;                // FK to reports.id
  user_id: string;                  // FK to profiles.id
  generated_at: string;
  actions: RoadmapAction[];
  is_family_view: boolean;
  target_name: string | null;       // e.g. 'Papa' for family view
};

export type RoadmapInsert = {
  report_id: string;
  user_id: string;
  actions: RoadmapAction[];
  is_family_view?: boolean;
  target_name?: string;
};

// ─── Family Links ────────────────────────────────────────────
export type FamilyLinkStatus = "pending" | "confirmed" | "rejected";

export type FamilyLink = {
  id: string;
  user_id: string;                  // Who created the link
  linked_user_id: string;           // Who they linked to
  relationship: string;             // e.g. 'father', 'mother', 'sister'
  status: FamilyLinkStatus;
  created_at: string;
};

export type FamilyLinkInsert = {
  user_id: string;
  linked_user_id: string;
  relationship: string;
  status?: FamilyLinkStatus;
};

// ─── Report Embeddings (RAG) ─────────────────────────────────
export type ReportEmbedding = {
  id: string;
  user_id: string;
  report_id: string;
  chunk_text: string;
  embedding: number[];              // vector(1536)
  created_at: string;
};

export type ReportEmbeddingInsert = {
  user_id: string;
  report_id: string;
  chunk_text: string;
  embedding: number[];
};

// ─── Family Summary (from get_family_summary function) ───────
export type FamilySummary = {
  profile: {
    name: string;
    age: number | null;
    sex: string | null;
  };
  latest_report_summary: {
    overall_summary_hindi: string | null;
    overall_summary_english: string | null;
    top_parameters: ReportParameter[] | null;
    uploaded_at: string | null;
  } | null;
  latest_roadmap: RoadmapAction[] | null;
};

// ─── Supabase Database Schema (for generic typing) ───────────
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      reports: {
        Row: Report;
        Insert: ReportInsert;
        Update: Partial<ReportInsert>;
      };
      roadmaps: {
        Row: Roadmap;
        Insert: RoadmapInsert;
        Update: Partial<RoadmapInsert>;
      };
      family_links: {
        Row: FamilyLink;
        Insert: FamilyLinkInsert;
        Update: Partial<FamilyLinkInsert>;
      };
      report_embeddings: {
        Row: ReportEmbedding;
        Insert: ReportEmbeddingInsert;
        Update: Partial<ReportEmbeddingInsert>;
      };
    };
    Functions: {
      match_report_embeddings: {
        Args: {
          query_embedding: number[];
          match_user_id: string;
          match_threshold?: number;
          match_count?: number;
        };
        Returns: {
          id: string;
          report_id: string;
          chunk_text: string;
          similarity: number;
        }[];
      };
      get_family_summary: {
        Args: { target_user_id: string };
        Returns: FamilySummary;
      };
    };
  };
};
