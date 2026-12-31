const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const dist = path.resolve(process.argv[2] || 'dist');
const html = fs.readFileSync(path.join(dist, 'autumn.html'), 'utf8');
const compiled = fs.readFileSync(path.join(dist, 'game.js'), 'utf8');

const events = () => {
  const handlers = new Map();
  return {
    on(name, callback) { if (!handlers.has(name)) handlers.set(name, []); handlers.get(name).push(callback); },
    addEventListener(name, callback) { this.on(name, callback); },
    emit(name, received) { for (const callback of handlers.get(name) || []) callback(received); },
  };
};
const drawable = (x = 0, y = 0) => ({
  x, y, alpha: 1, visible: true, frame: 8, flipX: false,
  setPosition(x, y) { this.x = x; this.y = y; return this; },
  setVisible(visible) { this.visible = visible; return this; },
  setDepth(depth) { this.depth = depth; return this; },
  setAlpha(alpha) { this.alpha = alpha; return this; },
  setFrame(frame) { this.frame = frame; return this; },
  setFlipX(flipX) { this.flipX = flipX; return this; },
  add() { return this; },
  setAngle() { return this; },
  setOrigin() { return this; },
  setScale() { return this; },
  setDisplaySize() { return this; },
  setStrokeStyle() { return this; },
  clear() { this.points = []; return this; },
  fillStyle() { return this; },
  fillCircle(x, y) { this.points.push({x,y}); return this; },
});

function create(initial = []) {
  const elements = new Map();
  const dialogs = [];
  const document = events();
  document.hidden = false;
  document.getElementById = id => elements.get(id);
  document.querySelector = selector => selector === 'dialog[open]' ? dialogs.find(item => item.open) : undefined;
  document.querySelectorAll = selector => selector === 'dialog' ? dialogs : [];
  function element(id) {
    const node = {
      ...events(), id, hidden: false, style: {}, attributes: new Map(), children: [],
      classList: { add() {}, remove() {} },
      setAttribute(name, value) { this.attributes.set(name, value); },
      showModal() { assert(!document.querySelector('dialog[open]')); this.open = true; },
      close() { this.open = false; this.emit('close'); },
      replaceChildren() { this.children = []; },
      append(node) { this.children.push(node); },
    };
    return node;
  }
  document.createElement = tag => element(tag);
  for (const [, tag, id] of html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\bid="([^"]+)"/gi)) {
    const node = element(id);
    elements.set(id, node);
    if (tag === 'dialog') dialogs.push(node);
  }
  elements.get('prompt').hidden = true;
  const keys = {};
  const keyboard = {
    addKeys(names, capture) {
      assert.equal(capture, false, 'The scene captures dialog keyboard navigation');
      for (const name of names.split(',')) keys[name] = {isDown:false};
      return keys;
    },
    resetKeys() { Object.values(keys).forEach(key => { key.isDown = false; }); },
  };
  const input = {...events(), keyboard};
  const activeTweens = new Map();
  const camera = {
    setBounds(...bounds) { this.bounds = bounds; },
    startFollow(target, roundPixels) { this.target = target; this.roundPixels = roundPixels; },
    getWorldPoint(x, y) { return {x, y}; },
    setZoom(zoom) { this.zoom = zoom; },
  };
  const window = {...events(), innerWidth:1280, innerHeight:720};
  const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
  let instance;
  class Scene {
    constructor() {
      this.add = Object.fromEntries(['ellipse','image','sprite','container','circle','graphics'].map(name => [name, drawable]));
      this.scale = {...events(), width:window.innerWidth, height:window.innerHeight};
      this.cameras = {main:camera};
      this.tweens = {
        add(spec) { activeTweens.set(spec.targets, (activeTweens.get(spec.targets) || []).concat(spec)); },
        killTweensOf(target) { activeTweens.delete(target); },
      };
      this.textures = { get: () => ({ getSourceImage: () => ({height:793}), add() {} }) };
      this.input = input;
    }
  }
  const saved = new Map([['quiet-herbarium-v1', JSON.stringify(initial)]]);
  const env = vm.createContext({
    Phaser: { Scene, Scale:{}, Math:{Clamp:clamp, Between: () => 40, FloatBetween: () => 1}, Game: class {
      constructor(options) { instance = new options.scene[0](); instance.create(); }
    }},
    window, document,
    clearTimeout() {}, setTimeout() {},
    localStorage: { getItem:key => saved.get(key), setItem:(key,value) => saved.set(key,value) },
  });
  vm.runInContext(compiled, env, {filename:'game.js'});
  assert(elements.get('welcome').open);
  elements.get('start').onclick();
  const {getState, species} = window.herbarium;
  const tick = (frames = 1, delta = 1000/60) => {
    for (let i=0;i<frames;i++) instance.update(0, delta);
  };
  function tickUntil(predicate, message) {
    for (let i=0;i<1500&&!predicate();i++) tick();
    assert(predicate(), message);
  }
  function click(point, button=0) { input.emit('pointerdown', {...point, button}); }
  function clickLeaf(index, button=0) { click(species[index], button); }
  const collected = () => JSON.parse(saved.get('quiet-herbarium-v1'));
  return {scene:instance, elements, camera, activeTweens, getState, species, keys, collected, tick, tickUntil, click, clickLeaf, document, window};
}

