"use strict";
const $ = (id) => document.getElementById(id);
const species = [
    { name: 'Дуб', latin: 'Quercus robur', description: 'Округлые лопасти и короткий черешок — приметы дуба черешчатого. Осенью его листья становятся охристыми и медно-коричневыми.', fact: 'Некоторые сухие листья остаются на молодых дубах до самой весны.', x: 307, y: 292 },
    { name: 'Клён', latin: 'Acer platanoides', description: 'Пять остроконечных лопастей расходятся, словно пальцы ладони. Осенью крона клёна окрашивается в золотистые, оранжевые и красные тона.', fact: 'Крылатые плоды клёна кружатся при падении, как маленькие вертолёты.', x: 721, y: 733 },
    { name: 'Берёза', latin: 'Betula pendula', description: 'Небольшой треугольный лист с острым кончиком и зубчатым краем. Осенью берёза роняет на тропинки россыпи золотистых листьев.', fact: 'Тонкие ветви берёзы повислой мягко опускаются вниз — отсюда её название.', x: 886, y: 208 },
    { name: 'Липа', latin: 'Tilia cordata', description: 'Лист похож на маленькое сердце: у основания он чуть несимметричен, а по краю идут мелкие зубчики. К осени зелень сменяется нежным золотом.', fact: 'Летом цветущая липа наполняет воздух медовым ароматом и привлекает пчёл.', x: 1094, y: 494 },
    { name: 'Осина', latin: 'Populus tremula', description: 'Почти круглый лист с волнистым краем держится на длинном, сплющенном с боков черешке. Осенью он бывает жёлтым, оранжевым или багряным.', fact: 'Из-за формы черешка листья осины трепещут даже при слабом ветерке.', x: 1404, y: 377 }
];
let collected = [];
try {
    const saved = JSON.parse(localStorage.getItem('quiet-herbarium-v1') || '[]');
    if (Array.isArray(saved))
        collected = [...new Set(saved.filter((n) => Number.isInteger(n) && n >= 0 && n < 5))];
}
catch { }
let scene, started = false, guide = false, nearest = -1, toastTimer;
const leafCrops = [[0, 382], [382, 838], [838, 1177], [1177, 1591], [1591, 1983]];
function leafStyle(i) { const [left, right] = leafCrops[i], width = right - left; return 'aspect-ratio:' + width + '/793;background-size:' + (1983 / width * 100) + '% 100%;background-position:' + (left / (1983 - width) * 100) + '% 50%'; }
const modal = () => !!document.querySelector('dialog[open]');
function toast(message) { $('toast').textContent = message; $('toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 4500); }
function save() { try {
    localStorage.setItem('quiet-herbarium-v1', JSON.stringify(collected));
}
catch {
    toast('Браузер не разрешил сохранить гербарий. В этой прогулке находки останутся с вами.');
} updateCount(); }
function updateCount() { $('count').textContent = collected.length + ' / 5'; $('album').setAttribute('aria-label', 'Гербарий: ' + collected.length + ' из 5 листьев'); }
function showCard(index, isNew = false) { const s = species[index]; $('specimen-number').textContent = '№ 0' + (index + 1); $('leaf-photo').style.cssText = leafStyle(index); $('leaf-photo').setAttribute('role', 'img'); $('leaf-photo').setAttribute('aria-label', 'Лист дерева ' + s.name); $('leaf-name').textContent = s.name; $('leaf-latin').textContent = s.latin; $('leaf-description').textContent = s.description; $('leaf-fact').textContent = s.fact; $('card-label').textContent = isNew ? 'НОВАЯ НАХОДКА' : 'СТРАНИЦА ГЕРБАРИЯ'; $('continue').innerHTML = isNew ? 'Положить в гербарий <span>↗</span>' : 'Вернуться к прогулке <span>↗</span>'; $('card-progress').textContent = collected.length + ' из 5 лесных находок'; scene?.stopWalking(); $('card').showModal(); }
function pickUp() { collectLeaf(nearest); }
function collectLeaf(index) {
    if (index < 0 || !started || modal() || collected.includes(index) || dist(scene.girl, species[index]) > pickupRadius)
        return;
    collected.push(index);
    save();
    scene.leafObjects[index].setVisible(false);
    showCard(index, true);
    sound.chime();
}
function album() { scene?.stopWalking(); $('album-grid').replaceChildren(); species.forEach((s, i) => { const found = collected.includes(i), b = document.createElement('button'); b.className = 'album-item' + (found ? '' : ' locked'); b.disabled = !found; b.setAttribute('aria-label', found ? 'Открыть лист: ' + s.name : 'Ещё не найденный лист'); b.innerHTML = '<div class="leaf-photo" style="' + leafStyle(i) + '"></div><strong>' + (found ? s.name : 'Не найден') + '</strong><small>' + (found ? s.latin : 'Лес ещё хранит эту находку') + '</small>'; b.onclick = () => { $('collection').close(); showCard(i); }; $('album-grid').append(b); }); $('album-subtitle').textContent = collected.length === 5 ? 'Все пять листочков дома. А лес по-прежнему ждёт вас.' : 'Найдено ' + collected.length + ' из 5 листочков. Остальные ждут на тропинках.'; $('reset-confirm').hidden = true; $('collection').showModal(); }
document.querySelectorAll('dialog .close').forEach((b) => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach((d) => { d.addEventListener('click', (e) => { if (e.target === d) {
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        if (d.id !== 'welcome')
            d.close();
    }
} }); d.addEventListener('close', () => { scene?.stopWalking(); if (d.id === 'card' && collected.length === 5)
    toast('Гербарий собран. Можно просто остаться в лесу. ❧'); }); });
$('welcome').addEventListener('cancel', (e) => e.preventDefault());
$('continue').onclick = () => $('card').close();
$('album').onclick = album;
$('help').onclick = () => { scene?.stopWalking(); $('help-dialog').showModal(); };
$('pickup').onclick = pickUp;
$('guide-toggle').onclick = () => { guide = !guide; $('guide-toggle').textContent = guide ? '⌁ Скрыть подсказку' : '⌁ Найти листочек'; $('guide-toggle').setAttribute('aria-pressed', String(guide)); if (collected.length === 5)
    toast('Все листья уже в гербарии. Наслаждайтесь прогулкой.'); };
$('reset').onclick = () => $('reset-confirm').hidden = false;
$('reset-no').onclick = () => $('reset-confirm').hidden = true;
$('reset-yes').onclick = () => { collected = []; save(); scene.reset(); $('collection').close(); toast('Новая прогулка. Знакомый лес, новые находки.'); };
document.addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat)
    pickUp(); });
