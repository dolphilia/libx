import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { reviewedPresentation } from '../../../scripts/project-expansion/reviewed-presentation.mjs';
const check = process.argv.includes('--check');
const w = path.resolve(process.argv.find((x, i) => i > 1 && x !== '--check') ?? process.cwd()),
  note = 'docs/notes/document-import/spdlog/v1-17-0',
  a = w + '/apps/spdlog',
  version = 'v1-17-0',
  base = '/docs/spdlog/' + version + '/en/',
  sha = (b) => createHash('sha256').update(b).digest('hex'),
  manifest = JSON.parse(fs.readFileSync(w + '/' + note + '/SOURCE_MANIFEST.json')),
  map = JSON.parse(fs.readFileSync(w + '/' + note + '/CONTENT_MAP.json'));
for (const r of manifest.files) assert.equal(sha(fs.readFileSync(w + '/' + r.path)), r.sha256);
const presentation = reviewedPresentation(w);
const emit = (file, bytes) => {
  const relative = path.relative(w, file);
  const output = relative.startsWith('apps/spdlog/src/content/docs/')
    ? presentation.preserve(relative, bytes.toString('utf8'))
    : bytes;
  if (check) {
    assert.ok(fs.existsSync(file), 'Missing canonical ' + file);
    assert.deepEqual(
      fs.readFileSync(file),
      Buffer.from(output),
      'Canonical regeneration differs ' + file
    );
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, output);
  }
};
const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const commit = manifest.software.commit,
  wiki = manifest.wiki.commit,
  licenseURL = base + '02-reference/01-license/',
  footer = fs.readFileSync(w + '/' + note + '/sources/wiki/_Footer.md', 'utf8'),
  rows = [];
