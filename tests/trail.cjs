const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.resolve(process.argv[2] || 'dist');
const collectionKey = 'gerbagret.summer.1';
const walkKey = 'gerbagret.walk.2';
const areas = new Map([
  ['woods', ['Берёзовая опушка', 'На опушку']],
  ['grove', ['Тенистая роща', 'В рощу']],
  ['brook', ['У ручья', 'К ручью']],
  ['garden', ['Старый сад', 'В сад']],
]);
const approach = new Map([
  ['woods:grove', [317, 199]], ['grove:woods', [1203, 733]],
  ['woods:brook', [1240, 519]], ['brook:woods', [321, 780]],
  ['grove:garden', [1150, 192]], ['garden:grove', [820, 372]],
  ['brook:garden', [1348, 192]], ['garden:brook', [447, 778]],
]);
const expectedIds = [
  'oak', 'birch', 'willow', 'rowan', 'linden', 'maple',
  'aspen', 'alder', 'apple', 'pear', 'cherry', 'plum',
];

const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class Element {
  constructor(tag, id = '') {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.style = {};
    this.dataset = {};
    this.attributes = new Map();
    this.children = [];
    this.listeners = new Map();
    this.className = '';
    this.hidden = false;
    this.open = false;
    this.disabled = false;
    this.classList = {
      add: (...names) => {
        this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(' ');
      },
      remove: (...names) => {
        this.className = this.className.split(/\s+/).filter(name => !names.includes(name)).join(' ');
      },
      contains: name => this.className.split(/\s+/).includes(name),
      toggle: (name, state = !this.classList.contains(name)) => {
        if (state) this.classList.add(name);
        else this.classList.remove(name);
        return state;
      },
    };
  }

  get textContent() {
    return this.children.map(child => typeof child === 'string' ? child : child.textContent).join('');
  }

  set textContent(value) { this.replaceChildren(String(value)); }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.append(item); return item; }
  replaceChildren(...items) { this.children = items; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  removeAttribute(name) { this.attributes.delete(name); }
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus() {}

  addEventListener(type, listener, options) {
    const list = this.listeners.get(type) ?? [];
    list.push({ listener, once: options?.once });
    this.listeners.set(type, list);
  }

  dispatch(type, fields = {}) {
    const event = { target: this, currentTarget: this, preventDefault() {}, ...fields };
    this['on' + type]?.call(this, event);
    const list = this.listeners.get(type) ?? [];
    this.listeners.set(type, list.filter(entry => !entry.once));
    for (const { listener } of list) listener.call(this, event);
  }

  click() {
    assert(!this.disabled, 'Cannot click a disabled control: ' + (this.id || label(this)));
    assert(!this.hidden, 'Cannot click a hidden control: ' + (this.id || label(this)));
    assert(this.onclick || this.listeners.has('click'), 'Missing click handler: ' + (this.id || label(this)));
    this.dispatch('click');
  }

  querySelectorAll(selector) {
    const matches = el => selector.startsWith('.')
      ? el.classList.contains(selector.slice(1))
      : selector.startsWith('#') ? el.id === selector.slice(1) : el.tagName === selector.toUpperCase();
    const elements = this.children.filter(child => child instanceof Element);
    return elements.flatMap(el => [...(matches(el) ? [el] : []), ...el.querySelectorAll(selector)]);
  }

  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}

const noOp = () => {};
const gradient = () => ({ addColorStop: noOp });
const drawing = {
  save: noOp, restore: noOp, beginPath: noOp, closePath: noOp, moveTo: noOp, lineTo: noOp,
  setTransform: noOp, resetTransform: noOp, translate: noOp, scale: noOp, rotate: noOp, clip: noOp,
  drawImage: noOp, clearRect: noOp, fillRect: noOp, strokeRect: noOp, fill: noOp, stroke: noOp,
  arc: noOp, ellipse: noOp, fillText: noOp, strokeText: noOp,
  createRadialGradient: gradient, createLinearGradient: gradient, measureText: text => ({ width: text.length * 8 }),
};

class Canvas extends Element {
  constructor(id) { super('canvas', id); }
  getContext(type) {
    assert.equal(type, '2d');
    const ctx = Object.create(drawing);
    ctx.setTransform = (a, b, c, d, e, f) => { this.transform = { a, d, e, f }; };
    return ctx;
  }

