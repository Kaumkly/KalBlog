export type SearchDocument = {
  slug: string;
  url: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  body: string;
  seriesTitle?: string;
  chapterLabel?: string;
};
