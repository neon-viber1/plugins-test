(function (root) {
  'use strict';

  // One entry per feature. Adding a feature only needs a new entry here.
  var FEATURES = {
    'live-boards': {
      title: 'Live boards',
      lead: 'See every card move as your team works.',
      steps: [
        { title: 'Create a board', text: 'Start from a template or name your own columns.' },
        { title: 'Bring your team', text: 'Everyone sees the same board, updated live.' },
        { title: 'Watch work move', text: 'Cards move the moment someone drags them.' }
      ],
      questions: [
        { question: 'Do boards update without refreshing?', answer: 'Yes. Every change appears for everyone on the board within a second.' },
        { question: 'How many boards can I make?', answer: 'Starter includes one board; Team and Enterprise are unlimited.' },
        { question: 'Can I export a board?', answer: 'Yes, as CSV or as a read-only link.' }
      ],
      related: ['smart-triage', 'release-notes']
    },
    'smart-triage': {
      title: 'Smart triage',
      lead: 'New requests are sorted before you open them.',
      steps: [
        { title: 'Connect a request inbox', text: 'Forward email or a form to your board.' },
        { title: 'Orbit labels each request', text: 'Bug, feature or chore, with a priority.' },
        { title: 'Review the queue', text: 'Accept or relabel in one click.' }
      ],
      questions: [
        { question: 'Can I change a label?', answer: 'Yes. Orbit learns from every correction.' },
        { question: 'Which languages work?', answer: 'English, German, French and Spanish in the beta.' },
        { question: 'Is triage on by default?', answer: 'Yes, for new boards. Turn it off per board.' }
      ],
      related: ['live-boards', 'integrations']
    },
    'release-notes': {
      title: 'Release notes',
      lead: 'Draft notes from what actually shipped.',
      steps: [
        { title: 'Pick a release', text: 'Choose the cards that shipped.' },
        { title: 'Orbit drafts the notes', text: 'Grouped into new, improved and fixed.' },
        { title: 'Edit and share', text: 'Publish to a page or copy as Markdown.' }
      ],
      questions: [
        { question: 'Where do the drafts come from?', answer: 'From the titles and summaries of the shipped cards.' },
        { question: 'Can I keep my own format?', answer: 'Yes. Save a template and Orbit follows it.' },
        { question: 'Can I schedule them?', answer: 'Not in the beta.' }
      ],
      related: ['live-boards', 'audit-log']
    },
    'integrations': {
      title: 'Integrations',
      lead: 'Connect GitHub, Slack and Figma in a click.',
      steps: [
        { title: 'Choose a tool', text: 'GitHub, Slack or Figma.' },
        { title: 'Approve the connection', text: 'Orbit asks only for what it needs.' },
        { title: 'Work where you are', text: 'Cards link to pull requests, threads and frames.' }
      ],
      questions: [
        { question: 'Which tools are supported?', answer: 'GitHub, Slack and Figma, with more after the beta.' },
        { question: 'Can I disconnect later?', answer: 'Yes, at any time from board settings.' },
        { question: 'Do integrations cost extra?', answer: 'No. They are included in every plan.' }
      ],
      related: ['smart-triage', 'roles-and-access']
    },
    'roles-and-access': {
      title: 'Roles and access',
      lead: 'Give each team exactly the access it needs.',
      steps: [
        { title: 'Invite people', text: 'Add teammates by email.' },
        { title: 'Pick a role', text: 'Viewer, editor or admin.' },
        { title: 'Adjust per board', text: 'Give a team more on the boards it owns.' }
      ],
      questions: [
        { question: 'What can viewers do?', answer: 'Read boards and comment, but not move cards.' },
        { question: 'Can I have more than one admin?', answer: 'Yes. We recommend at least two.' },
        { question: 'Do guests count as seats?', answer: 'Viewers are free on Team plans.' }
      ],
      related: ['audit-log', 'integrations']
    },
    'audit-log': {
      title: 'Audit log',
      lead: 'Every change, who made it and when.',
      steps: [
        { title: 'Open the log', text: 'Every board has one.' },
        { title: 'Filter what matters', text: 'By person, card or date.' },
        { title: 'Export for review', text: 'Download a CSV for any range.' }
      ],
      questions: [
        { question: 'How long is history kept?', answer: 'Twelve months on Team, unlimited on Enterprise.' },
        { question: 'Can entries be edited?', answer: 'No. The log is append-only.' },
        { question: 'Is the log on Starter?', answer: 'The last seven days are.' }
      ],
      related: ['roles-and-access', 'release-notes']
    }
  };

  root.FEATURES = FEATURES;
  if (typeof module !== 'undefined' && module.exports) module.exports = FEATURES;
})(typeof window !== 'undefined' ? window : globalThis);
