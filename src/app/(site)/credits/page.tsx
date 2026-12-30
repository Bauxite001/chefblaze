import type { Metadata } from "next";

export const metadata: Metadata = { title: "Photo credits", alternates: { canonical: "/credits" }, robots: { index: false } };

export default function CreditsPage() {
  return (
    <section className="page page-text">
      <h1>Photo credits</h1>
      <p>Photographs marked as samples are temporary. The food in them was not cooked by Chef Blaze.</p>
      <h2>Sample dishes</h2>
      <p>
        From <a href="https://zenodo.org/records/13633554">ChowNet</a> by the AI Saturdays Lagos community, licensed <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Cropped, cut out and colour adjusted.
      </p>
      <h2>Flying ingredients</h2>
      <p>
        From <a href="https://github.com/fruits-360/fruits-360-original-size">Fruits-360</a> by Mihai Oltean, licensed <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Backgrounds removed and colour adjusted; shared under the same licence.
      </p>
      <h2>Type</h2>
      <p>Anybody and Instrument Sans, both under the SIL Open Font Licence.</p>
    </section>
  );
}
