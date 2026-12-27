const CONTENT_TYPE_PATHS: Record<string, string> = {
  REVIEW: '/reviews',
  MOD_GUIDE: '/mod-guides',
  NEWS: '/news',
  GUIDE: '/guides',
  OPINION: '/opinions',
  LISTICLE: '/listicles',
  DEAL: '/deals',
  POLL: '/polls',
};

export const articlePath = (article: { slug: string; contentType: string }) =>
  `${CONTENT_TYPE_PATHS[article.contentType] ?? '/articles'}/${article.slug}`;
