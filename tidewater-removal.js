(function (root) {
  'use strict';

  // Rules for deleting, retiring and restoring a Tidewater equipment record
  // (TW-REQ-3, TW-D-1..TW-D-4, RULE-D-1..D-3). Decides only; nothing is saved.
  // Today's date and the user's role are always passed in; the clock is never read.
  var ROLES = { manager: 'Lab manager', viewer: 'Viewer', borrower: 'Borrower' };
  var RECYCLE_DAYS = 30;

  // forbidden, historyOnly and tagInUse are the wording from the requirement page.
  // onLoan, expired, tagMismatch, alreadyRetired and badDate are our own wording.
  var MSG = {
    forbidden: 'Only a lab manager can do that.',
    historyOnly: 'This item has loan history and can only be retired.',
    tagInUse: 'That asset tag is now in use.',
    onLoan: 'An item that is on loan must be returned first.',
    alreadyRetired: 'This item is already retired.',
    expired: 'This item was deleted more than 30 days ago and can no longer be restored.',
    tagMismatch: 'Type the asset tag exactly as shown to confirm.',
    badDate: 'The deletion date is missing or not valid, so this item cannot be restored.',
    notRemoved: 'This item has not been deleted or retired.'
  };

  var DAY_MS = 86400000;

  function isManager(role) { return role === ROLES.manager; }
  function forbidden() { return { allowed: false, status: 403, message: MSG.forbidden }; }

  // Accepts a Date or a YYYY-MM-DD string; returns a UTC day number or null.
  function dayNumber(d) {
    var y, m, day;
    if (d instanceof Date) {
      if (isNaN(d.getTime())) return null;
      return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
    }
    var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof d === 'string' ? d.trim() : '');
    if (!match) return null;
    y = +match[1]; m = +match[2]; day = +match[3];
    var t = Date.UTC(y, m - 1, day);
    var chk = new Date(t);
    if (chk.getUTCFullYear() !== y || chk.getUTCMonth() !== m - 1 || chk.getUTCDate() !== day) return null;
    return Math.floor(t / DAY_MS);
  }

  // RULE-D-1. A missing or invalid loansToDate counts as having history (Retire, never delete).
  function removalOptions(item, role) {
    if (!isManager(role)) return { action: null, status: 403, message: MSG.forbidden };
    item = item || {};
    if (item.status === 'On loan') return { action: null, status: 409, message: MSG.onLoan };
    if (item.status === 'Retired') return { action: null, status: 409, message: MSG.alreadyRetired };
    var n = item.loansToDate;
    if (typeof n === 'number' && isFinite(n) && n === 0) return { action: 'Delete', status: 200, message: '' };
    return { action: 'Retire', status: 200, message: '' };
  }

  function confirmationPrompt(item, action) {
    return 'Type ' + item.assetTag + ' to ' + String(action).toLowerCase() + ' ' + item.name + '.';
  }

  // Case-sensitive, no trimming.
  function checkRemoval(item, role, action, typedTag) {
    var opt = removalOptions(item, role);
    if (opt.action === null) return { allowed: false, status: opt.status, message: opt.message, confirmEnabled: false };
    if (action !== opt.action) {
      var msg = action === 'Delete' ? MSG.historyOnly : 'Only ' + opt.action.toLowerCase() + ' is available for this item.';
      return { allowed: false, status: 409, message: msg, confirmEnabled: false };
    }
    var ok = typeof typedTag === 'string' && typedTag === item.assetTag;
    return {
      allowed: true, status: 200, action: opt.action,
      message: ok ? '' : MSG.tagMismatch,
      prompt: confirmationPrompt(item, opt.action),
      confirmEnabled: ok
    };
  }

  // RULE-D-3. A deleted item (has deletedOn) restores for RECYCLE_DAYS days inclusive;
  // a retired item restores at any time and returns to Available.
  function checkRestore(item, role, today, existingTags) {
    if (!isManager(role)) return forbidden();
    item = item || {};
    if (existingTags && existingTags.indexOf(item.assetTag) !== -1) {
      return { allowed: false, status: 409, message: MSG.tagInUse };
    }
    if (item.deletedOn !== undefined && item.deletedOn !== null) {
      var a = dayNumber(item.deletedOn), b = dayNumber(today);
      if (a === null || b === null) return { allowed: false, status: 400, message: MSG.badDate };
      var days = b - a;
      if (days < 0) return { allowed: false, status: 400, message: MSG.badDate, daysSinceDeleted: days };
      if (days > RECYCLE_DAYS) return { allowed: false, status: 410, message: MSG.expired, daysSinceDeleted: days };
      return { allowed: true, status: 200, message: '', daysSinceDeleted: days, newStatus: 'Available' };
    }
    if (item.status === 'Retired') return { allowed: true, status: 200, message: '', newStatus: 'Available' };
    return { allowed: false, status: 409, message: MSG.notRemoved };
  }

  var api = {
    ROLES: ROLES,
    RECYCLE_DAYS: RECYCLE_DAYS,
    MESSAGES: MSG,
    removalOptions: removalOptions,
    confirmationPrompt: confirmationPrompt,
    checkRemoval: checkRemoval,
    checkRestore: checkRestore
  };
  root.TidewaterRemoval = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
