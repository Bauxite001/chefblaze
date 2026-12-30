/** Mirrors supabase/migrations. */
type Table<Row, Required extends keyof Row> = { Row: Row; Insert: Partial<Row> & Pick<Row, Required>; Update: Partial<Row>; Relationships: [] };
type Listed = { id: string; is_published: boolean; sort_order: number; created_at: string };

export type ProfileRow = {
  id: number;
  full_name: string;
  headline: string;
  intro: string;
  bio: string;
  portrait_path: string | null;
  portrait_alt: string;
  location: string;
  is_available: boolean;
  whatsapp: string;
  email: string;
  instagram: string;
  updated_at: string;
};
export type ExperienceRow = Listed & { role: string; place: string; location: string; start_year: number; end_year: number | null; description: string };
export type DishRow = Listed & {
  slug: string;
  name: string;
  cuisine: string;
  story: string;
  ingredients: string[];
  occasion: string;
  cooked_year: number | null;
  image_path: string | null;
  image_alt: string;
  is_featured: boolean;
};
export type ServiceRow = Listed & { name: string; description: string; image_path: string | null; image_alt: string };
export type TestimonialRow = Listed & { quote: string; author: string; context: string };
export type FaqRow = Listed & { question: string; answer: string };
export type EnquiryRow = { id: string; name: string; contact: string; kind: string; event_date: string | null; guests: number | null; message: string; is_handled: boolean; created_at: string };

export type Database = {
  public: {
    Tables: {
      profile: Table<ProfileRow, "id">;
      experiences: Table<ExperienceRow, "role" | "place" | "start_year">;
      dishes: Table<DishRow, "slug" | "name">;
      services: Table<ServiceRow, "name">;
      testimonials: Table<TestimonialRow, "quote" | "author">;
      faqs: Table<FaqRow, "question" | "answer">;
      enquiries: Table<EnquiryRow, "name" | "contact" | "message">;
      admin_users: Table<{ user_id: string; created_at: string }, "user_id">;
    };
    Views: Record<string, never>;
    Functions: { is_admin: { Args: Record<string, never>; Returns: boolean } };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
