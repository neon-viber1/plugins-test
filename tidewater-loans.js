(function (root) {
  'use strict';

  // Loan and status rules for updating a Tidewater equipment record
  // (TW-REQ-3, TW-U-2..U-4, RULE-U-1, RULE-U-2). Decides only; saving is a separate step.
  // Every function takes today's date ('YYYY-MM-DD') as an argument and never reads the clock.
  // Functions return a new item and never change the one passed in.
  var STATUSES = ['Available', 'On loan', 'In repair', 'Retired'];
  var MAX_LOAN_DAYS = 14;
  var EXTENSION_DAYS = 7;
  var MAX_EXTENSIONS = 2;
  var DAY_MS = 86400000;

  var MSG = {
    retireOnLoan: 'Return the item before retiring it.',
    tooLong: 'Loans are limited to 14 days.',
    extendedTwice: 'This loan has already been extended twice.',
    badStatus: 'Choose a status from the list.',
    badTransition: 'That status change is not allowed.',
    useCheckOut: 'Use check out to lend an item.',
    retiredRestore: 'Only a Lab manager can restore a retired item.',
    badDate: 'Enter a date as YYYY-MM-DD.',
    notAvailable: 'Only an available item can be checked out.',
    borrower: 'Enter the name of the borrower.',
    pastDue: 'The due date cannot be before today.',
    notOnLoan: 'This item is not on loan.',
    overdue: 'An overdue loan cannot be extended. Return the item first.'
  };

  // RULE-U-1: allowed changes. Available -> On loan is only done through checkOut.
  var ALLOWED = {
    'Available': ['In repair', 'Retired'],
    'On loan': ['Available'],
    'In repair': ['Available'],
    'Retired': []
  };

  function fail(error) { return { ok: false, error: error, item: null }; }
  function copy(item) {
    var out = {};
    for (var k in item) if (Object.prototype.hasOwnProperty.call(item, k)) out[k] = item[k];
    return out;
  }

  // Parses 'YYYY-MM-DD' to UTC ms, or null when malformed or impossible.
  function parseDate(s) {
    if (typeof s !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(t);
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return t;
  }
  function formatDate(t) { return new Date(t).toISOString().slice(0, 10); }

  function changeStatus(item, newStatus, opts) {
    if (!item || STATUSES.indexOf(item.status) === -1 || STATUSES.indexOf(newStatus) === -1) return fail(MSG.badStatus);
    var from = item.status;
    var role = opts && opts.role;
    if (from === 'On loan' && newStatus === 'Retired') return fail(MSG.retireOnLoan);
    if (newStatus === 'On loan' && from === 'Available') return fail(MSG.useCheckOut);
    if (from === 'Retired' && newStatus === 'Available') {
      if (role !== 'Lab manager') return fail(MSG.retiredRestore);
    } else if (ALLOWED[from].indexOf(newStatus) === -1) {
      return fail(MSG.badTransition);
    }
    var out = copy(item);
    out.status = newStatus;
    if (from === 'On loan') {
      out.borrower = null;
      out.loanDue = null;
      out.extensionsUsed = 0;
    }
    return { ok: true, error: null, item: out };
  }

  function checkOut(item, borrower, dueDate, today) {
    if (!item || item.status !== 'Available') return fail(MSG.notAvailable);
    if (borrower === undefined || borrower === null || String(borrower).trim() === '') return fail(MSG.borrower);
    var due = parseDate(dueDate);
    var now = parseDate(today);
    if (due === null || now === null) return fail(MSG.badDate);
    if (due < now) return fail(MSG.pastDue);
    if ((due - now) / DAY_MS > MAX_LOAN_DAYS) return fail(MSG.tooLong);
    var out = copy(item);
    out.status = 'On loan';
    out.borrower = String(borrower).trim();
    out.loanDue = formatDate(due);
    out.extensionsUsed = 0;
    out.loansToDate = (item.loansToDate || 0) + 1;
    return { ok: true, error: null, item: out };
  }

  // Overdue is checked before the extension count, so an overdue loan always reports MSG.overdue.
  function extendLoan(item, today) {
    if (!item || item.status !== 'On loan') return fail(MSG.notOnLoan);
    var due = parseDate(item.loanDue);
    var now = parseDate(today);
    if (due === null || now === null) return fail(MSG.badDate);
    if (due < now) return fail(MSG.overdue);
    var used = item.extensionsUsed || 0;
    if (used >= MAX_EXTENSIONS) return fail(MSG.extendedTwice);
    var out = copy(item);
    out.loanDue = formatDate(due + EXTENSION_DAYS * DAY_MS);
    out.extensionsUsed = used + 1;
    return { ok: true, error: null, item: out };
  }

  var api = {
    STATUSES: STATUSES,
    MAX_LOAN_DAYS: MAX_LOAN_DAYS,
    EXTENSION_DAYS: EXTENSION_DAYS,
    MAX_EXTENSIONS: MAX_EXTENSIONS,
    MESSAGES: MSG,
    changeStatus: changeStatus,
    checkOut: checkOut,
    extendLoan: extendLoan
  };
  root.TidewaterLoans = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