  walkTo(x, y) {
    const { a, d, e, f } = this.transform;
    const clientX = a * x + e;
    const clientY = d * y + f;
    assert(clientX >= 0 && clientX < this.width && clientY >= 0 && clientY < this.height,
      'Trail waypoint is outside the canvas: ' + [x, y, clientX, clientY].join(', '));
    this.dispatch('pointerdown', { button: 0, isPrimary: true, clientX, clientY });
  }
  toDataURL() { return 'data:image/png;base64,smoke'; }
}

class Image extends Element {
  constructor() {
    super('img');
    this.width = this.naturalWidth = 1672;
    this.height = this.naturalHeight = 941;
  }

  async decode() {
    const localFile = path.join(dist, decodeURI(this.src.split('?')[0]));
    assert(fs.statSync(localFile).isFile(), 'Missing image ' + this.src);
  }
}

class Shape {
  rect() {}
  addPath() {}
}

const label = el => [el.getAttribute('aria-label'), el.getAttribute('title'), el.title, el.textContent].filter(Boolean).join(' ');
const buttonFor = (session, id, name) => {
  const all = session.el(id).querySelectorAll('button');
  const candidates = all.filter(button => label(button).includes(name));
  assert.equal(candidates.length, 1, 'Expected one button for ' + name + ' in #' + id + ' among ' + all.map(label).join(' | '));
  return candidates[0];
};

async function start(entries = new Map()) {
  const elements = new Map();
  const html = read('index.html');
  for (const [, tag, id, tail] of html.matchAll(/<([a-z]+)\b[^>]*?\bid="([^"]+)"([^>]*)>/gi)) {
    const element = tag === 'canvas' ? new Canvas(id) : new Element(tag, id);
    element.hidden = /\bhidden\b/.test(tail);
    elements.set(id, element);
  }
  elements.get('collection').append(new Element('h2'));
  const document = new Element('document');
  document.getElementById = id => elements.get(id) ?? null;
  document.querySelector = selector => selector.startsWith('#') ? document.getElementById(selector.slice(1)) : null;
  document.createElement = tag => tag === 'canvas' ? new Canvas() : new Element(tag);
  document.body = new Element('body');

  const win = new Element('window');
  const pending = new Map();
  const journal = [];
  const errors = [];
  const cues = [];
  let now = 0;
  let frame = 0;
  let activeBook;
  win.forestAudio = { setEnabled: noOp, start: noOp, cue: cue => cues.push(cue), step: noOp };
  win.openJournal = options => {
    assert(!activeBook, 'Another journal is still open');
    assert.equal(typeof options.onClose, 'function');
    journal.push(options);
    activeBook = options;
  };
  const env = vm.createContext({
    window: win, document, Image, HTMLCanvasElement: Canvas, Path2D: Shape, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    matchMedia: () => ({ matches: true, addEventListener: noOp }),
    localStorage: {
      getItem: key => entries.get(key) ?? null,
      setItem: (key, value) => { entries.set(key, String(value)); },
      removeItem: key => { entries.delete(key); },
    },
    requestAnimationFrame: callback => { pending.set(++frame, callback); return frame; },
    cancelAnimationFrame: id => pending.delete(id),
    performance: { now: () => now },
    Date: class SmokeDate extends Date { static now() { return 1000000 + now; } },
    console: { ...console, error: (...args) => errors.push(args) },
  });
  for (const file of ['species.js', 'summer.js']) vm.runInContext(read(file), env, { filename: file });
  await new Promise(resolve => setImmediate(resolve));
  if (errors.length) throw new Error('Game initialization failed: ' + errors.flat().join(' '));
  assert(pending.size, 'Game did not schedule rendering');

  const session = {
    el(id) {
      assert(elements.has(id), 'Missing #' + id + ' in index.html');
      return elements.get(id);
    },
    species: Array.from(win.herbariumSpecies),
    entries, cues, journal,
    get book() { return activeBook; },
    closeBook() {
      assert(activeBook, 'There is no journal to close');
      const { onClose } = activeBook;
      activeBook = undefined;
      onClose();
    },
    found: () => (entries.get(collectionKey) || '').split(',').filter(Boolean),
    position: () => JSON.parse(entries.get(walkKey) ?? 'null'),
    pagehide: () => win.dispatch('pagehide'),
    tick(frames = 1) {
      for (let i = 0; i < frames; i++) {
        now += 50;
        const callbacks = Array.from(pending.values());
        pending.clear();
        for (const callback of callbacks) callback(now);
      }
      if (errors.length) throw new Error('Game reported an error: ' + errors.flat().join(' '));
    },
    until(test, message, limit = 1200) {
      for (let n = 0; n < limit; n++) {
        if (test()) return;
        this.tick();
      }
      assert(test(), message);
    },
    count(value) {
      assert.match(this.el('count').textContent, new RegExp('^\\s*' + value + '\\s*/\\s*12\\s*$'));
    },
    open(id) {
      assert(!this.el('paper').open, 'Another game dialog is still open');
      this.el(id).click();
      assert(this.el('paper').open, '#' + id + ' failed to open the game dialog');
    },
    close() {
      this.el('close').click();
      assert(!this.el('paper').open, 'Close button failed to dismiss the game dialog');
    },
  };
  for (const id of ['album', 'guide', 'map']) assert(!session.el(id).disabled, 'Still loading: #' + id);
  return session;
}