const sceneTests = create();
for (const index of [1, 0, 4, 2, 3]) {
  const before = sceneTests.getState().position;
  const leaf = sceneTests.species[index];
  sceneTests.clickLeaf(index);
  assert.equal(sceneTests.scene.marker.visible, true);
  assert.equal(sceneTests.getState().dialog, undefined);
  sceneTests.tickUntil(() => sceneTests.getState().dialog === 'card', 'The remote leaf never opened its card');
  assert.notDeepEqual(sceneTests.getState().position, before);
  const arrival = sceneTests.getState().position;
  assert(Math.hypot(arrival.x-leaf.x,arrival.y-leaf.y) <= 62);
  assert.equal(sceneTests.elements.get('leaf-name').textContent, leaf.name);
  assert.equal(sceneTests.scene.marker.visible, false);
  assert.equal(sceneTests.activeTweens.has(sceneTests.scene.marker), false);
  assert.equal(sceneTests.scene.leafObjects[index].visible, false);
  sceneTests.elements.get('continue').onclick();
  sceneTests.tick(120);
  assert.equal(sceneTests.getState().dialog, undefined);
}
assert.deepEqual(sceneTests.collected(), [1,0,4,2,3]);
console.log('PASS all five targeted leaves collect and open on approach exactly once');

for (const [label, cancel] of [
  ['keyboard', check => { check.keys.W.isDown = true; check.tick(); check.keys.W.isDown = false; }],
  ['opposed keyboard keys', check => { check.keys.W.isDown = check.keys.S.isDown = true; check.tick(); check.keys.W.isDown = check.keys.S.isDown = false; }],
  ['album', check => { check.elements.get('album').onclick(); check.elements.get('collection').close(); }],
  ['help', check => { check.elements.get('help').onclick(); check.elements.get('help-dialog').close(); }],
  ['blur', check => { check.window.emit('blur'); }],
  ['visibility change', check => { check.document.hidden = true; check.document.emit('visibilitychange'); }],
]) {
  const check = create();
  check.clickLeaf(1);
  check.tick(10);
  cancel(check);
  assert.equal(check.scene.targetLeaf, -1, label);
  assert.equal(check.getState().route, 0, label);
  assert(!check.scene.marker.visible, label);
  assert(!check.activeTweens.has(check.scene.marker), label);
  check.tick(500);
  assert.deepEqual(check.collected(), [], label);
}
console.log('PASS keys, opposite keys, dialogs, blur and hidden tab clear both route and marker');

const retarget = create();
retarget.clickLeaf(1);
retarget.tick(12);
retarget.click({x:700,y:670});
assert.equal(retarget.scene.targetLeaf, -1);
assert.equal(retarget.activeTweens.get(retarget.scene.marker).length, 1);
retarget.tickUntil(() => retarget.getState().route === 0, 'Replacement ground route did not finish');
assert.equal(retarget.getState().dialog, undefined);
assert.deepEqual(retarget.collected(), []);
assert(!retarget.scene.marker.visible);
retarget.clickLeaf(0);
retarget.clickLeaf(4, 2);
assert.equal(retarget.scene.targetLeaf, 0, 'Secondary button changed the target');
retarget.clickLeaf(4);
retarget.tickUntil(() => retarget.getState().dialog === 'card', 'Replacement leaf route did not finish');
assert.deepEqual(retarget.collected(), [4]);
console.log('PASS ground and leaf retargeting replace the pending pickup and marker tween');

const pickup = create([4, 4, -1, '1']);
assert.deepEqual(Array.from(pickup.getState().collected), [4]);
pickup.click({x:700,y:700});
pickup.tickUntil(() => pickup.getState().route === 0, 'Manual pickup setup did not reach the leaf');
assert(!pickup.elements.get('prompt').hidden);
assert.deepEqual(pickup.collected(), [4, 4, -1, '1']);
pickup.document.emit('keydown', {code:'KeyE', repeat:false});
assert.equal(pickup.getState().dialog, 'card');
assert.deepEqual(pickup.collected(), [4,1]);
console.log('PASS manual keyboard pickup and old storage normalization');

const corner = create();
corner.scene.girl.setPosition(706, 820);
corner.scene.waypoints = [{x:705,y:820}, {x:705,y:815}, {x:710,y:815}];
corner.tick(1, 40);
assert.equal(corner.scene.girl.x, 705);
assert(Math.abs(corner.scene.girl.y - 816.52)<1e-8, 'Spare walking distance must cross a waypoint');
assert.notEqual(corner.scene.girl.frame, 8, 'A waypoint caused an idle frame');
corner.tick(1, 40);
assert(Math.abs(corner.scene.girl.x - 707.96)<1e-8, 'Spare walking distance must cross the next waypoint');
assert.equal(corner.scene.girl.y, 815);
assert.notEqual(corner.scene.girl.frame, 8, 'A second waypoint caused an idle frame');
console.log('PASS constant movement budget across successive route corners');

assert.deepEqual(corner.camera.bounds, [0,0,1536,1024]);
assert.equal(corner.camera.roundPixels, false);
for (const [width,height] of [[390,844],[320,568],[1280,720],[1920,1080],[2560,1080],[3440,1440],[1920,540],[900,1600]]) {
  Object.assign(corner.scene.scale, {width,height});
  corner.scene.scale.emit('resize');
  assert(width/corner.camera.zoom <= 1536 + 1e-8);
  assert(height/corner.camera.zoom <= 1024 + 1e-8);
}
console.log('PASS zoom fills eight viewport shapes within the actual forest image bounds');

const guide = create();
guide.elements.get('guide-toggle').onclick();
guide.tick();
assert(guide.scene.guideLine.points.length>0);
guide.elements.get('help').onclick();
guide.tick();
assert.equal(guide.scene.guideLine.points.length, 0);
guide.elements.get('help-dialog').close();
guide.tick();
assert(guide.scene.guideLine.points.length>0);
guide.elements.get('guide-toggle').onclick();
guide.tick();
assert.equal(guide.scene.guideLine.points.length, 0);
console.log('PASS guide appears and clears across dialog and toggle transitions');
