import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hashFile, safePath, sha256 } from './ledger.mjs';
import { loadPresentationMaintenance } from './presentation-maintenance-v3.mjs';

export function reviewedPresentation(root) {
  let resolve;
  const resolveOriginal = (record) => {
    if (!resolve) {
      const operationsPath = safePath(root, 'docs/notes/project-expansion/OPERATIONS.json');
      const references = fs.existsSync(operationsPath)
        ? JSON.parse(fs.readFileSync(operationsPath, 'utf8')).presentationMaintenance
        : [];
      const errors = [];
      resolve = loadPresentationMaintenance(
        root,
        references,
        { safePath, hashFile, sha256 },
        errors
      );
      assert.deepEqual(errors, []);
    }
    return resolve(record);
  };
  return {
    matchesTree(directory, { before, after, matches }) {
      if (matches) return true;
      if (before.length !== after.length) return false;
      return after.every((record, index) => {
        const current = before[index];
        return (
          current.path === record.path &&
          (current.sha256 === record.sha256 ||
            resolveOriginal({ path: directory + '/' + record.path, sha256: record.sha256 }) !==
              undefined)
        );
      });
    },
    read(record) {
      const current = fs.readFileSync(safePath(root, record.path), 'utf8');
      if (sha256(current) === record.sha256) return current;
      const original = resolveOriginal(record);
      assert.ok(original !== undefined, 'Reviewed document bytes differ: ' + record.path);
      return original;
    },
    preserve(relative, generated) {
      const target = safePath(root, relative);
      if (!fs.existsSync(target)) return generated;
      const current = fs.readFileSync(target, 'utf8');
      if (current === generated) return generated;
      const original = resolveOriginal({ path: relative, sha256: sha256(generated) });
      return original === generated ? current : generated;
    },
  };
}
