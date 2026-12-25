const stripTrailingSlash = (url: string) => url.replace(/\/+$/, "");

function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return stripTrailingSlash(process.env.NEXT_PUBLIC_SITE_URL);
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

export const site = {
  name: "Kal",
  author: "Kal",
  avatar: "/icon.jpg",
  authorUrl: "https://x.com/Kaumkly",
  tagline: "My love shines, dims, and flickers. Does that make me a star?",
  description: "Kal 的博客。这里记录着她的想法、思考与情绪。",
  url: resolveSiteUrl(),
  locale: "zh-CN",
  links: {
    x: "https://x.com/Kaumkly",
    github: "https://github.com/Kaumkly",
    bilibili: "https://space.bilibili.com/3546744052779169",
    email: "luogu.dnj@gmail.com",
  },
} as const;
