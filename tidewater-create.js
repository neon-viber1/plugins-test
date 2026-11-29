(function (root) {
  'use strict';

  // Validation for creating a Tidewater equipment record (TW-REQ-3, RULE-C-1..C-5).
  // Validates only; saving is a separate step.
  var CATEGORIES = ['Sensor', 'Vessel gear', 'Computing', 'Safety'];
  var CONDITIONS = ['New', 'Good', 'Worn', 'Damaged'];
  var HIGH_VALUE = 10000;
  var MAX_VALUE = 250000;

  var MSG = {
    tagPattern: 'Asset tag must look like TW-0042.',
    tagInUse: 'That asset tag is already in use.',
    name: 'Name must be between 3 and 80 characters.',
    category: 'Choose a category from the list.',
    value: 'Purchase value must be between 0 and 250,000 with at most two decimals.',
    status: 'New equipment always starts as Available.',
    condition: 'Choose a condition from the list.',
    highValue: 'High-value item: check the insurance register.'
  };

  function isBlank(v) { return v === undefined || v === null || String(v).trim() === ''; }
  function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }

  // Returns a number, or null when the value breaks RULE-C-4.
  function parseValue(v) {
    if (typeof v === 'number') {
      if (!isFinite(v)) return null;
      v = String(v);
      if (/e/i.test(v)) return null;
    } else if (typeof v === 'string') {
      v = v.trim();
    } else {
      return null;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
    var n = Number(v);
    return n <= MAX_VALUE ? n : null;
  }

  function validateCreate(input, existingTags) {
    input = input || {};
    var tags = existingTags || [];
    var errors = {};
    var warnings = [];

    var assetTag = text(input.assetTag);
    if (!/^TW-\d{4}$/.test(assetTag)) errors.assetTag = MSG.tagPattern;
    else if (tags.indexOf(assetTag) !== -1) errors.assetTag = MSG.tagInUse;

    var name = text(input.name);
    if (name.length < 3 || name.length > 80) errors.name = MSG.name;

    var category = input.category;
    if (CATEGORIES.indexOf(category) === -1) errors.category = MSG.category;

    var value = parseValue(input.purchaseValue);
    if (value === null) errors.purchaseValue = MSG.value;
    else if (value > HIGH_VALUE) warnings.push(MSG.highValue);

    if (!isBlank(input.status) && String(input.status) !== 'Available') errors.status = MSG.status;

    var condition = isBlank(input.condition) ? 'New' : String(input.condition);
    if (CONDITIONS.indexOf(condition) === -1) errors.condition = MSG.condition;

    var valid = Object.keys(errors).length === 0;
    return {
      valid: valid,
      errors: errors,
      warnings: warnings,
      record: valid ? {
        assetTag: assetTag,
        name: name,
        category: category,
        serialNumber: text(input.serialNumber),
        condition: condition,
        purchaseValue: value,
        storageLocation: text(input.storageLocation),
        status: 'Available'
      } : null
    };
  }

  var api = {
    CATEGORIES: CATEGORIES,
    CONDITIONS: CONDITIONS,
    HIGH_VALUE: HIGH_VALUE,
    MAX_VALUE: MAX_VALUE,
    MESSAGES: MSG,
    validateCreate: validateCreate
  };
  root.TidewaterCreate = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
