'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const security = require('../assets/js/backup-security.js');

const keys = [
  'orionFavorites', 'orionHistory', 'orionProgress', 'orionRatings', 'orionStatuses',
  'orionViews', 'orionReader', 'orionTheme', 'orionLastSessionV2', 'orionLastSession',
  'orionNotices', 'labChapterRead', 'labLastRead', 'labHome', 'labHomeOrder',
  'labNotify', 'labNoticeRead', 'labReader', 'labReaderExtra', 'labDirection',
  'labLight', 'labNotes', 'labPage', 'labTime', 'labTheme', 'labSize',
  'labFavoriteSort', 'labAppearance', 'labSettings'
];

class MemoryStorage {
  constructor(initial = {}) { this.values = new Map(Object.entries(initial)); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}
function payload(data, format = 'orion-backup', version = 2) {
  return { format, version, data };
}
function legacyPayload(data) { return { orion: 1, data }; }

test('malicious history text is escaped and malicious theme values are rejected', () => {
  const title = '<img src=x onerror="alert(1)">';
  const chapter = '<svg onload="alert(2)">';
  const entries = security.readBackup(JSON.stringify(payload({
    orionHistory: JSON.stringify([{ title, chapter, time: 1 }])
  })), keys);
  const history = JSON.parse(entries[0][1]);
  assert.equal(security.escapeHtml(history[0].title), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(security.escapeHtml(history[0].chapter), '&lt;svg onload=&quot;alert(2)&quot;&gt;');

  const source = fs.readFileSync(path.join(__dirname, '../assets/js/inline-02.js'), 'utf8');
  assert.match(source, /aria-label="Select \$\{escapeHtml\(x\.title\)\}"/);
  assert.match(source, />\$\{escapeHtml\(x\.title\)\}<\/b><small><em>\$\{escapeHtml\(x\.chapter\)\}<\/em>/);
  assert.throws(() => security.readBackup(JSON.stringify(payload({
    orionTheme: JSON.stringify({ accent: '"><img src=x onerror=alert(1)>', glow: '#8d48ff', intensity: 0 })
  })), keys), /Invalid data format for orionTheme/);
  assert.deepEqual(security.sanitizeTheme({ accent: '"><img>', glow: 'url(javascript:1)', intensity: 999 }), {
    accent: '#ed167d', glow: '#8d48ff', intensity: 0
  });
});

test('rejects invalid backup formats and invalid stored data before restoration', () => {
  const invalid = [
    ['malformed JSON', '{'],
    ['unknown format', JSON.stringify({ format: 'other', version: 2, data: { orionFavorites: '[]' } })],
    ['unsupported current version', JSON.stringify(payload({ orionFavorites: '[]' }, 'orion-backup', 3))],
    ['array where object expected', JSON.stringify(payload({ orionTheme: '[]' }))],
    ['history record with wrong fields', JSON.stringify(payload({ orionHistory: JSON.stringify([{ title: 3, chapter: 'Chapter 1' }]) }))],
    ['invalid direction', JSON.stringify(legacyPayload({ labDirection: 'sideways' }))]
  ];
  for (const [name, value] of invalid) {
    assert.throws(() => security.readBackup(value, keys), undefined, name);
  }
});

test('restoration failure rolls back earlier writes', () => {
  class FailingStorage extends MemoryStorage {
    constructor(initial) { super(initial); this.failOnce = true; }
    setItem(key, value) {
      if (key === 'orionRatings' && this.failOnce) {
        this.failOnce = false;
        throw new Error('simulated quota failure');
      }
      super.setItem(key, value);
    }
  }
  const storage = new FailingStorage({ orionFavorites: '[0]', orionRatings: '{"0":5}' });
  assert.throws(() => security.restoreBackup([
    ['orionFavorites', '[1]'], ['orionRatings', '{"0":4}']
  ], storage), /simulated quota failure/);
  assert.equal(storage.getItem('orionFavorites'), '[0]');
  assert.equal(storage.getItem('orionRatings'), '{"0":5}');
});


test('clicking the real export control downloads a backup and reports its group count', async () => {
  const storage = new MemoryStorage({
    orionFavorites: '[0,2]',
    orionHistory: JSON.stringify([{ title: 'Orion Chronicles', chapter: 'Chapter 02', time: 123 }])
  });
  const elements = new Map();
  const makeElement = id => ({
    id, textContent: '', innerHTML: '', value: '', style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelector() { return null; },
    addEventListener() {},
    click() { this.wasClicked = true; },
    remove() {}
  });
  const getElement = id => {
    if (!elements.has(id)) elements.set(id, makeElement(id));
    return elements.get(id);
  };
  const blobs = new Map();
  let downloaded = null;
  const document = {
    getElementById: getElement,
    body: { appendChild() {} },
    createElement(tag) {
      const element = makeElement(tag);
      if (tag === 'a') element.click = function () { downloaded = { href: this.href, filename: this.download }; };
      return element;
    },
    querySelector() { return null; }
  };
  const context = {
    window: { OrionBackupSecurity: security },
    document,
    localStorage: storage,
    navigator: { onLine: true },
    Blob,
    URL: {
      createObjectURL(blob) { const href = 'blob:test-' + blobs.size; blobs.set(href, blob); return href; },
      revokeObjectURL() {}
    },
    addEventListener() {},
    setTimeout() { return 1; },
    clearTimeout() {},
    confirm() { return true; },
    location: { reload() {} }
  };
  const inline22 = fs.readFileSync(path.join(__dirname, '../assets/js/inline-22.js'), 'utf8');
  vm.runInNewContext(inline22, context, { filename: 'inline-22.js' });

  getElement('bkOut').onclick();
  assert.ok(downloaded, 'export click should create a download');
  assert.match(downloaded.filename, /^orion-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const exported = JSON.parse(await blobs.get(downloaded.href).text());
  assert.equal(exported.format, 'orion-backup');
  assert.equal(exported.version, 2);
  assert.equal(exported.data.orionFavorites, '[0,2]');
  assert.equal(exported.data.orionHistory, storage.getItem('orionHistory'));
  assert.equal(getElement('bkMsg').textContent, Object.keys(exported.data).length + ' data groups exported. Imported page images are kept separately in this browser.');
});

test('exports and reimports normal data, and keeps legacy orion:1 backups readable', () => {
  const original = new MemoryStorage({
    orionFavorites: '[0,2]',
    orionHistory: JSON.stringify([{ title: 'Orion Chronicles', chapter: 'Chapter 02', time: 123 }]),
    orionTheme: JSON.stringify({ accent: '#ed167d', glow: '#8d48ff', intensity: 20 }),
    labDirection: 'rtl',
    labLight: '100',
    labHomeOrder: JSON.stringify(['labResumeSection', 'popularGrid']),
    labLastRead: 'null'
  });
  const exported = security.createBackup(original, keys, new Date('2026-12-26T00:00:00.000Z'));
  assert.equal(exported.format, 'orion-backup');
  assert.equal(exported.version, 2);
  const entries = security.readBackup(JSON.stringify(exported), keys);
  const restored = new MemoryStorage();
  security.restoreBackup(entries, restored);
  for (const key of ['orionFavorites', 'orionHistory', 'orionTheme', 'labDirection', 'labLight', 'labHomeOrder', 'labLastRead']) {
    assert.equal(restored.getItem(key), original.getItem(key));
  }

  const versionOne = security.readBackup(JSON.stringify(payload({ orionFavorites: '[3]' }, 'orion-backup', 1)), keys);
  assert.equal(versionOne[0][0], 'orionFavorites');

  const legacy = legacyPayload({
    orionFavorites: '[1]',
    orionHistory: JSON.stringify([{ title: 'The Forgotten Kingdom', chapter: 'Chapter 01', time: 456 }]),
    labDirection: 'ltr',
    labLight: '80',
    labHomeOrder: JSON.stringify(['updates'])
  });
  const legacyEntries = security.readBackup(JSON.stringify(legacy), keys);
  const legacyRestored = new MemoryStorage();
  security.restoreBackup(legacyEntries, legacyRestored);
  assert.equal(legacyRestored.getItem('orionFavorites'), '[1]');
  assert.equal(legacyRestored.getItem('labDirection'), 'ltr');
  assert.equal(legacyRestored.getItem('labLight'), '80');
  assert.equal(legacyRestored.getItem('labHomeOrder'), JSON.stringify(['updates']));

  const source = fs.readFileSync(path.join(__dirname, '../assets/js/inline-22.js'), 'utf8');
  assert.match(source, /backupSecurity\.createBackup\(localStorage,backupKeys\)/);
  assert.match(source, /backupSecurity\.readBackup\(await file\.text\(\),backupKeys\)/);
  assert.match(source, /backupSecurity\.restoreBackup\(entries,localStorage\)/);
  const feature = fs.readFileSync(path.join(__dirname, '../assets/js/inline-07.js'), 'utf8');
  assert.match(feature, /OrionBackupSecurity\.sanitizeTheme\(theme\)/);
});
