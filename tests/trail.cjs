const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { URL, pathToFileURL } = require('node:url');
const vm = require('node:vm');

const dist = path.resolve(process.argv[2] || 'dist');
const collectionKey = 'gerbagret.summer.1';
const walkKey = 'gerbagret.walk.2';
const observationsKey = 'quiet-herbarium-observations-v1';
const summerAreas = new Map([
  ['woods', ['Берёзовая опушка', 'На опушку']],
  ['grove', ['Тенистая роща', 'В рощу']],
  ['brook', ['У ручья', 'К ручью']],
  ['garden', ['Старый сад', 'В сад']],
  ['meadow', ['Цветущий луг', 'На луг']],
  ['pines', ['Хвойный бор', 'В бор']],
]);
const siberianAreas = new Map([
  ['taiga', ['Кедровая тайга', 'В тайгу', ['cedar', 'fir'], ['lingonberry', 'peony']]],
  ['marsh', ['Моховое болото', 'На болото', ['dwarfbirch', 'rosemary'], ['cloudberry', 'cranberry']]],
  ['ridge', ['Каменная россыпь', 'К камням', ['stonepine', 'juniper'], ['bergenia', 'edelweiss', 'redbrush', 'sagan']]],
  ['altai', ['Алтайский луг', 'На Алтай', ['caragana', 'honeysuckle'], ['globeflower', 'martagon', 'maral', 'redroot']]],
  ['katun', ['Берег Катуни', 'К Катуни', ['buckthorn', 'laurelpoplar'], ['fireweed', 'goldenroot']]],
  ['baikal', ['Байкальская бухта', 'К Байкалу', ['dahurian', 'siberianapple'], ['thyme']]],
]);
const areas = new Map([...summerAreas, ...siberianAreas]);
const regionAreas = new Map([['summer', summerAreas], ['siberia', siberianAreas]]);
const regionOf = area => siberianAreas.has(area) ? 'siberia' : 'summer';
const siberianRing = [...siberianAreas.keys()];
const approach = new Map([
  ['woods:grove', [317, 199]], ['grove:woods', [1203, 733]],
  ['woods:brook', [1240, 519]], ['brook:woods', [321, 780]],
  ['grove:garden', [1150, 192]], ['garden:grove', [820, 372]],
  ['brook:garden', [1348, 192]], ['garden:brook', [447, 778]],
  ['woods:pines', [695, 849]], ['pines:woods', [1300, 780]],
  ['garden:meadow', [1383, 359]], ['meadow:garden', [225, 762]],
  ['pines:meadow', [220, 245]], ['meadow:pines', [1370, 202]],
]);
const crossings = [
  ['woods', 'grove'], ['woods', 'brook'], ['grove', 'garden'], ['brook', 'garden'],
  ['woods', 'pines'], ['garden', 'meadow'], ['pines', 'meadow'],
];
const previousIds = [
  'oak', 'birch', 'willow', 'rowan', 'linden', 'maple',
  'aspen', 'alder', 'apple', 'pear', 'cherry', 'plum',
];
const summerIds = [...previousIds, 'ash', 'elm', 'birdcherry', 'pine', 'spruce', 'larch'];
const siberianIds = [...siberianAreas.values()].flatMap(([, , leaves]) => leaves);
const expectedIds = [...summerIds, ...siberianIds];
const summerObservationIds = ['strawberry', 'bell', 'porcini', 'bolete', 'raspberry', 'clover', 'daisy', 'bilberry', 'chanterelle'];
const observationIds = [...summerObservationIds, ...[...siberianAreas.values()].flatMap(([, , , marks]) => marks)];
const observationsTotal = observationIds.length;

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
  matches() { return false; }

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
    this.complete = true;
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

