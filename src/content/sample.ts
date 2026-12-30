import type { Dish, SiteContent } from "./types";

/**
 * Shown until Supabase is connected. The dishes and photographs are stand-ins and
 * NOT Chef Blaze's own work; they are labelled "Sample" wherever they appear.
 * Text in [square brackets] is waiting for him.
 */
const dish = (slug: string, file: string, name: string, cuisine: string, ingredients: string[], alt: string, featured = false): Dish => ({
  id: slug,
  slug,
  name,
  cuisine,
  ingredients,
  story: "[Two or three sentences from Precious: why he cooks this one, what makes his version different, and who he made it for.]",
  occasion: "[Where he served it]",
  year: null,
  photo: { src: `/images/${file}.webp`, alt },
  featured,
});

export const sampleContent: SiteContent = {
  source: "sample",
  profile: {
    fullName: "Agbo Precious",
    headline: "I cook with fire.",
    intro: "I'm Agbo Precious. People call me Chef Blaze. Hire me for your kitchen, your table or your next big day.",
    bio: [
      "[Where Precious grew up, and the first person who let him near a stove.]",
      "[How he became Chef Blaze: the kitchens, the long nights and the moment he knew this was the job.]",
      "[What he wants people to remember after they eat his food.]",
    ],
    portrait: null,
    location: "[City], Nigeria",
    available: true,
    whatsapp: "",
    email: "",
    instagram: "",
  },
  experiences: [
    { id: "e1", role: "[His current role]", place: "[Restaurant, hotel or client]", location: "[City]", period: "[Year] to now", description: "[What he runs or cooks here, and one result he is proud of.]" },
    { id: "e2", role: "[The role before]", place: "[Restaurant, hotel or client]", location: "[City]", period: "[Year] to [year]", description: "[What he learned here and what he was trusted with.]" },
    { id: "e3", role: "[Where it started]", place: "[First kitchen or culinary school]", location: "[City]", period: "[Year] to [year]", description: "[His training, or the job that taught him the basics.]" },
  ],
  dishes: [
    dish("turkey-yam-plantain", "platter-round", "Turkey, yam and plantain", "Grill", ["Turkey", "Yam", "Plantain", "Tatashe", "Onion", "Green pepper"], "Clay platter of grilled turkey, fried yam and plantain around a pepper sauce", true),
    dish("smoky-pan-stir-fry", "pan", "Pan-tossed prawns and greens", "Pan", ["Prawns", "Kale", "Red pepper", "Green pepper", "Onion", "Chicken"], "Black pan of prawns, greens, peppers and chicken", true),
    dish("jollof-rice", "jollof", "Jollof rice", "Rice", ["Rice", "Tomato", "Tatashe", "Ata rodo", "Onion", "Thyme"], "Jollof rice with onion and red pepper", true),
    dish("suya", "suya", "Suya", "Grill", ["Beef", "Yaji", "Tomato", "Cucumber", "Cabbage", "Onion"], "Suya with yaji, tomatoes, cucumber and cabbage", true),
    dish("jollof-and-asun", "asun", "Jollof and asun", "Rice", ["Goat", "Ata rodo", "Onion", "Rice"], "Peppered goat meat beside jollof rice"),
    dish("vegetable-soup", "soup", "Vegetable soup", "Soup", ["Greens", "Stockfish", "Beef", "Crayfish", "Palm oil"], "Vegetable soup with stockfish in a clay pot"),
    dish("glazed-turkey", "turkey", "Glazed turkey", "Grill", ["Turkey", "Ginger", "Garlic", "Honey"], "Dark glazed turkey pieces"),
    dish("eba-and-egusi", "eba-egusi", "Eba and egusi", "Soup", ["Garri", "Egusi", "Greens", "Beef"], "Eba beside egusi soup"),
  ],
  services: [
    { id: "s1", name: "Private dinners", description: "[What's included, how many guests, and how it works in someone's home.]", photo: { src: "/images/turkey.webp", alt: "" } },
    { id: "s2", name: "Events and parties", description: "[The kind of events he takes on and the largest he has cooked for.]", photo: { src: "/images/chicken.webp", alt: "" } },
    { id: "s3", name: "Restaurant kitchens", description: "[Full-time, relief or pop-up work, and the stations he can run.]", photo: { src: "/images/asun.webp", alt: "" } },
  ],
  testimonials: [],
  faqs: [
    { id: "f1", question: "How far ahead should I book?", answer: "[His answer]" },
    { id: "f2", question: "Do you travel outside your city?", answer: "[His answer]" },
    { id: "f3", question: "Do you bring your own equipment?", answer: "[His answer]" },
    { id: "f4", question: "Can you cook around allergies?", answer: "[His answer]" },
  ],
};