window.addEventListener('blur', () => scene?.stopWalking());
document.addEventListener('visibilitychange', () => { if (document.hidden) {
    scene?.stopWalking();
    sound.suspend();
}
else
    sound.resume(); });
class ForestSound {
    constructor() {
        this.ctx = null;
        this.master = null;
        this.enabled = false;
        this.step = 0;
    }
    async toggle() { if (!this.ctx)
        this.create(); if (this.ctx?.state === 'suspended')
        await this.ctx.resume(); this.enabled = !this.enabled; this.master?.gain.setTargetAtTime(this.enabled ? .3 : 0, this.ctx.currentTime, .6); $('sound').innerHTML = this.enabled ? '♫ <span>Звуки леса</span>' : '♫ <span>Звук выключен</span>'; $('sound').setAttribute('aria-label', this.enabled ? 'Выключить звук' : 'Включить звук'); $('sound').setAttribute('aria-pressed', String(this.enabled)); }
    create() {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) {
            toast('Этот браузер не поддерживает звук. Можно гулять в тишине.');
            return;
        }
        this.ctx = new AudioCtor();
        const c = this.ctx;
        this.master = c.createGain();
        this.master.gain.value = 0;
        this.master.connect(c.destination);
        const buffer = c.createBuffer(1, c.sampleRate * 6, c.sampleRate), d = buffer.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < d.length; i++) {
            brown = (brown + (Math.random() * 2 - 1) * .024) / 1.024;
            d[i] = brown * 3.5;
        }
        const noise = c.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 700;
        const g = c.createGain();
        g.gain.value = .25;
        noise.connect(filter).connect(g).connect(this.master);
        noise.start();
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = .07;
        lg.gain.value = .10;
        lfo.connect(lg).connect(g.gain);
        lfo.start();
        this.timer = setInterval(() => { if (!this.enabled || document.hidden)
            return; const notes = [196, 246.94, 293.66, 369.99, 293.66, 246.94, 220, 293.66, 329.63, 440, 329.63, 293.66, 174.61, 220, 261.63, 349.23]; const f = notes[this.step++ % notes.length]; this.pluck(f, .32); if (this.step % 4 === 1)
            this.pluck(f / 2, .19, 3.4); }, 780);
        this.birdTimer = setInterval(() => { if (!this.enabled || document.hidden)
            return; const t = c.currentTime; for (let i = 0; i < 3; i++) {
            const o = c.createOscillator(), g = c.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(1700 + Math.random() * 900, t + i * .17);
            o.frequency.exponentialRampToValueAtTime(2800, t + i * .17 + .08);
            g.gain.setValueAtTime(0, t + i * .17);
            g.gain.linearRampToValueAtTime(.018, t + i * .17 + .025);
            g.gain.exponentialRampToValueAtTime(.0001, t + i * .17 + .15);
            o.connect(g).connect(this.master);
            o.start(t + i * .17);
            o.stop(t + i * .17 + .2);
        } }, 7300);
    }
    pluck(f, level, duration = 2.5) { if (!this.ctx || !this.master)
        return; const c = this.ctx, t = c.currentTime; [1, 2, 3].forEach((harmonic, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * harmonic; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(level / (i * 5 + 1), t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + duration / (i * .6 + 1)); o.connect(g).connect(this.master); o.start(); o.stop(t + duration + .1); }); }
    chime() { if (this.enabled) {
        this.pluck(659.25, .22);
        setTimeout(() => this.pluck(880, .13), 160);
    } }
    suspend() { this.ctx?.suspend(); }
    resume() { if (this.enabled)
        this.ctx?.resume(); }
}
const sound = new ForestSound();
$('sound').onclick = () => sound.toggle().catch(() => toast('Не удалось включить звук. Попробуйте ещё раз.'));
$('start').onclick = () => {
    started = true;
    $('welcome').close();
    $('game').classList.add('walking');
    if ($('start-sound').checked)
        sound.toggle().catch(() => { });
    toast(collected.length === species.length ? 'Все листья уже в гербарии. Приятной прогулки!' :
        collected.length ? 'В гербарии уже ' + collected.length + ' из ' + species.length + '. Нажмите на лист, чтобы подойти и подобрать его.' :
            'Первый листочек совсем рядом. Следуйте по тропинке.');
};
const forestWidth = 1536, forestHeight = 1024, pickupRadius = 62, walkSpeed = 112;
const spawnPoint = { x: 710, y: 850 };
const nodes = [{ x: 725, y: 960 }, { x: 705, y: 820 }, { x: 700, y: 670 }, { x: 660, y: 594 }, { x: 786, y: 482 }, { x: 866, y: 360 }, { x: 882, y: 291 }, { x: 859, y: 218 }, { x: 918, y: 130 }, { x: 943, y: 42 }, { x: 500, y: 570 }, { x: 300, y: 517 }, { x: 163, y: 427 }, { x: 201, y: 353 }, { x: 349, y: 280 }, { x: 515, y: 236 }, { x: 975, y: 468 }, { x: 1165, y: 510 }, { x: 1342, y: 459 }, { x: 1445, y: 373 }, { x: 1404, y: 303 }, { x: 1333, y: 261 }];
const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [3, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [4, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21]];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function project(p, a, b) { const t = Phaser.Math.Clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2), 0, 1); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
function nearestEdge(p) { let best = { p: nodes[0], e: edges[0], d: Infinity }; edges.forEach(e => { const q = project(p, nodes[e[0]], nodes[e[1]]), d = dist(p, q); if (d < best.d)
    best = { p: q, e, d }; }); return best; }