async function start(entries = new Map(), { reduced = true } = {}) {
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
  let activeNote;
  let noteResets = 0;
  win.forestAudio = { setEnabled: noOp, start: noOp, cue: cue => cues.push(cue), step: noOp };
  win.openJournal = options => {
    assert(!activeBook && !activeNote, 'Another journal or observation is still open');
    assert.equal(typeof options.onClose, 'function');
    journal.push(options);
    activeBook = options;
  };
  const env = vm.createContext({
    window: win, document, URL, Image, HTMLCanvasElement: Canvas, Path2D: Shape, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    matchMedia: () => ({ matches: reduced, addEventListener: noOp }),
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
  function loadScript(file) {
    document.currentScript = { src: pathToFileURL(path.join(dist, file)).href };
    try {
      vm.runInContext(read(file), env, { filename: file });
    } finally {
      document.currentScript = null;
    }
  }
  loadScript('species.js');
  loadScript('observations.js');
  const notes = win.forestNotes;
  assert(Array.isArray(notes?.items), 'observations.js did not load its catalog');
  assert.equal(typeof notes.has, 'function');
  assert.equal(typeof notes.reset, 'function');
  assert.equal(typeof notes.open, 'function');
  win.forestNotes = {
    ...notes,
    reset() {
      noteResets++;
      return notes.reset();
    },
    open(options) {
      assert(!activeBook && !activeNote, 'Another journal or observation is still open');
      for (const callback of ['onClose', 'onSeek', 'onCue']) assert.equal(typeof options[callback], 'function', callback);
      activeNote = options;
    },
  };
  loadScript('summer.js');
  await new Promise(resolve => setImmediate(resolve));
  if (errors.length) throw new Error('Game initialization failed: ' + errors.flat().join(' '));
  assert(pending.size, 'Game did not schedule rendering');

  const session = {
    el(id) {
      assert(elements.has(id), 'Missing #' + id + ' in index.html');
      return elements.get(id);
    },
    species: Array.from(win.herbariumSpecies),
    observations: Array.from(notes.items),
    entries, cues, journal,
    get book() { return activeBook; },
    get note() { return activeNote; },
    get noteResets() { return noteResets; },
    closeBook() {
      assert(activeBook, 'There is no journal to close');
      const { onClose } = activeBook;
      activeBook = undefined;
      onClose();
    },
    closeNote() {
      assert(activeNote, 'There is no observation to close');
      const { onClose } = activeNote;
      activeNote = undefined;
      onClose();
    },
    found: () => (entries.get(collectionKey) || '').split(',').filter(Boolean),
    position: () => JSON.parse(entries.get(walkKey) ?? 'null'),
    pagehide: () => win.dispatch('pagehide'),
    visibility(hidden) {
      document.hidden = hidden;
      document.dispatch('visibilitychange');
    },
    tick(frames = 1, step = 50) {
      for (let i = 0; i < frames; i++) {
        now += step;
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
      assert.match(this.el('count').textContent, new RegExp('^\\s*' + value + '\\s*/\\s*' + expectedIds.length + '\\s*$'));
    },
    seen(value) {
      assert.match(this.el('seen').textContent, new RegExp('^\\s*' + value + '\\s*/\\s*' + observationsTotal + '\\s*$'));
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
  for (const id of ['album', 'guide', 'map', 'notes']) assert(!session.el(id).disabled, 'Still loading: #' + id);
  return session;
}

function verifyCatalog(session) {
  assert.deepEqual(session.species.filter(species => summerAreas.has(species.area)).map(species => species.id), summerIds);
  assert.deepEqual(session.species.map(species => species.id).sort(), [...expectedIds].sort());
  assert.deepEqual(new Set(session.species.map(species => species.area)), new Set(areas.keys()));
  assert.equal(session.observations.length, observationsTotal);
  assert.deepEqual(session.observations.map(item => item.id).sort(), [...observationIds].sort());
  assert.deepEqual(new Set(session.observations.map(item => item.area)), new Set(areas.keys()));
  for (const [area, [title, , leaves, marks]] of siberianAreas) {
    const species = session.species.filter(species => species.area === area);
    assert.deepEqual(species.map(species => species.id).sort(), [...leaves].sort(), title);
    assert(species.every(species => species.place === title), 'Incorrect species location label for ' + title);
    assert.deepEqual(session.observations.filter(item => item.area === area).map(item => item.id).sort(), [...marks].sort(), title);
  }
}

function verifyAlbum(session, expectedFound, region = regionOf(session.position()?.area)) {
  assert(session.el('paper').open, 'The album dialog should be open');
  const localAreas = regionAreas.get(region);
  const pages = session.el('pages');
  assert.equal(pages.querySelectorAll('button').length, region === 'summer' ? summerIds.length : siberianIds.length);
  assert.equal(pages.children.length, localAreas.size, 'Album should have six area groups for ' + region);
  for (const [area, [name]] of localAreas) {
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

function verifyMap(session, region) {
  assert(session.el('paper').open, 'The map dialog should be open');
  const localAreas = regionAreas.get(region);
  assert.equal(session.el('pins').querySelectorAll('button').length, localAreas.size);
  for (const [area, [name]] of localAreas) {
    const pin = buttonFor(session, 'pins', name);
    const noteCount = session.observations.filter(item => item.area === area).length;
    const sampleCount = session.species.filter(item => item.area === area).length;
    const accessibleName = pin.getAttribute('aria-label');
    assert(accessibleName.includes('Листья ') && accessibleName.includes('/ '+sampleCount+'. Зарисовки '));
    assert(accessibleName.endsWith('/ '+noteCount), 'Wrong observation total for '+name);
  }
}

function chooseRegion(session, region) {
  assert(session.el('paper').open);
  const previousPosition = session.position();
  const previousPlace = session.el('place').textContent;
  session.el(region).click();
  assert(session.el('paper').open, 'Selecting a region closed the dialog');
  session.tick(120);
  assert.deepEqual(session.position(), previousPosition, 'Selecting a region moved the walker');
  assert.equal(session.el('place').textContent, previousPlace, 'Selecting a region changed the displayed location');
}

function mapTo(session, area) {
  session.open('map');
  const currentRegion = regionOf(session.position()?.area);
  const targetRegion = regionOf(area);
  verifyMap(session, currentRegion);
  if (targetRegion !== currentRegion) {
    chooseRegion(session, targetRegion);
    verifyMap(session, targetRegion);
  }
  const [name] = areas.get(area);
  buttonFor(session, 'pins', name).click();
  assert(!session.el('paper').open, 'Selecting a map area should close the dialog');
  session.until(() => session.position()?.area === area, 'Map travel did not reach ' + area);
  session.tick(300);
  assert.equal(session.position()?.area, area);
  assert.equal(session.el('place').textContent, name);
  assert(!session.book, 'Map travel should not open a journal');
}

function exitTo(session, from, to) {
  assert.equal(session.position()?.area, from);
  const [, name] = areas.get(to);
  const exit = buttonFor(session, 'exits', name);
  if (exit.hidden) {
    const waypoint = approach.get(from + ':' + to);
    assert(waypoint, 'Missing approach waypoint for ' + from + ' → ' + to);
    session.el('forest').walkTo(...waypoint);
    session.until(() => !exit.hidden, 'Walking toward ' + name + ' did not reveal its sign');
  }
  exit.click();
  session.until(() => session.position()?.area === to, 'Exit did not reach ' + to);
  session.tick(300);
  assert.equal(session.position()?.area, to);
  assert.equal(session.el('place').textContent, areas.get(to)[0]);
}

function verifyRegionalTravel(session) {
  for (const [from, to] of [['summer', 'siberia'], ['siberia', 'summer']]) {
    const startingArea = regionAreas.get(from).keys().next().value;
    const destination = regionAreas.get(to).keys().next().value;
    mapTo(session, startingArea);
    session.open('album');
    verifyAlbum(session, expectedIds, from);
    chooseRegion(session, to);
    verifyAlbum(session, expectedIds, to);
    chooseRegion(session, from);
    verifyAlbum(session, expectedIds, from);
    session.close();

    const startingPosition = session.position();
    session.open('travel');
    verifyMap(session, to);
    session.tick(120);
    assert.deepEqual(session.position(), startingPosition, 'Travel opened a map and changed the trail position');
    chooseRegion(session, from);
    verifyMap(session, from);
    chooseRegion(session, to);
    verifyMap(session, to);
    buttonFor(session, 'pins', areas.get(destination)[0]).click();
    assert(!session.el('paper').open, 'Selecting an interregional destination should close the map');
    session.until(() => session.position()?.area === destination, 'Travel did not reach ' + destination);
    session.tick(300);
    assert.equal(session.el('place').textContent, areas.get(destination)[0]);
  }
}

function verifySiberianCrossings(session) {
  mapTo(session, siberianRing[0]);
  for (const [index, area] of siberianRing.entries()) {
    const backward = siberianRing[(index + siberianRing.length - 1) % siberianRing.length];
    const forward = siberianRing[(index + 1) % siberianRing.length];
    assert.deepEqual(session.el('exits').querySelectorAll('button').map(button => button.textContent),
      [areas.get(backward)[1], areas.get(forward)[1]], 'Unexpected Siberian exits for ' + area);
    exitTo(session, area, forward);
    exitTo(session, forward, area);
    exitTo(session, area, forward);
  }
  assert.equal(session.position()?.area, siberianRing[0], 'Siberian trail did not close its loop');
}

function verifyMarks(session) {
  const area = session.position()?.area;
  const items = session.observations.filter(item => item.area === area);
  assert(items.length >= 1, 'Expected at least one observation in ' + area);
  const marks = session.el('marks').querySelectorAll('button');
  assert.deepEqual(marks.map(button => button.getAttribute('aria-label')).sort(),
    items.map(item => 'Рассмотреть. ' + item.name).sort());
  return items;
}

function verifyObservations(session) {
  session.seen(0);
  let local;
  for (const area of areas.keys()) {
    mapTo(session, area);
    const items = verifyMarks(session);
    for (const item of items) {
      const marker = buttonFor(session, 'marks', 'Рассмотреть. ' + item.name);
      if (!local && !marker.hidden) local = item;
    }
  }
  assert(local, 'No observation marker was visible on arrival in any area');
  mapTo(session, local.area);
  const startPosition = session.position();
  buttonFor(session, 'marks', 'Рассмотреть. ' + local.name).click();
  session.until(() => session.note, 'Walking to ' + local.name + ' did not open its observation');
  assert.equal(session.note.id, local.id);
  session.pagehide();
  assert.equal(session.position()?.area, local.area);
  assert.notDeepEqual(session.position(), startPosition, 'Opening the observation did not approach its marker');
  session.closeNote();
  session.tick(120);
  assert(!session.note, 'The closed observation reopened without an action');

  const localRegion = regionOf(local.area);
  const remotes = [
    session.observations.find(item => item.area !== local.area && regionOf(item.area) === localRegion),
    session.observations.find(item => regionOf(item.area) !== localRegion),
  ];
  for (const remote of remotes) {
    assert(remote, 'No observation is available in the intended area');
    session.el('notes').click();
    assert(session.note, 'The observations button did not open the contents');
    assert.equal(session.note.id, undefined, 'The contents opened an individual observation');
    const { onSeek } = session.note;
    session.closeNote();
    onSeek(remote.id);
    session.until(() => session.note, 'Seeking ' + remote.name + ' did not open its observation');
    assert.equal(session.note.id, remote.id);
    assert.equal(session.position()?.area, remote.area, 'Seeking an observation did not reach its area');
    session.closeNote();
    session.tick(120);
    assert(!session.note, 'The closed observation reopened after seeking');
  }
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
  const distances = [];
  for (const fps of [10, 30, 60, 120]) {
    const session = await start(new Map(), { reduced:false });
    session.tick();
    session.el('forest').walkTo(902,580);
    const position = () => { session.pagehide(); return session.position(); };
    const before = position();
    session.tick(fps, 1000/fps);
    const after = position();
    const travelled = before.branch === after.branch ? Math.abs(after.d-before.d) : before.d+after.d;
    assert(travelled > 60, 'Walker should be moving');
    distances.push(travelled);
    session.visibility(true);
    session.tick(2, 5000);
    session.visibility(false);
    session.tick(1, 5000);
    assert.deepEqual(position(), after, 'Background time should not advance a walk');
    session.tick(3);
    assert.notDeepEqual(position(), after, 'Walking should resume');
  }
  assert(Math.max(...distances)-Math.min(...distances)<1, 'Distance varies with frame rate: '+distances);
  console.log('PASS motion at 10/30/60/120 simulated frames per second and tab suspension');
  const herbs = ['maral', 'redbrush', 'goldenroot', 'peony', 'redroot', 'sagan'];
  const oldNotes = observationIds.filter(id => !herbs.includes(id));
  const previousNotes = await start(new Map([[observationsKey, JSON.stringify(oldNotes)]]));
  previousNotes.seen(18);
  const ogonek = previousNotes.observations.find(item => item.id === 'globeflower');
  assert.equal(ogonek.name, 'Огонёк');
  assert.equal(ogonek.botanical, 'Купальница азиатская');
  previousNotes.open('travel');
  assert.equal(previousNotes.el('herbs').hidden, false);
  previousNotes.el('herbs').click();
  assert.equal(previousNotes.note.region, 'siberia');
  for (const id of herbs) {
    const item = previousNotes.observations.find(item => item.id === id);
    assert(item.botanical && item.latin && item.strokes.length);
    assert(fs.statSync(path.join(dist, 'assets', 'observations', id + '.webp')).size > 0);
    if (!previousNotes.note) previousNotes.el('notes').click();
    const { onSeek } = previousNotes.note;
    previousNotes.closeNote();
    onSeek(id);
    previousNotes.until(() => previousNotes.note, 'Missing observation for ' + id);
    assert.equal(previousNotes.note.id, id);
    assert.equal(previousNotes.position().area, item.area);
    previousNotes.closeNote();
    previousNotes.tick(120);
  }
  mapTo(previousNotes, 'altai');
  assert(buttonFor(previousNotes, 'marks', 'Огонёк').classList.contains('recorded'));
  console.log('PASS six Siberian plants reachable through notes and all previous sketches retained including Огонёк');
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

  const previous = await start(new Map([[collectionKey, previousIds.join(',')]]));
  previous.count(previousIds.length);
  assert.equal(previous.el('guide').hidden, false, 'A complete old album should still have leaves to find');
  previous.open('album');
  verifyAlbum(previous, previousIds);
  previous.close();
  const expansionLeaf = collect(previous, () => previous.el('guide').click(), previousIds.length + 1);
  assert(!previousIds.includes(expansionLeaf), 'The guide should find one of the six new leaves');
  assert.deepEqual(previous.found().sort(), [...previousIds, expansionLeaf].sort());
  console.log('PASS all 12 legacy discoveries retained when picking a new leaf');

  const oldPosition = { area: 'garden', branch: 1, d: 80 };
  const summerSave = await start(new Map([
    [collectionKey, summerIds.join(',')],
    [walkKey, JSON.stringify(oldPosition)],
    [observationsKey, JSON.stringify(summerObservationIds)],
  ]));
  summerSave.count(18);
  summerSave.seen(9);
  assert.equal(summerSave.el('place').textContent, 'Старый сад');
  summerSave.entries.delete(walkKey);
  summerSave.pagehide();
  assert.deepEqual(summerSave.position(), oldPosition);
  summerSave.open('album');
  verifyAlbum(summerSave, summerIds, 'summer');
  chooseRegion(summerSave, 'siberia');
  verifyAlbum(summerSave, summerIds, 'siberia');
  summerSave.close();
  const firstSiberian = collect(summerSave, () => summerSave.el('guide').click(), 19);
  assert(siberianIds.includes(firstSiberian), 'Guide did not continue in Siberia after finishing summer');
  assert.deepEqual(summerSave.found().sort(), [...summerIds, firstSiberian].sort());
  console.log('PASS migration of all 18 summer leaves, nine observations and the summer trail position');

  const siberianSave = await start(new Map([
    [collectionKey, siberianIds.filter(id => id !== 'cedar').join(',')],
    [walkKey, JSON.stringify({ area: 'baikal', branch: 0, d: 80 })],
    [observationsKey, JSON.stringify(observationIds)],
  ]));
  siberianSave.seen(observationsTotal);
  assert.equal(siberianSave.el('place').textContent, 'Байкальская бухта');
  assert(siberianSave.el('marks').querySelectorAll('button').every(button => button.classList.contains('recorded')));
  const lastSiberian = collect(siberianSave, () => siberianSave.el('guide').click(), 12);
  assert.equal(lastSiberian, 'cedar', 'Guide left Siberia while it still had an uncollected leaf');
  const firstSummer = collect(siberianSave, () => siberianSave.el('guide').click(), 13);
  assert(summerIds.includes(firstSummer), 'Guide did not return to summer after finishing Siberia');
  console.log('PASS all observations on reload and guide priority from Siberia');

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
  for (let count = 3; count <= expectedIds.length; count++) {
    const currentArea = fresh.position().area;
    const currentRegion = regionOf(currentArea);
    const hasLocalLeaf = fresh.species.some(species => species.area === currentArea && !picked.has(species.id));
    const hasRegionalLeaf = fresh.species.some(species => regionOf(species.area) === currentRegion && !picked.has(species.id));
    const id = collect(fresh, () => fresh.el('guide').click(), count);
    assert(!picked.has(id), 'Guide repeated a previously collected leaf: ' + id);
    if (hasLocalLeaf) assert.equal(fresh.position().area, currentArea, 'Guide left an area with leaves to collect');
    if (hasRegionalLeaf) assert.equal(regionOf(fresh.position().area), currentRegion, 'Guide left a region with leaves to collect');
    picked.add(id);
  }
  assert.deepEqual([...picked].sort(), [...expectedIds].sort());
  assert.equal(fresh.cues.filter(cue => cue === 'leaf').length, expectedIds.length);
  assert.equal(fresh.el('guide').hidden, true);
  console.log('PASS all 30 collections, local and regional guide priority, album search and return from every new journal');

  const savedPosition = fresh.position();
  assert(Number.isInteger(savedPosition.branch) && Number.isFinite(savedPosition.d) && savedPosition.d >= 0, 'Invalid saved path position');
  const loaded = await start(new Map(fresh.entries));
  loaded.tick(120);
  loaded.count(expectedIds.length);
  assert.equal(loaded.el('guide').hidden, true);
  assert.equal(loaded.el('place').textContent, areas.get(savedPosition.area)[0]);
  loaded.entries.delete(walkKey);
  loaded.pagehide();
  assert.deepEqual(loaded.position(), savedPosition, 'Reload did not retain saved trail position');
  loaded.open('album');
  verifyAlbum(loaded, expectedIds);
  for (const region of regionAreas.keys()) {
    chooseRegion(loaded, region);
    verifyAlbum(loaded, expectedIds, region);
    for (const species of loaded.species.filter(species => regionOf(species.area) === region)) {
      buttonFor(loaded, 'pages', species.name).click();
      assert(loaded.book?.replay, 'Existing page did not open in replay mode: ' + species.id);
      assert.equal(loaded.book.species, species.id);
      assert(!loaded.el('paper').open, 'The game dialog should close for the replay');
      loaded.closeBook();
      verifyAlbum(loaded, expectedIds, region);
      loaded.count(expectedIds.length);
    }
  }
  assert.deepEqual(loaded.position(), savedPosition, 'Journal replay changed the saved trail position');
  loaded.close();
  console.log('PASS collection and position retained on reload and all 30 replays return to the correct album region');

  verifyRegionalTravel(loaded);
  console.log('PASS both region switches and map travel between summer and Siberia');

  for (const area of [...areas.keys()].filter(area => area !== savedPosition.area)) mapTo(loaded, area);
  mapTo(loaded, savedPosition.area);
  for (const [from, to] of crossings) {
    mapTo(loaded, from);
    exitTo(loaded, from, to);
    exitTo(loaded, to, from);
  }
  verifySiberianCrossings(loaded);
  console.log('PASS 12 map destinations and 13 reversible crossings across both regions');

  verifyObservations(loaded);
  console.log('PASS all ' + observationsTotal + ' observation markers, approach to a marker and cross-regional seeking from the contents');

  loaded.open('album');
  loaded.el('restart').click();
  assert(!loaded.el('confirm').hidden, 'Reset requires a visible confirmation');
  loaded.el('cancel').click();
  assert(loaded.el('confirm').hidden, 'Cancel should hide reset confirmation');
  assert.equal(loaded.noteResets, 0, 'Cancelling should preserve observations');
  loaded.count(expectedIds.length);
  loaded.el('restart').click();
  loaded.el('reset').click();
  loaded.count(0);
  loaded.seen(0);
  assert.equal(loaded.noteResets, 1, 'Confirming reset should clear observations');
  assert(!loaded.el('paper').open, 'Reset should return to the trail');
  assert.equal(loaded.el('guide').hidden, false);
  assert.deepEqual(loaded.found(), []);
  loaded.tick(300);
  assert.equal(loaded.position()?.area, 'woods');
  const reset = await start(new Map(loaded.entries));
  reset.count(0);
  reset.seen(0);
  assert.equal(reset.el('guide').hidden, false);
  reset.open('album');
  verifyAlbum(reset, []);
  console.log('PASS confirming, cancelling and reloading a reset');
}

main().catch(error => {
  console.error(error.stack);
  process.exitCode = 1;
});
