(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OrionBackupSecurity = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const ARRAY_KEYS = new Set(['orionFavorites', 'orionHistory', 'orionNotices', 'labHomeOrder']);
  const OBJECT_KEYS = new Set([
    'orionProgress', 'orionRatings', 'orionStatuses', 'orionViews', 'orionReader',
    'orionTheme', 'orionLastSessionV2', 'orionLastSession', 'labChapterRead',
    'labLastRead', 'labHome', 'labNotify', 'labNoticeRead', 'labReader',
    'labReaderExtra', 'labNotes', 'labPage', 'labAppearance', 'labSettings'
  ]);
  const JSON_KEYS = new Set([...ARRAY_KEYS, ...OBJECT_KEYS, 'labTime', 'labTheme', 'labSize', 'labFavoriteSort']);
  const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
  const MAX_VALUE_LENGTH = 15 * 1024 * 1024;
  function invalid(key) { throw new Error('Invalid data format for ' + key + '.'); }
  function isRecord(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
  function finite(value) { return typeof value === 'number' && Number.isFinite(value); }
  function color(value) { return typeof value === 'string' && HEX_COLOR.test(value); }
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }
  function sanitizeTheme(value) {
    const input = isRecord(value) ? value : {};
    const intensity = Number(input.intensity);
    return {
      accent: color(input.accent) ? input.accent : '#ed167d',
      glow: color(input.glow) ? input.glow : '#8d48ff',
      intensity: Number.isFinite(intensity) && intensity >= 0 && intensity <= 100 ? intensity : 0
    };
  }
  function validateStoredValue(key, raw) {
    if (typeof raw !== 'string' || raw.length > MAX_VALUE_LENGTH) invalid(key);
    if (key === 'labDirection') {
      if (raw !== 'ltr' && raw !== 'rtl') invalid(key);
      return;
    }
    if (key === 'labLight') {
      if (!/^\d{1,3}$/.test(raw) || Number(raw) < 40 || Number(raw) > 120) invalid(key);
      return;
    }
    if (!JSON_KEYS.has(key)) invalid(key);
    let value;
    try { value = JSON.parse(raw); } catch (_) { invalid(key); }
    if (ARRAY_KEYS.has(key)) {
      if (!Array.isArray(value) || value.length > 10000) invalid(key);
      if (key === 'orionFavorites' && !value.every(item => Number.isSafeInteger(item) && item >= 0)) invalid(key);
      if (key === 'orionHistory' && !value.every(item =>
        isRecord(item) && typeof item.title === 'string' && item.title.length <= 300 &&
        typeof item.chapter === 'string' && item.chapter.length <= 100 &&
        (item.time === undefined || finite(item.time)) &&
        (item.pageRatio === undefined || (finite(item.pageRatio) && item.pageRatio >= 0 && item.pageRatio <= 1)))) invalid(key);
      if (key === 'orionNotices' && !value.every(item =>
        isRecord(item) && typeof item.title === 'string' && item.title.length <= 300 &&
        typeof item.text === 'string' && item.text.length <= 2000 &&
        (item.time === undefined || finite(item.time)))) invalid(key);
      if (key === 'labHomeOrder' && !value.every(item => typeof item === 'string' && item.length <= 80)) invalid(key);
      return;
    }
    if (key === 'labTime') {
      if (!finite(value) || value < 0) invalid(key);
      return;
    }
    if (key === 'labTheme') {
      if (value !== 'dark' && value !== 'light') invalid(key);
      return;
    }
    if (key === 'labSize') {
      if (!['small', 'normal', 'large'].includes(value)) invalid(key);
      return;
    }
    if (key === 'labFavoriteSort') return;
    if (key === 'labLastRead' && value === null) return;
    if (!isRecord(value)) invalid(key);
    if (key === 'orionTheme') {
      if ((value.accent !== undefined && !color(value.accent)) ||
          (value.glow !== undefined && !color(value.glow)) ||
          (value.intensity !== undefined && (!finite(value.intensity) || value.intensity < 0 || value.intensity > 100))) invalid(key);
    } else if (key === 'orionRatings') {
      if (!Object.values(value).every(rating => Number.isInteger(rating) && rating >= 1 && rating <= 5)) invalid(key);
    } else if (key === 'orionStatuses') {
      if (!Object.values(value).every(status => ['none', 'reading', 'completed', 'paused', 'plan'].includes(status))) invalid(key);
    } else if (key === 'orionViews') {
      if (!Object.values(value).every(views => Array.isArray(views) && views.length <= 100000 && views.every(finite))) invalid(key);
    } else if (key === 'orionProgress') {
      if (!Object.values(value).every(progress =>
        isRecord(progress) &&
        (progress.scrollY === undefined || (finite(progress.scrollY) && progress.scrollY >= 0)) &&
        (progress.ratio === undefined || (finite(progress.ratio) && progress.ratio >= 0 && progress.ratio <= 1)) &&
        (progress.updated === undefined || finite(progress.updated)))) invalid(key);
    } else if (key === 'orionReader') {
      if ((value.mode !== undefined && !['vertical', 'single'].includes(value.mode)) ||
          (value.width !== undefined && !['70%', '85%', '95%', '100%'].includes(value.width)) ||
          (value.imm !== undefined && typeof value.imm !== 'boolean') ||
          (value.speed !== undefined && (!finite(value.speed) || value.speed < 10 || value.speed > 300))) invalid(key);
    } else if (key === 'labChapterRead') {
      if (!Object.values(value).every(chapters =>
        Array.isArray(chapters) && chapters.length <= 10000 &&
        chapters.every(chapter => Number.isSafeInteger(chapter) && chapter > 0))) invalid(key);
    } else if (key === 'labHome' || key === 'labNotify' || key === 'labNoticeRead') {
      if (!Object.values(value).every(flag => typeof flag === 'boolean')) invalid(key);
    } else if (key === 'labReader') {
      if ((value.background !== undefined && !color(value.background)) ||
          (value.gap !== undefined && (!finite(value.gap) || value.gap < 0 || value.gap > 32))) invalid(key);
    } else if (key === 'labReaderExtra') {
      if ((value.fit !== undefined && !['contain', 'auto'].includes(value.fit)) ||
          (value.transition !== undefined && !['none', 'fade'].includes(value.transition))) invalid(key);
    } else if (key === 'labNotes') {
      if (!Object.values(value).every(note => typeof note === 'string' && note.length <= MAX_VALUE_LENGTH)) invalid(key);
    } else if (key === 'labPage') {
      if (!Object.values(value).every(page => Number.isSafeInteger(page) && page >= 0)) invalid(key);
    }
  }
  function createBackup(storage, keys, now) {
    const data = {};
    keys.forEach(key => { const value = storage.getItem(key); if (value !== null) data[key] = value; });
    return { format: 'orion-backup', version: 2, createdAt: (now || new Date()).toISOString(), data: data };
  }
  function readBackup(source, keys) {
    let backup;
    try { backup = typeof source === 'string' ? JSON.parse(source) : source; }
    catch (_) { throw new Error('This is not a valid ORION backup.'); }
    if (!isRecord(backup) || !isRecord(backup.data)) throw new Error('This is not a valid ORION backup.');
    const current = backup.format === 'orion-backup' && [1, 2].includes(backup.version);
    const legacy = backup.orion === 1;
    if (!current && !legacy) throw new Error('This is not a valid ORION backup.');
    const allowed = new Set(keys);
    const entries = Object.entries(backup.data).filter(entry => allowed.has(entry[0]));
    if (!entries.length) throw new Error('No compatible ORION data was found in this file.');
    entries.forEach(entry => validateStoredValue(entry[0], entry[1]));
    return entries;
  }
  function restoreBackup(entries, storage) {
    if (!Array.isArray(entries) || !entries.every(entry =>
      Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string' && typeof entry[1] === 'string')) {
      throw new Error('Invalid backup data.');
    }
    const previous = entries.map(entry => [entry[0], storage.getItem(entry[0])]);
    try {
      entries.forEach(entry => storage.setItem(entry[0], entry[1]));
    } catch (error) {
      let rollbackError = null;
      previous.forEach(entry => {
        try {
          if (entry[1] === null) storage.removeItem(entry[0]);
          else storage.setItem(entry[0], entry[1]);
        } catch (failure) { rollbackError = rollbackError || failure; }
      });
      if (rollbackError) {
        const failure = new Error('Backup restore failed and rollback was incomplete.');
        failure.cause = error;
        failure.rollbackError = rollbackError;
        throw failure;
      }
      throw error;
    }
  }
  return { createBackup, readBackup, restoreBackup, escapeHtml, sanitizeTheme };
});
