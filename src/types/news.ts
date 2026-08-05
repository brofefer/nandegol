export type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  publishedAt: string;
  imageUrl: string;
  imageCredit?: string;
  comments: number;
  featured?: boolean;
  breaking?: boolean;
  tags: string[];
  body: Array<{ type: "paragraph" | "subtitle" | "quote"; content: string }>;
};
