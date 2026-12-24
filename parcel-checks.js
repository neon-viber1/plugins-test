(function (root) {
  'use strict';

  // Checks for parcels: label, weight in grams and status changes.
  // Checks only; nothing is saved or sent.
  var MIN_WEIGHT_G = 40;
  var MAX_WEIGHT_G = 31250;

  var MSG = {
    label: 'Label must be PX- followed by 7 digits.',
    weight: 'Weight must be between 40 g and 31250 g.'
  };

  // Allowed changes. Every other change is refused.
  var ALLOWED = {
    received: ['sorted'],
    sorted: ['in_transit'],
    in_transit: ['delivered', 'returned'],
    delivered: [],
    returned: []
  };

  function result(error) { return { ok: error === null, error: error }; }

  function isLabel(v) { return typeof v === 'string' && /^PX-\d{7}$/.test(v); }

  // Accepts a number, or text holding a plain decimal number as a form field would give it.
  function isWeight(v) {
    if (typeof v === 'string') {
      if (!/^\d+(\.\d+)?$/.test(v.trim())) return false;
      v = Number(v);
    }
    return typeof v === 'number' && v >= MIN_WEIGHT_G && v <= MAX_WEIGHT_G;
  }

  // Reports one problem at a time; the label is checked first.
  function checkParcel(parcel) {
    parcel = parcel || {};
    if (!isLabel(parcel.label)) return result(MSG.label);
    if (!isWeight(parcel.weight)) return result(MSG.weight);
    return result(null);
  }

  function checkStatusChange(from, to) {
    var known = typeof from === 'string' && Object.prototype.hasOwnProperty.call(ALLOWED, from);
    if (known && ALLOWED[from].indexOf(to) !== -1) return result(null);
    return result('Status cannot change from ' + from + ' to ' + to + '.');
  }

  var api = {
    checkParcel: checkParcel,
    checkStatusChange: checkStatusChange
  };
  root.ParcelChecks = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
