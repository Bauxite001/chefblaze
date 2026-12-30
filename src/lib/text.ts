export const slugify = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "") || "dish";

export const period = (start: number, end: number | null) => (end === null ? `${start} to now` : start === end ? `${start}` : `${start} to ${end}`);