function verifyCatalog(session) {
  assert.deepEqual(session.species.map(species => species.id), expectedIds);
  assert.deepEqual(Array.from(new Set(session.species.map(species => species.area))), [...areas.keys()]);
}

function verifyAlbum(session, expectedFound) {
  assert(session.el('paper').open, 'The album dialog should be open');
  const pages = session.el('pages');
  assert.equal(pages.querySelectorAll('button').length, 12);
  assert.equal(pages.children.length, 4, 'Album should have four area groups');
  for (const [area, [name]] of areas) {
    const group = pages.children.find(node => node.querySelector('h3')?.textContent === name);
    assert(group, 'Missing album section for ' + name);
    const speciesInArea = session.species.filter(species => species.area === area);
    assert.equal(group.querySelectorAll('button').length, speciesInArea.length);
    for (const species of speciesInArea) {
      const button = group.querySelectorAll('button').find(candidate => label(candidate).includes(species.name));
      assert(button, 'Missing album page for ' + species.name);
      const expectedPrefix = expectedFound.includes(species.id) ? 'Открыть' : 'Найти';
      assert.match(label(button), new RegExp('^' + escapePattern(expectedPrefix)));
    }
  }
}

function mapTo(session, area) {
  session.open('map');
  const [name] = areas.get(area);
  const pins = session.el('pins').querySelectorAll('button');
  assert.equal(pins.length, 4);
  for (const [areaName] of areas.values()) buttonFor(session, 'pins', areaName);
  buttonFor(session, 'pins', name).click();
  assert(!session.el('paper').open, 'Selecting a map area should close the dialog');
  session.until(() => session.position()?.area === area, 'Map travel did not reach ' + area);
  session.tick(300);
  assert.equal(session.position()?.area, area);
  assert(!session.book, 'Map travel should not open a journal');
}

function exitTo(session, from, to) {
  assert.equal(session.position()?.area, from);
  const [, name] = areas.get(to);
  const exit = buttonFor(session, 'exits', name);
  if (exit.hidden) {
    session.el('forest').walkTo(...approach.get(from + ':' + to));
    session.until(() => !exit.hidden, 'Walking toward ' + name + ' did not reveal its sign');
  }
  exit.click();
  session.until(() => session.position()?.area === to, 'Exit did not reach ' + to);
  session.tick(300);
  assert.equal(session.position()?.area, to);
}

function collect(session, action, count) {
  action();
  session.until(() => session.book, 'No journal opened on collection ' + count);
  const book = session.book;
  assert.equal(Boolean(book.replay), false, 'Collection opened a replay instead of a new journal');
  assert(session.found().includes(book.species), 'Collection was not saved before journal opens');
  assert.deepEqual(Array.from(book.collected).sort(), session.found().sort());
  session.count(count);
  assert(!session.el('paper').open, 'The game dialog should close for the journal');
  session.tick(120);
  assert.equal(session.book, book, 'The journal closed without its callback');
  session.closeBook();
  assert(!session.el('paper').open, 'Collection should return to the trail');
  session.tick(300);
  assert(!session.book, 'Closed journal reopened during trail movement');
  assert.equal(session.position()?.area, session.species.find(species => species.id === book.species).area);
  return book.species;
}

