import { getRssString } from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const articles = await getCollection('knowledge');
  articles.sort((a, b) => {
    const da = a.data.created?.getTime() ?? 0;
    const db = b.data.created?.getTime() ?? 0;
    return db - da;
  });

  const site = context.site ?? 'https://keep-self.vercel.app';
  const body = await getRssString({
    title: 'Keep — 个人知识库',
    description: '软件工程原则、定律与实践的个人知识库',
    site,
    customData: '<language>zh-CN</language>',
    items: articles.map((article) => ({
      title: article.data.title,
      link: `/knowledge/${article.id}/`,
      pubDate: article.data.created,
      description: article.data.description,
      categories: [article.data.category],
    })),
  });

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
