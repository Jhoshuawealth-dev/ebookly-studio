export const CANONICAL_ORIGIN = "https://eboookly.cc";
export const MARKETPLACE_COMMISSION_PERCENT = 10;
export const plans = [
  { name: "Free", price: 0, exports: false, rights: "Preview only", features: ["Limited AI credits and ebook creation", "AI outlines and drafts", "Save projects and preview ebooks", "Browse the marketplace"], excludes: "Complete PDF and EPUB export not included" },
  { name: "Personal", price: 9.99, exports: true, rights: "Personal-use export rights", features: ["Everything in Free", "AI ebook and chapter generation", "AI editing and rewriting", "Cover design", "PDF and EPUB export", "Basic research and quality checks", "Personal library", "Personal-use export rights"] },
  { name: "Business", price: 15.99, exports: true, rights: "Commercial-use rights under the applicable license", features: ["Everything in Personal", "Higher AI allowance and more projects", "Business ebooks and documents", "Brand templates, custom logos and colors", "Advanced research", "Enhanced formatting and cover tools", "Commercial-use export rights", "Basic vendor dashboard and selling tools", "Orders, sales, basic analytics and promotions"] },
  { name: "Creator", price: 29.99, exports: true, rights: "Commercial-use rights under the applicable license", features: ["Everything in Business", "Higher AI allowance and more projects", "Advanced research and premium editing", "Premium formatting", "Advanced storefront customization", "Full vendor dashboard and publishing tools", "Sales and revenue analytics", "AI campaigns, articles and social content", "Social connections and content scheduling", "Supported automatic publishing", "Advanced SEO and priority support"] },
] as const;
export function pageHead(title: string, description: string, path: string) {
  return { meta: [{ title: `${title} — Eboookly` }, { name: "description", content: description }, { property: "og:title", content: `${title} — Eboookly` }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }], links: [{ rel: "canonical", href: `${CANONICAL_ORIGIN}${path}` }] };
}
export const categories = ["Business", "Technology", "Education", "Health and wellness", "Finance", "Self-development", "Fiction", "Lifestyle", "Marketing", "Religion and spirituality"];
export const categorySlug = (category: string) => category.toLowerCase().replaceAll(" ", "-");
