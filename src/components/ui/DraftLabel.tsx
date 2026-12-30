import { showDraftLabels } from "@/lib/env";

/** Marks anything that is standing in for the real thing. */
export function DraftLabel({ children }: { children: React.ReactNode }) {
  if (!showDraftLabels) return null;
  return <span className="draft-label">{children}</span>;
}
