(function (root) {
  'use strict';

  // Only customers who approved publication. One entry per story; no logos or photos.
  var STORIES = [
    { company: 'Northwind Logistics', industry: 'Logistics', size: 120, metric: '-75% planning time', result: 'Weekly planning went from 6 hours to 90 minutes.', quote: 'Orbit is the first board our dispatchers actually keep open.', person: 'Priya Shah', role: 'Head of Operations' },
    { company: 'Fernhill Clinics', industry: 'Healthcare', size: 45, metric: '2x faster triage', result: 'Support requests reach the right desk twice as fast.', quote: "Requests land on the right desk before we've had coffee.", person: 'Marco Ruiz', role: 'Service Lead' },
    { company: 'Bluepeak Studio', industry: 'Design', size: 18, metric: '12x more release notes', result: 'Release notes every week instead of every quarter.', quote: 'Release notes went from a chore to a habit.', person: 'Lena Okafor', role: 'Producer' }
  ];
  var INDUSTRIES = ['All', 'Logistics', 'Healthcare', 'Design'];

  function filterStories(stories, industry) {
    return stories.filter(function (s) { return industry === 'All' || s.industry === industry; });
  }
  function initials(name) {
    return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
  }
  function countLabel(n) { return n + (n === 1 ? ' story' : ' stories'); }

  var api = { STORIES: STORIES, INDUSTRIES: INDUSTRIES, filterStories: filterStories, initials: initials, countLabel: countLabel };
  root.CustomersData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