const notes = {
  '3.-Custom-formatting).md':
    'The fixed official Wiki contains this unlinked one-line file. It is preserved as an original fragment, not claimed as a spdlog formatting example.',
  'README.md':
    'The benchmark figures and code examples below are the fixed original statements, not measurements or executed examples by Libx. The original register-several-loggers example explicitly marks its code as sic.',
  'CMake.md':
    'This dated Wiki states CMake 3.0+. The separately fixed spdlog 1.17.0 CMakeLists.txt declares cmake_minimum_required(VERSION 3.10...3.21): the minimum is 3.10 and 3.21 is the policy version, not an upper limit on the CMake version that may run. The original Wiki instructions are preserved.',
  'QuickStart.md':
    'The final user-defined-object example contains a namespace-scope friend declaration and access to the private code member. It is retained as written, without a claim that the example compiles.',
  'Sinks.md':
    'The original dist sink example uses the historical simple_file_sink_st name; the separately fixed 1.17.0 header uses basic_file_sink_st. Original code is retained.',
  'Custom-formatting.md':
    'This dated Wiki pattern table is not the complete spdlog 1.17.0 flag catalogue. The separately fixed README includes MDC and %&. Original flags and examples remain unchanged.',
  'Setting-up-JSON-logging-with-spdlog.md':
    'The original examples contain a nested set_pattern expression and curly quotes, and warn about escaping. They are preserved without a claim of successful compilation or safe serialization.',
  'Tweaking.md':
    'The original SPDLOG_NO_THREAD_ID text says %t is undefined; the separately fixed 1.17.0 tweakme.h comment says zero is logged. The original dated statement is preserved.',
  'Windows-unicode-filenames.md':
    'The original spd namespace alias is not declared on this page. It is retained without silently adding code.',
};
for (const item of map.items) {
  const raw = fs.readFileSync(w + '/' + item.source);
  assert.equal(sha(raw), item.sourceSHA256);
  const name = path.basename(item.source),
    slug = path.basename(item.canonical, '.md'),
    isReadme = name === 'README.md';
  let body = raw;
  const excluded = [];
  if (isReadme) {
    const lines = raw.toString().match(/[^\n]*\n|[^\n]+$/g);
    assert.equal(lines.length, 553);
    assert(lines[3].startsWith('[![ci]'));
    assert(lines[549].startsWith('### Powered by'));
    for (const [start, end, reason] of [
      [4, 7, 'Release/CI badge UI'],
      [548, 553, 'Sponsor separator/heading/logo UI'],
    ]) {
      const bytes = Buffer.from(lines.slice(start - 1, end).join(''));
      excluded.push({ start, end, reason, sha256: sha(bytes), bytes: bytes.length });
    }
    body = Buffer.from(
      lines.filter((_, i) => !(i >= 3 && i <= 6) && !(i >= 547 && i <= 552)).join('')
    );
  }
  const url = isReadme
    ? 'https://github.com/gabime/spdlog/blob/' + commit + '/README.md'
    : 'https://github.com/gabime/spdlog/wiki/' + encodeURIComponent(name.replace(/\.md$/, ''));
  const title = isReadme
    ? 'spdlog README'
    : name === '3.-Custom-formatting).md'
      ? 'Additional log pattern (original Wiki file)'
      : name.replace(/\.md$/, '').replace(/-/g, ' ');
  const provenance =
    '<aside data-editorial="provenance"><p>Unofficial presentation of ' +
    (isReadme
      ? 'the complete guide in the spdlog 1.17.0 README'
      : 'the official spdlog Wiki snapshot of 2025-10-15') +
    '. <a href="' +
    url +
    '">Original source</a>. Source SHA-256: <code>' +
    item.sourceSHA256 +
    '</code>. Software commit: <code>' +
    commit +
    '</code>.' +
    (isReadme
      ? ''
      : ' Wiki commit: <code>' +
        wiki +
        '</code>. This independent Wiki snapshot is not a manual tagged for spdlog 1.17.0.') +
    ' <a href="' +
    licenseURL +
    '">Full original licenses and notices</a>. This presentation, translations and version annotations are unofficial Libx changes.</p>' +
    (isReadme
      ? ''
      : '<p>No separate documentation license was identified for this Wiki. Under the approved operating policy, the software MIT License is applied to the Wiki with this annotation. This is an operational judgment, not newly obtained permission from the rights holder.</p>') +
    '</aside>' +
    (notes[name]
      ? '<aside data-editorial="source-note"><p>' + esc(notes[name]) + '</p></aside>'
      : '');
  const front =
    '---\ntitle: ' +
    JSON.stringify(title) +
    '\nlicenseSource: ' +
    (isReadme ? 'spdlog-readme' : 'spdlog-wiki') +
    '\ntoc:\n  maxLevel: 6\n---\n\n';
  const out = Buffer.concat([
    Buffer.from(front + provenance + '\n\n<div data-spdlog-source-body="' + slug + '">\n\n'),
    body,
    Buffer.from(
      '\n\n</div>\n' +
        (isReadme
          ? ''
          : '\n<aside data-editorial="original-copyright"><p>' + esc(footer) + '</p></aside>\n')
    ),
  ]);
  emit(w + '/' + item.canonical, out);
  const canonicalInput = a + '/meta/canonical-inputs/' + slug + '.md';
  emit(canonicalInput, body);
  rows.push({
    name,
    slug,
    source: w + '/' + item.source,
    sourceSHA256: item.sourceSHA256,
    canonicalInput,
    canonicalInputSHA256: sha(body),
    trial: w + '/' + item.canonical,
    canonicalSHA256: sha(out),
    title,
    excluded,
    sourceNote: notes[name] ?? null,
  });
}
const licenseFiles = ['LICENSE', 'fmt.license.rst', 'wiki/_Footer.md'];
let licenses =
  '---\ntitle: "Sources and original license notices"\nlicenseSource: spdlog-license\ntoc:\n  maxLevel: 6\n---\n\n# Sources and original license notices\n\nThe guide combines the spdlog 1.17.0 README at software commit `' +
  commit +
  '` and the independent official Wiki snapshot of 2025-10-15 at commit `' +
  wiki +
  '`. The Wiki is not claimed to be a manual tagged for 1.17.0. Original code examples, historical statements and notices are preserved. This is an unofficial presentation and Japanese translation project; Libx annotations identify presentation and version differences.\n\nNo separate documentation license was identified for the Wiki. Under the approved operating policy, the software MIT License is applied to the Wiki with an annotation on each page. This is an operational judgment, not newly obtained documentation permission. Third-party Japanese articles examined during candidate research are not reused. The optional fmt exception below applies to compiled machine-executable object form, not to document text.\n\n';
for (const file of licenseFiles) {
  licenses +=
    '## ' +
    file +
    '\n\n<pre data-original-notice="' +
    file +
    '" style="white-space:pre-wrap;overflow-wrap:anywhere">' +
    esc(fs.readFileSync(w + '/' + note + '/sources/' + file, 'utf8')) +
    '</pre>\n\n';
}
emit(a + '/src/content/docs/' + version + '/en/02-reference/01-license.md', licenses);
if (!check) {
  for (const row of rows)
    for (const key of ['source', 'canonicalInput', 'trial']) row[key] = path.relative(w, row[key]);
  fs.writeFileSync(a + '/meta/pages.json', JSON.stringify(rows, null, 2) + '\n');
}
console.log({
  guidePages: rows.length,
  noticePages: 1,
  sourceFiles: manifest.files.length,
  uiExclusions: rows.flatMap((x) => x.excluded),
});