async function main() {
  const oldIds = ['birch', 'oak', 'willow'];
  const migrated = await start(new Map([[collectionKey, oldIds.join(',')]]));
  verifyCatalog(migrated);
  migrated.count(3);
  assert.equal(migrated.el('guide').hidden, false);
  migrated.open('album');
  verifyAlbum(migrated, oldIds);
  migrated.close();
  const next = collect(migrated, () => migrated.el('guide').click(), 4);
  assert(!oldIds.includes(next), 'Guide returned a previously collected species');
  assert(oldIds.every(id => migrated.found().includes(id)), 'Legacy discoveries were lost when storing a new discovery');
  console.log('PASS legacy collection migration and guidance to another area');

  const fresh = await start();
  fresh.count(0);
  fresh.open('album');
  verifyAlbum(fresh, []);
  fresh.close();
  const first = collect(fresh, () => fresh.el('guide').click(), 1);
  assert.equal(first, 'birch', 'Nearest leaf on the original trail should be birch');
  const pear = fresh.species.find(species => species.id === 'pear');
  const second = collect(fresh, () => {
    fresh.open('album');
    buttonFor(fresh, 'pages', pear.name).click();
  }, 2);
  assert.equal(second, 'pear', 'A missing album page should route to its own leaf in a different area');
  const picked = new Set([first, second]);
  for (let count = 3; count <= 12; count++) {
    const currentArea = fresh.position().area;
    const hasLocalLeaf = fresh.species.some(species => species.area === currentArea && !picked.has(species.id));
    const id = collect(fresh, () => fresh.el('guide').click(), count);
    assert(!picked.has(id), 'Guide repeated a previously collected leaf: ' + id);
    if (hasLocalLeaf) assert.equal(fresh.position().area, currentArea, 'Guide left an area with leaves to collect');
    picked.add(id);
  }
  assert.deepEqual([...picked].sort(), [...expectedIds].sort());
  assert.equal(fresh.cues.filter(cue => cue === 'leaf').length, 12);
  assert.equal(fresh.el('guide').hidden, true);
  console.log('PASS all 12 collections, local and cross-area guide, album search and return from every new journal');

  const savedPosition = fresh.position();
  assert(Number.isInteger(savedPosition.branch) && Number.isFinite(savedPosition.d) && savedPosition.d >= 0, 'Invalid saved path position');
  const loaded = await start(new Map(fresh.entries));
  loaded.tick(120);
  loaded.count(12);
  assert.equal(loaded.el('guide').hidden, true);
  assert.equal(loaded.el('place').textContent, areas.get(savedPosition.area)[0]);
  loaded.entries.delete(walkKey);
  loaded.pagehide();
  assert.deepEqual(loaded.position(), savedPosition, 'Reload did not retain saved trail position');
  loaded.open('album');
  verifyAlbum(loaded, expectedIds);
  for (const species of loaded.species) {
    buttonFor(loaded, 'pages', species.name).click();
    assert(loaded.book?.replay, 'Existing page did not open in replay mode: ' + species.id);
    assert.equal(loaded.book.species, species.id);
    assert(!loaded.el('paper').open, 'The game dialog should close for the replay');
    loaded.closeBook();
    assert(loaded.el('paper').open, 'Replay should return to the album');
    loaded.count(12);
  }
  assert.deepEqual(loaded.position(), savedPosition, 'Journal replay changed the saved trail position');
  loaded.close();
  console.log('PASS collection and position retained on reload and all 12 pages can reopen and return to the album');

  for (const area of ['grove', 'brook', 'garden', 'woods']) mapTo(loaded, area);
  for (const [from, to] of [['woods', 'grove'], ['woods', 'brook'], ['grove', 'garden'], ['brook', 'garden']]) {
    mapTo(loaded, from);
    exitTo(loaded, from, to);
    exitTo(loaded, to, from);
  }
  console.log('PASS four map destinations and reversible trail crossings');

  loaded.open('album');
  loaded.el('restart').click();
  assert(!loaded.el('confirm').hidden, 'Reset requires a visible confirmation');
  loaded.el('cancel').click();
  assert(loaded.el('confirm').hidden, 'Cancel should hide reset confirmation');
  loaded.count(12);
  loaded.el('restart').click();
  loaded.el('reset').click();
  loaded.count(0);
  assert(!loaded.el('paper').open, 'Reset should return to the trail');
  assert.equal(loaded.el('guide').hidden, false);
  assert.deepEqual(loaded.found(), []);
  loaded.tick(300);
  assert.equal(loaded.position()?.area, 'woods');
  const reset = await start(new Map(loaded.entries));
  reset.count(0);
  assert.equal(reset.el('guide').hidden, false);
  reset.open('album');
  verifyAlbum(reset, []);
  console.log('PASS confirming, cancelling and reloading a reset');
}

main().catch(error => {
  console.error(error.stack);
  process.exitCode = 1;
});