function route(from, to) { const a = nearestEdge(from), b = nearestEdge(to); if (a.e === b.e)
    return [b.p]; const pts = [...nodes, a.p, b.p], start = pts.length - 2, end = pts.length - 1, links = [...edges, [start, a.e[0]], [start, a.e[1]], [end, b.e[0]], [end, b.e[1]]], ds = pts.map(() => Infinity), prev = pts.map(() => -1), seen = new Set(); ds[start] = 0; while (seen.size < pts.length) {
    let u = -1;
    ds.forEach((d, i) => { if (!seen.has(i) && (u === -1 || d < ds[u]))
        u = i; });
    if (u === end || u < 0 || !Number.isFinite(ds[u]))
        break;
    seen.add(u);
    links.forEach(([v, w]) => { let next = v === u ? w : w === u ? v : -1; if (next < 0)
        return; const nd = ds[u] + dist(pts[u], pts[next]); if (nd < ds[next]) {
        ds[next] = nd;
        prev[next] = u;
    } });
} const result = []; for (let u = end; u >= 0; u = prev[u])
    result.unshift(pts[u]); return result; }
class ForestScene extends Phaser.Scene {
    constructor() {
        super('Forest');
        this.leafObjects = [];
        this.waypoints = [];
        this.walkTime = 0;
        this.idleFrame = 8;
        this.walkFrameOffset = 4;
        this.ready = false;
        this.targetLeaf = -1;
        this.guideOrigin = null;
    }
    preload() { this.load.image('forest', 'assets/forest.png'); this.load.image('leaves', 'assets/leaves.png'); this.load.spritesheet('denim', 'assets/summer/denim.webp', { frameWidth: 320, frameHeight: 420, endFrame: 8 }); this.load.on('loaderror', () => toast('Не удалось загрузить часть леса. Обновите страницу.')); }
    create() {
        scene = this;
        this.add.image(0, 0, 'forest').setOrigin(0);
        this.shadow = this.add.ellipse(spawnPoint.x, spawnPoint.y, 34, 13, 0x303d29, .25);
        this.girl = this.add.sprite(spawnPoint.x, spawnPoint.y, 'denim', this.idleFrame).setOrigin(.5, 406 / 420).setScale(.24);
        this.cameras.main.setBounds(0, 0, forestWidth, forestHeight);
        this.resize();
        this.cameras.main.startFollow(this.girl, false, .045, .045);
        this.scale.on('resize', () => this.resize());
        this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false);
        const source = this.textures.get('leaves').getSourceImage();
        for (let i = 0; i < 5; i++)
            this.textures.get('leaves').add('leaf' + i, 0, leafCrops[i][0], 0, leafCrops[i][1] - leafCrops[i][0], source.height);
        species.forEach((s, i) => { const halo = this.add.ellipse(s.x, s.y + 3, 48, 21, 0xffe7a2, .15); this.tweens.add({ targets: halo, alpha: .04, scaleX: 1.4, scaleY: 1.4, duration: 1800, yoyo: true, repeat: -1, delay: i * 250 }); const leaf = this.add.image(s.x, s.y, 'leaves', 'leaf' + i); leaf.setDisplaySize((leafCrops[i][1] - leafCrops[i][0]) / 793 * 49, 49).setAngle(-25 + i * 19); const group = this.add.container(0, 0, [halo, leaf]); group.setVisible(!collected.includes(i)); this.leafObjects.push(group); for (let j = 0; j < 3; j++) {
            const dot = this.add.circle(s.x + (j - 1) * 15, s.y - 12 - j * 10, 1.7, 0xffecc2, .8);
            group.add(dot);
            this.tweens.add({ targets: dot, y: dot.y - 16, alpha: 0, duration: 1600 + j * 300, repeat: -1, delay: j * 500 });
        } });
        for (let i = 0; i < 27; i++) {
            const p = this.add.circle(Phaser.Math.Between(20, 1510), Phaser.Math.Between(20, 990), Phaser.Math.FloatBetween(.7, 1.6), 0xfff3c1, .45);
            this.tweens.add({ targets: p, x: p.x + Phaser.Math.Between(-40, 40), y: p.y - 60, alpha: .05, duration: 5000 + i * 170, yoyo: true, repeat: -1 });
        }
        this.marker = this.add.ellipse(0, 0, 26, 11).setStrokeStyle(1, 0xffe6ad, .7).setVisible(false);
        this.guideLine = this.add.graphics();
        this.girl.setDepth(1);
        this.input.on('pointerdown', (p) => {
            if (!started || modal() || p.button > 0)
                return;
            this.cancelRoute();
            const point = this.cameras.main.getWorldPoint(p.x, p.y);
            const clicked = species.findIndex((leaf, i) => !collected.includes(i) && dist(leaf, point) < 28);
            this.targetLeaf = clicked;
            if (clicked >= 0 && dist(this.girl, species[clicked]) <= pickupRadius) {
                collectLeaf(clicked);
                return;
            }
            this.waypoints = route(this.girl, clicked >= 0 ? species[clicked] : point);
            const end = this.waypoints[this.waypoints.length - 1];
            if (end) {
                this.marker.setPosition(end.x, end.y).setAlpha(1).setVisible(true);
                this.tweens.add({ targets: this.marker, alpha: .2, duration: 800 });
            }
        });
        this.ready = true;
        updateCount();
        $('welcome').showModal();
        window.herbarium = { getState: () => ({ position: { x: this.girl.x, y: this.girl.y }, collected: [...collected], nearest, started, route: this.waypoints.length, dialog: document.querySelector('dialog[open]')?.id }), species: species.map(s => ({ x: s.x, y: s.y, name: s.name })) };
    }
    resize() {
        const { width, height } = this.scale;
        const preferred = width < 700 ? .95 : Phaser.Math.Clamp(height / 800, .85, 1.35);
        this.cameras.main.setZoom(Math.max(preferred, width / forestWidth, height / forestHeight));
    }
    cancelRoute() {
        this.waypoints.length = 0;
        this.targetLeaf = -1;
        if (this.marker?.visible) {
            this.tweens.killTweensOf(this.marker);
            this.marker.setVisible(false);
        }
    }
    stopWalking() {
        this.cancelRoute();
        this.input?.keyboard?.resetKeys();
        nearest = -1;
        $('prompt').hidden = true;
    }
    reset() {
        this.stopWalking();
        this.girl.setPosition(spawnPoint.x, spawnPoint.y).setFlipX(false).setFrame(8);
        this.idleFrame = 8;
        this.walkFrameOffset = 4;
        this.walkTime = 0;
        this.cameras.main.startFollow(this.girl, false, .045, .045);
        this.leafObjects.forEach(leaf => leaf.setVisible(true));
        guide = false;
        $('guide-toggle').textContent = '⌁ Найти листочек';
        $('guide-toggle').setAttribute('aria-pressed', 'false');
    }
    moveWithKeys(dx, dy, step) {
        const length = Math.hypot(dx, dy);
        if (!length)
            return;
        const next = { x: this.girl.x + dx / length * step, y: this.girl.y + dy / length * step };
        const edge = nearestEdge(next);
        const trailWidth = 37;
        if (edge.d > trailWidth) {
            next.x = edge.p.x + (next.x - edge.p.x) * trailWidth / edge.d;
            next.y = edge.p.y + (next.y - edge.p.y) * trailWidth / edge.d;
        }
        this.girl.setPosition(Phaser.Math.Clamp(next.x, 25, forestWidth - 26), Phaser.Math.Clamp(next.y, 40, forestHeight - 39));
    }
    advanceRoute(step) {
        while (step > 0 && this.waypoints.length) {
            const target = this.waypoints[0], remaining = dist(this.girl, target);
            if (remaining <= step) {
                this.girl.setPosition(target.x, target.y);
                this.waypoints.shift();
                step -= remaining;
            }
            else {
                const ratio = step / remaining;
                this.girl.setPosition(this.girl.x + (target.x - this.girl.x) * ratio, this.girl.y + (target.y - this.girl.y) * ratio);
                break;
            }
        }
        if (this.targetLeaf >= 0 && dist(this.girl, species[this.targetLeaf]) <= pickupRadius)
            collectLeaf(this.targetLeaf);
        if (!this.waypoints.length)
            this.cancelRoute();
    }
    animateWalk(dx, dy, delta) {
        const distance = Math.hypot(dx, dy);
        if (distance < .001) {
            this.girl.setFrame(this.idleFrame);
            return;
        }
        if (Math.abs(dx) > distance * .15)
            this.girl.setFlipX(dx < 0);
        if (Math.abs(dy) > distance * .2)
            this.walkFrameOffset = dy < 0 ? 0 : 4;
        this.idleFrame = Math.abs(dy) <= distance * .2 ? 8 : this.walkFrameOffset + 1;
        this.walkTime += delta;
        this.girl.setFrame(this.walkFrameOffset + Math.floor(this.walkTime / 115) % 4);
    }
    closestLeaf(radius = Infinity) {
        let closest = -1;
        species.forEach((leaf, i) => {
            if (collected.includes(i))
                return;
            const distance = dist(this.girl, leaf);
            if (distance < radius) {
                radius = distance;
                closest = i;
            }
        });
        return closest;
    }
    drawGuide(active) {
        if (!guide || !active || collected.length === species.length) {
            if (this.guideOrigin)
                this.guideLine.clear();
            this.guideOrigin = null;
            return;
        }
        if (this.guideOrigin && dist(this.guideOrigin, this.girl) < 8)
            return;
        this.guideOrigin = { x: this.girl.x, y: this.girl.y };
        this.guideLine.clear();
        let previous = this.guideOrigin, offset = 8;
        for (const point of route(previous, species[this.closestLeaf()])) {
            const length = dist(previous, point);
            for (; offset < length; offset += 20) {
                const t = offset / length;
                const x = previous.x + (point.x - previous.x) * t, y = previous.y + (point.y - previous.y) * t;
                this.guideLine.fillStyle(0x593613, .72).fillCircle(x, y, 3.6);
                this.guideLine.fillStyle(0xffefb3, .98).fillCircle(x, y, 2.3);
            }
            offset -= length;
            previous = point;
        }
    }
    update(_time, delta) {
        if (!this.ready)
            return;
        const beforeX = this.girl.x, beforeY = this.girl.y;
        const frameDelta = Math.min(delta, 100);
        const step = walkSpeed * frameDelta / 1000;
        if (started && !modal()) {
            const left = this.keys.LEFT.isDown || this.keys.A.isDown, right = this.keys.RIGHT.isDown || this.keys.D.isDown;
            const up = this.keys.UP.isDown || this.keys.W.isDown, down = this.keys.DOWN.isDown || this.keys.S.isDown;
            if (left || right || up || down) {
                this.cancelRoute();
                this.moveWithKeys(Number(right) - Number(left), Number(down) - Number(up), step);
            }
            else if (this.waypoints.length)
                this.advanceRoute(step);
        }
        else
            this.cancelRoute();
        this.animateWalk(this.girl.x - beforeX, this.girl.y - beforeY, frameDelta);
        this.shadow.setPosition(this.girl.x, this.girl.y - 1);
        const active = started && !modal();
        nearest = active ? this.closestLeaf(pickupRadius) : -1;
        $('prompt').hidden = nearest < 0;
        this.drawGuide(active);
    }
}
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', backgroundColor: '#596a48', scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight }, render: { antialias: true, pixelArt: false }, scene: [ForestScene], audio: { noAudio: true } });
updateCount();
