import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { site } from '../data/site';

export async function GET(context: { site: URL | undefined }) {
  const posts = (await getCollection('posts')).sort(
    (a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf(),
  );
  return rss({
    title: `${site.name} — Journal`,
    description:
      'Short stories from Hue Riverside Café: salt coffee, slow mornings by the Perfume River, and how we make our banh mi.',
    site: context.site ?? site.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishDate,
      link: `/journal/${post.id}/`,
    })),
  });
}
