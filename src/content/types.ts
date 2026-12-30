export type Photo = { src: string; alt: string };
export type Profile = {
  fullName: string;
  headline: string;
  intro: string;
  bio: string[];
  portrait: Photo | null;
  location: string;
  available: boolean;
  whatsapp: string;
  email: string;
  instagram: string;
};
export type Experience = { id: string; role: string; place: string; location: string; period: string; description: string };
export type Dish = { id: string; slug: string; name: string; cuisine: string; story: string; ingredients: string[]; occasion: string; year: number | null; photo: Photo | null; featured: boolean };
export type Service = { id: string; name: string; description: string; photo: Photo | null };
export type Testimonial = { id: string; quote: string; author: string; context: string };
export type Faq = { id: string; question: string; answer: string };
export type SiteContent = {
  /** "sample" until Supabase is connected; every sample is labelled on the page. */
  source: "sample" | "database";
  profile: Profile;
  experiences: Experience[];
  dishes: Dish[];
  services: Service[];
  testimonials: Testimonial[];
  faqs: Faq[];
};
