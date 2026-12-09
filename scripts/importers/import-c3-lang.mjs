#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { hashFile } from './safe-import-output.js';
import { prepareImportBatch } from './batch-import-output.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const input = 'docs/notes/document-import/c3-lang/v0-8-6';
const version = 'v0-8-6';
const syntax = unified().use(remarkParse).use(remarkGfm);
const fence = /^(\s*)(`{3,}|~{3,})(.*)$/;
const callout = /^(?:!!!|\?\?\?)\s+(\w+)(?:\s+"([^"]*)")?\s*$/;
const explicitAnchor = /\s+\{:\s*#([\w-]+)\s*\}\s*$/;

function readJSON(relative) {
  return JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
}

function upstreamMarkup(text) {
  const lines = text.split('\n');
  const converted = [];
  let closingFence;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const delimiters = line.match(fence);
    if (closingFence) {
      converted.push(line);
      if (delimiters?.[2].startsWith(closingFence) && !delimiters[3].trim()) {
        closingFence = undefined;
      }
      continue;
    }
    if (delimiters && !line.startsWith('    ')) {
      closingFence = delimiters[2];
      converted.push(line);
      continue;
    }
    const note = line.match(callout);
    if (note) {
      const [, kind, title] = note;
      converted.push('> **' + (title ?? kind[0].toUpperCase() + kind.slice(1)) + '**', '>');
      while (index + 1 < lines.length && /^(?: {4}|\t|\s*$)/.test(lines[index + 1])) {
        const bodyLine = lines[++index].replace(/^(?: {4}|\t)/, '');
        converted.push(bodyLine ? '> ' + bodyLine : '>');
      }
      while (converted.at(-1) === '>') converted.pop();
      converted.push('');
      continue;
    }
    // MkDocs renders Markdown inside these layout-only wrappers.
    if (/^<div\b[^>]*\bmarkdown="1"[^>]*>\s*$/.test(line) || /^<\/div>\s*$/.test(line)) {
      converted.push('');
      continue;
    }
    converted.push(line);
  }
  return converted.join('\n');
}

function labelOf(node) {
  return node.value ?? (node.children ?? []).map(labelOf).join('');
}

function normalizeSpecificationExamples(body) {
  // The upstream bitstruct examples are bare text. Keep every code line verbatim.
  let examples = 0;
  const fenced = body.replace(
    /^bitstruct [ACEG] : char\[\d+\] [^\n]*(?:\n(?!\s*$)[^\n]+)*/gm,
    (code) => {
      examples += 1;
      return '\n~~~text\n' + code + '\n~~~';
    }
  );
  assert.equal(examples, 4, 'Specification bitstruct examples');
  // The pair of backticks inside the raw-string example needs a wider delimiter.
  const rawBacktickExample = '`` `` ``';
  assert.equal(fenced.split(rawBacktickExample).length, 2, 'Specification raw backtick example');
  return fenced.replace(rawBacktickExample, '``` `` ```');
}

function headingAnchors(body) {
  const used = new Set();
  const edits = [];
  visit(syntax.parse(body), 'heading', (node) => {
    const heading = labelOf(node);
    const explicit = heading.match(explicitAnchor);
    const generated = heading
      .normalize('NFKD')
      .replace(/[^\p{ASCII}]/gu, '')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .toLowerCase()
      .replace(/[-\s]+/g, '-');
    let id = explicit?.[1] ?? generated;
    if (!id) return;
    while (used.has(id)) {
      const match = id.match(/^(.*)_(\d+)$/);
      id = match ? match[1] + '_' + (Number(match[2]) + 1) : id + '_1';
    }
    used.add(id);
    const { start, end } = node.position;
    edits.push({
      start: start.offset,
      end: start.offset,
      value: '<a id="source-' + id + '"></a>\n\n',
    });
    if (explicit) {
      const raw = body.slice(start.offset, end.offset);
      const attribute = raw.match(explicitAnchor);
      assert.ok(attribute, heading);
      edits.push({ start: start.offset + attribute.index, end: end.offset, value: '' });
    }
  });
  return { body: edit(body, edits), anchors: used };
}

function edit(text, edits) {
  for (const { start, end, value } of edits.sort((a, b) => b.start - a.start)) {
    text = text.slice(0, start) + value + text.slice(end);
  }
  return text;
}

function convertedLinks(page, pagesByURL, selected, pagesByRoute, language = 'en') {
  const edits = [];
  visit(syntax.parse(page.body), (node) => {
    const { start, end } = node.position;
    // This placeholder in Project Configuration is prose, not an HTML element.
    if (node.type === 'html' && node.value === '<optional email>') {
      edits.push({ start: start.offset, end: end.offset, value: '&lt;optional email&gt;' });
    }
    // Keep escaped backticks as prose when both renderers and link checkers read the file.
    if (node.type === 'text' && node.value.includes('`')) {
      const raw = page.body.slice(start.offset, end.offset);
      const escaped = raw.replace(/(?<!\\)((?:\\\\)*)\\`/g, '$1&#96;');
      if (raw !== escaped) edits.push({ start: start.offset, end: end.offset, value: escaped });
    }
    if (node.type === 'code' && node.lang === 'c3') {
      const opening = page.body.slice(start.offset).split('\n', 1)[0];
      const position = opening.indexOf('c3');
      assert.ok(position >= 3, opening);
      edits.push({
        start: start.offset + position,
        end: start.offset + position + 2,
        value: 'text',
      });
    }
    if (node.type !== 'link' || !node.url || /^(?:mailto|tel):/.test(node.url)) return;
    const origin = new URL(page.officialUrl);
    const sourceBase = new URL(page.sourcePath.slice('docs/'.length), origin.origin + '/');
    let url = new URL(node.url, node.url.startsWith('#') ? origin : sourceBase);
    if (language === 'ja') {
      const peer = pagesByRoute.get(url.pathname.replace('/ja/', '/en/').replace(/\/?$/, '/'));
      if (url.origin === origin.origin && peer) {
        url = new URL(peer.officialUrl + url.search + url.hash.replace(/^#source-/, '#'));
      } else if (node.url.startsWith('#source-')) {
        url.hash = url.hash.replace(/^#source-/, '#');
      }
    }
    if (url.origin === origin.origin) {
      url.pathname = url.pathname.replace(/\/index\.md$/, '/').replace(/\.md$/, '/');
    }
    const target = pagesByURL.get(url.origin + url.pathname.replace(/\/?$/, '/'));
    const fragment = decodeURIComponent(url.hash.slice(1));
    let destination = url.href;
    if (target && selected.has(target.sourcePath) && (!fragment || target.anchors.has(fragment))) {
      const hash = fragment ? '#source-' + fragment : '';
      destination =
        (target.id === page.id && fragment && !url.search
          ? ''
          : target.route.replace('/en/', '/' + language + '/') + url.search) + hash;
    }
    destination = destination.replace(
      'https://github.com/c3lang/c3c/releases/latest/download/',
      'https://github.com/c3lang/c3c/releases/download/v0.8.6/'
    );
    if (destination === node.url) return;
    const raw = page.body.slice(start.offset, end.offset);
    const marker = raw.lastIndexOf('](');
    // Preserve an autolink's displayed text even when its destination is fixed.
    if (marker < 0 && raw.startsWith('<')) {
      edits.push({
        start: start.offset,
        end: end.offset,
        value: '[' + labelOf(node) + '](<' + destination + '>)',
      });
      return;
    }
    const offset = raw.indexOf(node.url, marker + 2);
    assert.ok(marker >= 0 && offset >= marker + 2, page.sourcePath + ': ' + raw);
    edits.push({
      start: start.offset + offset,
      end: start.offset + offset + node.url.length,
      value: destination,
    });
  });
  return edit(page.body, edits);
}

function appendix(grammar) {
  const [header, rules] = grammar.split(/^%%\s*$/m);
  assert.ok(rules, 'Missing Yacc rules');
  const tokens = header
    .replace(/%\{[\s\S]*?%\}/, '')
    .split('\n')
    .filter(
      (line) =>
        line.trim() && !/^%(?:locations|pure-parser|lex-param|parse-param)\b/.test(line.trim())
    );
  return (
    '\n\n## Yacc grammar\n\n~~~text\n' + tokens.join('\n') + '\n\n%%\n\n' + rules.trim() + '\n~~~\n'
  );
}

const manifest = readJSON(input + '/SOURCE_MANIFEST.json');
const scope = readJSON(input + '/DOCS_SCOPE.json');
for (const file of manifest.files) {
  assert.equal(hashFile(path.join(root, file.path)), file.sha256, file.path);
}
const originals = new Map(
  manifest.files
    .filter(({ commit }) => commit === scope.commit)
    .map(({ upstreamPath, path: localPath }) => [upstreamPath, localPath])
);
assert.equal(scope.pages.length, 55);
const grammar = fs.readFileSync(
  path.join(root, input, 'sources/c3c/resources/grammar/grammar.y'),
  'utf8'
);
const categories = [...new Set(scope.pages.map(({ navigation }) => navigation[0]))];
const pages = scope.pages.map((page, index) => {
  const { data, content } = matter(
    fs.readFileSync(path.join(root, originals.get(page.sourcePath)), 'utf8')
  );
  const category = page.navigation[0].toLowerCase().replaceAll(' ', '-');
  const order = categories.indexOf(page.navigation[0]) + 1;
  const basename = path.posix.basename(page.sourcePath, '.md');
  const id =
    String(order).padStart(2, '0') +
    '-' +
    category +
    '/' +
    (basename === 'index' ? category : basename);
  const isGrammar = basename === 'grammar';
  return {
    ...page,
    id: id + '.md',
    route: '/docs/c3-lang/' + version + '/en/' + id + '/',
    title: data.title ?? page.navigation.at(-1),
    description: data.description,
    order: index + 1,
    categoryOrder: order,
    ...headingAnchors(upstreamMarkup(content) + (isGrammar ? appendix(grammar) : '')),
  };
});
const pagesByURL = new Map(pages.map((page) => [page.officialUrl, page]));
const pagesByRoute = new Map(pages.map((page) => [page.route, page]));
assert.equal(pagesByURL.size, 55);
const options = process.argv.slice(2);
const initial = options.includes('--initial');
const check = options.includes('--check');
const drafts = options.includes('--drafts');
const selections = options.filter((argument) => argument.startsWith('--pages='));
assert.equal(
  options.length,
  Number(initial) + Number(check) + Number(drafts) + selections.length,
  'Unexpected option'
);
assert.ok(selections.length <= 1 && !(initial && selections.length), 'Conflicting page selections');
const pagesById = new Map(pages.map((page) => [page.id, page]));
const requestedIds = selections[0]?.slice('--pages='.length).split(',') ?? [];
assert.equal(new Set(requestedIds).size, requestedIds.length, 'Duplicate page ID');
const selectedPages = selections.length
  ? requestedIds.map((id) => {
      const page = pagesById.get(id);
      assert.ok(page, 'Unknown page ID: ' + id);
      return page;
    })
  : pages.filter(
      (page) =>
        !initial ||
        ['Introduction', 'Getting Started', 'Build Your Project'].includes(page.navigation[0])
    );
const selected = new Set(selectedPages.map((page) => page.sourcePath));
const trialRoot = path.join(root, '.tmp/c3-lang');
const selectionName = selections.length
  ? 'scope-' + createHash('sha256').update(JSON.stringify(requestedIds.sort())).digest('hex')
  : initial
    ? 'initial'
    : 'docs';
const target = path.join(trialRoot, selections.length ? selectionName : selectionName + '-en');
const outputs = [];
function generateDocuments(language, directory) {
  for (const page of selectedPages) {
    const draft =
      language === 'ja'
        ? matter(fs.readFileSync(path.join(root, input, 'drafts/ja', page.id), 'utf8'))
        : null;
    const frontmatter = draft?.data ?? {
      title: page.title,
      description: page.description,
      order: page.order,
      categoryOrder: page.categoryOrder,
      licenseSource: 'c3-web',
    };
    const source = { ...page, body: draft?.content ?? page.body };
    if (page.sourcePath === 'docs/implementation-details/specification.md') {
      source.body = normalizeSpecificationExamples(source.body);
    }
    const body = convertedLinks(source, pagesByURL, selected, pagesByRoute, language);
    const originalCode = [];
    const generatedCode = [];
    visit(syntax.parse(source.body), 'code', (node) => {
      originalCode.push(node.value);
    });
    visit(syntax.parse(body), 'code', (node) => {
      generatedCode.push(node.value);
    });
    assert.deepEqual(generatedCode, originalCode, page.sourcePath + ': code contents');
    const file = path.join(directory, page.id);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, matter.stringify(body, frontmatter));
  }
}
for (const language of drafts ? ['en', 'ja'] : ['en']) {
  outputs.push({
    kind: 'directory',
    targetPath: language === 'en' ? target : path.join(trialRoot, selectionName + '-ja'),
    generate(directory) {
      generateDocuments(language, directory);
    },
  });
}
const results = prepareImportBatch({
  stagingRoot: trialRoot,
  check,
  outputs,
});
for (const [index, output] of outputs.entries()) {
  if (check)
    assert.ok(results[index].matches, 'Regenerated documents differ: ' + output.targetPath);
  console.log(
    'C3 ' +
      (index === 0 ? 'English canonical' : 'Japanese drafts') +
      ': ' +
      selected.size +
      ' pages, ' +
      (check ? 'reproduced' : 'generated') +
      ' at ' +
      path.relative(root, output.targetPath)
  );
}
