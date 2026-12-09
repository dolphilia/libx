import matter from 'gray-matter';
import { parseFragment } from 'parse5';

export function parsePresentedDocument(markdown) {
  const { content, data } = matter(markdown);
  const notes = (data.documentContext ?? []).map(({ html }) => html);
  return parseFragment([content, ...notes].join('\n'));
}
