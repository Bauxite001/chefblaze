import { Loader } from "@/components/fire/Loader";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { getSiteContent } from "@/services/site-content";

/** Dashboard edits refresh the pages at once; this is only a safety net. */
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getSiteContent();
  return (
    <>
      <Loader />
      <div id="site" className="site">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll />
        <Header available={profile.available} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer profile={profile} />
      </div>
    </>
  );
}
