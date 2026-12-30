import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="lost">
      <Logo />
      <h1>This one went cold</h1>
      <p>The page you were looking for isn&rsquo;t here.</p>
      <Link href="/">Go to the homepage</Link>
    </main>
  );
}
