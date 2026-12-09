import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  convertProjectConfigJSONToRuntime,
  getProjectConfigValidationErrors,
  validateProjectConfigJSON,
} from '../../packages/project-config/src/config-schema.js';
import { stripJsonComments } from '../../packages/project-config/src/jsonc.js';

const validConfig = {
  paths: { baseUrlPrefix: '/docs', projectSlug: 'test' },
  language: {
    supported: ['en', 'ja'],
    default: 'en',
    displayNames: { en: 'English', ja: '日本語' },
  },
  translations: {
    en: {
      displayName: 'Docs',
      displayDescription: 'Documentation',
      categories: { guide: 'Guide' },
    },
    ja: {
      displayName: '文書',
      displayDescription: '文書です',
      categories: { guide: 'ガイド' },
    },
  },
  versioning: {
    versions: [
      {
        id: 'v1',
        name: 'Version 1',
        date: '2026-01-01T00:00:00.000Z',
        isLatest: true,
      },
    ],
  },
  licensing: {
    sources: [
      {
        id: 'original',
        name: 'Documentation',
        author: 'Maintainer',
        license: 'MIT',
        licenseUrl: 'https://opensource.org/licenses/MIT',
        sourceUrl: 'https://example.com/docs',
      },
    ],
    defaultSource: 'original',
    showAttribution: true,
    sourceLanguage: 'en',
  },
};

test('project config validation accepts a valid config and converts dates', () => {
  assert.equal(validateProjectConfigJSON(validConfig), true);
  if (!validateProjectConfigJSON(validConfig)) return;
  assert.equal(
    convertProjectConfigJSONToRuntime(validConfig).versioning.versions[0].date.toISOString(),
    '2026-01-01T00:00:00.000Z'
  );
});

test('project config validation rejects malformed languages and dates', () => {
  const invalidLanguage = {
    ...validConfig,
    language: { ...validConfig.language, supported: ['ja'], default: 'en' },
  };
  assert.equal(validateProjectConfigJSON(invalidLanguage), false);
  assert.match(getProjectConfigValidationErrors(invalidLanguage)[0], /language\.default/);
  assert.equal(
    validateProjectConfigJSON({
      ...validConfig,
      versioning: { versions: [{ id: 'v1', name: 'Version 1', date: 'invalid' }] },
    }),
    false
  );
});

test('project config validation rejects IDs that Astro would normalize or collide', () => {
  const dottedVersion = {
    ...validConfig,
    versioning: {
      versions: [
        {
          ...validConfig.versioning.versions[0],
          id: 'v3.5.1',
        },
      ],
    },
  };
  assert.equal(validateProjectConfigJSON(dottedVersion), false);
  assert.match(getProjectConfigValidationErrors(dottedVersion)[0], /v3-5-1/);

  const collidingVersion = {
    ...validConfig,
    translations: {
      ...validConfig.translations,
      en: { ...validConfig.translations.en, categories: { v1: 'Collision' } },
    },
  };
  assert.equal(validateProjectConfigJSON(collidingVersion), false);
  assert.match(getProjectConfigValidationErrors(collidingVersion)[0], /collide/);
});

test('project config validation rejects category IDs with directory order prefixes', () => {
  const orderedCategory = {
    ...validConfig,
    translations: {
      en: { ...validConfig.translations.en, categories: { '01-guide': 'Guide' } },
      ja: { ...validConfig.translations.ja, categories: { '01-guide': 'ガイド' } },
    },
  };

  assert.equal(validateProjectConfigJSON(orderedCategory), false);
  assert.match(getProjectConfigValidationErrors(orderedCategory)[0], /omit the numeric/);
});

test('stripJsonComments preserves comment-like content inside strings', () => {
  const parsed = JSON.parse(
    stripJsonComments('{ // comment\n "url": "https://example.com/a//b" /* block */ }')
  );
  assert.equal(parsed.url, 'https://example.com/a//b');
});

test('provenance metadata preserves valid bilingual notices and rejects malformed links', () => {
  const source = {
    ...validConfig.licensing.sources[0],
    copyrightNotice: 'Copyright (c) Maintainer',
    provenanceNotes: [{ en: 'Unofficial translation.', ja: '非公式訳。' }],
    attributionLinks: [
      { url: 'https://example.com/LICENSE', label: { en: 'License', ja: 'ライセンス' } },
    ],
  };
  const config = (value: unknown) => ({
    ...validConfig,
    licensing: { ...validConfig.licensing, sources: [value] },
  });
  assert.equal(validateProjectConfigJSON(config(source)), true);
  const input = config(source);
  if (!validateProjectConfigJSON(input)) throw new Error('Valid provenance rejected');
  assert.deepEqual(convertProjectConfigJSONToRuntime(input).licensing.sources[0], source);
  for (const invalid of [
    { ...source, copyrightNotice: 123 },
    { ...source, provenanceNotes: [{ en: 'Notice' }] },
    {
      ...source,
      attributionLinks: [
        { url: 'javascript:alert(1)', label: { en: 'License', ja: 'ライセンス' } },
      ],
    },
    {
      ...source,
      attributionLinks: [{ url: 'https://example.com/LICENSE', label: { en: 'License', ja: '' } }],
    },
  ])
    assert.equal(validateProjectConfigJSON(config(invalid)), false);
});

const templateConfig: unknown = JSON.parse(
  stripJsonComments(readFileSync('templates/docs-site/src/config/project.config.jsonc', 'utf8'))
);

test('帰属リンク設定は既存設定との互換性を保持し、不完全な訳語や安全でないURLを拒否する', () => {
  const config = templateConfig;
  assert.ok(validateProjectConfigJSON(config));
  const source = config.licensing.sources[0];
  const withAttributionLinks = (attributionLinks: unknown) => ({
    ...config,
    licensing: { ...config.licensing, sources: [{ ...source, attributionLinks }] },
  });
  const link = { url: 'https://example.org/AUTHORS', label: { en: 'Authors', ja: '著者一覧' } };
  assert.equal(validateProjectConfigJSON(withAttributionLinks([link])), true);
  assert.equal(
    validateProjectConfigJSON(
      withAttributionLinks([{ ...link, url: 'http://example.org/AUTHORS' }])
    ),
    true
  );
  for (const invalid of [
    { ...link, url: 'javascript:alert(1)' },
    { ...link, label: { en: 'Authors', ja: '' } },
    { ...link, label: { ja: '著者一覧' } },
    null,
  ])
    assert.equal(validateProjectConfigJSON(withAttributionLinks([invalid])), false);
});

test('任意の出典通知は両言語が揃い、既存の通知なし設定も受け入れる', () => {
  const config = templateConfig;
  assert.ok(validateProjectConfigJSON(config));
  const source = config.licensing.sources[0];
  const withProvenanceNotes = (provenanceNotes: unknown) => ({
    ...config,
    licensing: { ...config.licensing, sources: [{ ...source, provenanceNotes }] },
  });
  const note = { en: 'Recorded declaration', ja: '原文の声明' };
  assert.equal(validateProjectConfigJSON(withProvenanceNotes([note])), true);
  for (const invalid of [null, {}, [{ en: 'EN' }], [{ en: '', ja: 'JA' }], [null]])
    assert.equal(validateProjectConfigJSON(withProvenanceNotes(invalid)), false);
});
