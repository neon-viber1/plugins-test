(function (root) {
  'use strict';

  var STORAGE_KEY = 'orbit-demo-board';
  var COLUMNS = ['todo', 'doing', 'done'];
  var COLUMN_NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
  var LABELS = ['Bug', 'Feature', 'Chore'];
  var PRIORITIES = ['High', 'Medium', 'Low'];
  var RANK = { High: 0, Medium: 1, Low: 2 };

  // Label and priority each card gets from smart triage.
  var TRIAGE = {
    'update-onboarding-copy': { label: 'Chore', priority: 'Low' },
    'fix-flaky-export': { label: 'Bug', priority: 'High' },
    'dark-mode-for-boards': { label: 'Feature', priority: 'Medium' }
  };
  var IDS = ['update-onboarding-copy', 'fix-flaky-export', 'dark-mode-for-boards', 'slack-digest', 'faster-search'];

  // Buttons per column, in order: [target column, text].
  var MOVES = {
    todo: [['doing', 'Move to Doing →']],
    doing: [['todo', '← To do'], ['done', 'Move to Done →']],
    done: [['doing', '← Back to Doing']]
  };

  function createBoard() {
    return [
      { id: 'update-onboarding-copy', title: 'Update onboarding copy', column: 'todo', label: null, priority: null },
      { id: 'fix-flaky-export', title: 'Fix flaky export', column: 'todo', label: null, priority: null },
      { id: 'dark-mode-for-boards', title: 'Dark mode for boards', column: 'todo', label: null, priority: null },
      { id: 'slack-digest', title: 'Slack digest', column: 'doing', label: 'Feature', priority: 'Medium' },
      { id: 'faster-search', title: 'Faster search', column: 'done', label: 'Feature', priority: 'High' }
    ];
  }

  function cardsIn(board, column) {
    return board.filter(function (c) { return c.column === column; });
  }

  function counts(board) {
    var result = { todo: 0, doing: 0, done: 0 };
    board.forEach(function (c) { result[c.column]++; });
    return result;
  }

  function triagedCount(board) {
    return board.filter(function (c) { return c.label; }).length;
  }

  function statusText(board) {
    return board.length + ' cards · ' + triagedCount(board) + ' triaged';
  }

  // Returns a new board with the card moved to the end of `column`.
  function moveCard(board, id, column) {
    if (COLUMNS.indexOf(column) < 0) return board;
    var card = board.filter(function (c) { return c.id === id; })[0];
    if (!card || card.column === column) return board;
    var moved = Object.assign({}, card, { column: column });
    return board.filter(function (c) { return c.id !== id; }).concat([moved]);
  }

  // Labels every unlabelled card, then sorts To do High, Medium, Low.
  // Returns { board, labelled, message }.
  function triage(board) {
    var labelled = 0;
    var next = board.map(function (c) {
      var t = TRIAGE[c.id];
      if (c.label || !t) return c;
      labelled++;
      return Object.assign({}, c, { label: t.label, priority: t.priority });
    });
    if (labelled === 0) return { board: board, labelled: 0, message: 'Everything is already triaged.' };
    var todo = cardsIn(next, 'todo').map(function (c, i) { return { c: c, i: i }; });
    todo.sort(function (a, b) {
      var ra = a.c.priority in RANK ? RANK[a.c.priority] : 3;
      var rb = b.c.priority in RANK ? RANK[b.c.priority] : 3;
      return ra - rb || a.i - b.i;
    });
    var sorted = next.filter(function (c) { return c.column !== 'todo'; })
      .concat(todo.map(function (x) { return x.c; }));
    return {
      board: sorted,
      labelled: labelled,
      message: 'Smart triage labelled ' + labelled + (labelled === 1 ? ' card' : ' cards') + ' and sorted To do by priority.'
    };
  }

  function serialize(board) { return JSON.stringify(board); }

  // Returns the saved board, or the starting board when it is missing or unreadable.
  function parseBoard(text) {
    try {
      var data = JSON.parse(text);
      if (!Array.isArray(data) || data.length !== IDS.length) return createBoard();
      var seen = {};
      var start = createBoard();
      var board = data.map(function (c) {
        if (!c || typeof c !== 'object' || IDS.indexOf(c.id) < 0 || seen[c.id]) throw new Error('bad card');
        seen[c.id] = true;
        if (COLUMNS.indexOf(c.column) < 0) throw new Error('bad column');
        var label = c.label == null ? null : c.label;
        var priority = c.priority == null ? null : c.priority;
        if ((label === null) !== (priority === null)) throw new Error('bad tags');
        if (label !== null && (LABELS.indexOf(label) < 0 || PRIORITIES.indexOf(priority) < 0)) throw new Error('bad tags');
        var base = start.filter(function (s) { return s.id === c.id; })[0];
        return { id: base.id, title: base.title, column: c.column, label: label, priority: priority };
      });
      return board;
    } catch (e) {
      return createBoard();
    }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY, COLUMNS: COLUMNS, COLUMN_NAMES: COLUMN_NAMES, MOVES: MOVES,
    createBoard: createBoard, cardsIn: cardsIn, counts: counts, triagedCount: triagedCount,
    statusText: statusText, moveCard: moveCard, triage: triage, serialize: serialize, parseBoard: parseBoard
  };
  root.OrbitDemo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;
  var boardEl = document.getElementById('board');
  if (!boardEl) return;

  var tabsEl = document.getElementById('demo-tabs');
  var statusEl = document.getElementById('demo-status');
  var liveEl = document.getElementById('live');
  var triageBtn = document.getElementById('triage-btn');
  var resetBtn = document.getElementById('reset-btn');
  var mobile = root.matchMedia('(max-width: 639.98px)');
  var board;
  var activeTab = 'todo';

  function load() {
    try { return parseBoard(root.localStorage.getItem(STORAGE_KEY)); } catch (e) { return createBoard(); }
  }
  function save() {
    try { root.localStorage.setItem(STORAGE_KEY, serialize(board)); } catch (e) { /* storage unavailable */ }
  }
  function clearSaved() {
    try { root.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* storage unavailable */ }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderCard(card) {
    var li = el('li', 'demo-card');
    li.appendChild(el('h3', 'card-title', card.title));
    var tags = el('div', 'tags');
    if (card.label) {
      tags.appendChild(el('span', 'tag tag-' + card.label.toLowerCase(), card.label));
      tags.appendChild(el('span', 'tag tag-outline', card.priority + ' priority'));
    } else {
      tags.appendChild(el('span', 'tag tag-outline tag-needs', 'Needs triage'));
    }
    li.appendChild(tags);
    var actions = el('div', 'card-actions');
    MOVES[card.column].forEach(function (m) {
      var b = el('button', 'btn btn-small', m[1]);
      b.type = 'button';
      b.setAttribute('data-card', card.id);
      b.setAttribute('data-to', m[0]);
      b.setAttribute('aria-label', m[1] + ': ' + card.title);
      actions.appendChild(b);
    });
    li.appendChild(actions);
    return li;
  }

  function render() {
    var c = counts(board);
    boardEl.textContent = '';
    tabsEl.textContent = '';
    COLUMNS.forEach(function (col) {
      var selected = col === activeTab;
      var tab = el('button', 'demo-tab', '');
      tab.type = 'button';
      tab.id = 'tab-' + col;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('aria-controls', 'col-' + col);
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('data-col', col);
      tab.appendChild(el('span', null, COLUMN_NAMES[col]));
      tab.appendChild(el('span', 'tab-count', String(c[col])));
      tabsEl.appendChild(tab);

      var section = el('section', 'column');
      section.id = 'col-' + col;
      section.setAttribute('aria-labelledby', 'col-' + col + '-h');
      section.hidden = mobile.matches && !selected;
      if (mobile.matches) {
        section.setAttribute('role', 'tabpanel');
        section.setAttribute('aria-labelledby', 'tab-' + col);
      }
      var head = el('div', 'column-head');
      var h2 = el('h2', null, COLUMN_NAMES[col]);
      h2.id = 'col-' + col + '-h';
      head.appendChild(h2);
      var count = el('span', 'count', String(c[col]));
      count.setAttribute('aria-label', c[col] + (c[col] === 1 ? ' card' : ' cards'));
      head.appendChild(count);
      section.appendChild(head);
      var ul = el('ul', 'card-list');
      cardsIn(board, col).forEach(function (card) { ul.appendChild(renderCard(card)); });
      section.appendChild(ul);
      boardEl.appendChild(section);
    });
    statusEl.textContent = statusText(board);
  }

  function announce(text) { liveEl.textContent = text; }

  boardEl.addEventListener('click', function (event) {
    var btn = event.target.closest('button[data-card]');
    if (!btn) return;
    var id = btn.getAttribute('data-card');
    var to = btn.getAttribute('data-to');
    var card = board.filter(function (x) { return x.id === id; })[0];
    board = moveCard(board, id, to);
    activeTab = to;
    save();
    render();
    announce('Moved ' + card.title + ' to ' + COLUMN_NAMES[to] + '.');
    var next = boardEl.querySelector('button[data-card="' + id + '"]');
    if (next) next.focus();
  });

  var timer = null;
  triageBtn.addEventListener('click', function () {
    if (timer) return;
    triageBtn.disabled = true;
    triageBtn.textContent = 'Triaging…';
    timer = setTimeout(function () {
      timer = null;
      var result = triage(board);
      board = result.board;
      save();
      render();
      triageBtn.disabled = false;
      triageBtn.textContent = 'Run smart triage';
      announce(result.message);
    }, 600);
  });

  resetBtn.addEventListener('click', function () {
    if (timer) { clearTimeout(timer); timer = null; }
    triageBtn.disabled = false;
    triageBtn.textContent = 'Run smart triage';
    board = createBoard();
    activeTab = 'todo';
    clearSaved();
    render();
    announce('Demo reset to the starting board.');
  });

  tabsEl.addEventListener('click', function (event) {
    var tab = event.target.closest('[role=tab]');
    if (!tab) return;
    activeTab = tab.getAttribute('data-col');
    render();
    document.getElementById('tab-' + activeTab).focus();
  });
  tabsEl.addEventListener('keydown', function (event) {
    var i = COLUMNS.indexOf(activeTab);
    var n = null;
    if (event.key === 'ArrowRight') n = (i + 1) % COLUMNS.length;
    else if (event.key === 'ArrowLeft') n = (i + COLUMNS.length - 1) % COLUMNS.length;
    else if (event.key === 'Home') n = 0;
    else if (event.key === 'End') n = COLUMNS.length - 1;
    if (n === null) return;
    event.preventDefault();
    activeTab = COLUMNS[n];
    render();
    document.getElementById('tab-' + activeTab).focus();
  });

  var onChange = function () { render(); };
  if (mobile.addEventListener) mobile.addEventListener('change', onChange);
  else if (mobile.addListener) mobile.addListener(onChange);

  board = load();
  render();
})(typeof window !== 'undefined' ? window : globalThis);
