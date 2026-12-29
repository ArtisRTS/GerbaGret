"use strict";
(() => {
    const el = (id) => document.getElementById(id);
    const canvas = el('forest');
    const ctx = canvas.getContext('2d', { alpha: false });
    const loadingButtons = ['album', 'guide', 'help'].map(id => el(id));
    loadingButtons.forEach(b => b.disabled = true);
    const audio = window.forestAudio;
    const paper = el('paper');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const paths = [
        [[902, 580], [808, 643], [720, 701], [675, 766], [674, 805], [695, 849], [748, 925]],
        [[902, 580], [918, 532], [900, 485], [840, 446], [774, 421], [661, 397], [551, 363], [498, 330], [455, 278], [406, 226], [317, 199], [214, 163], [125, 119], [87, 78]],
        [[902, 580], [992, 559], [1147, 533], [1240, 519], [1291, 494], [1348, 461], [1400, 447], [1542, 405], [1565, 401]]
    ].map(line => {
        let d = 0;
        return line.map(([x, y], i) => {
            if (i)
                d += Math.hypot(x - line[i - 1][0], y - line[i - 1][1]);
            return { x, y, d };
        });
    });
    // Distances start at the fork. Travel between branches always goes through it.
    function nearest(p) {
        let best = Infinity, answer = { branch: 0, d: 0 };
        paths.forEach((line, branch) => line.slice(1).forEach((b, i) => {
            const a = line[i];
            const t = clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (b.d - a.d) ** 2, 0, 1);
            const gap = dist(p, mix(a, b, t));
            if (gap < best) {
                best = gap;
                answer = { branch, d: a.d + (b.d - a.d) * t };
            }
        }));
        return answer;
    }
    function point({ branch, d }) {
        const line = paths[branch];
        for (let i = 1; i < line.length; i++)
            if (line[i].d >= d) {
                const a = line[i - 1], b = line[i];
                return mix(a, b, (d - a.d) / (b.d - a.d));
            }
        return line[line.length - 1];
    }
    const distance = (a, b) => a.branch === b.branch ? Math.abs(a.d - b.d) : a.d + b.d;
    const storage = 'gerbagret.summer.1';
    function get(key) { try {
        return localStorage.getItem(key);
    }
    catch {
        return null;
    } }
    function save(key, value) { try {
        localStorage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    } }
    const leaves = [
        { id: 'birch', name: 'Берёза', spot: nearest({ x: 1002, y: 552 }), angle: .43, art: 'spread',
            shape: 'M294 507L352 371Q301 343 303 287L311 248L325 230L343 220L363 199L387 195L407 177L428 176L459 155L480 154L497 145L502 149L556 98L528 158L527 190L524 223L531 245L525 266L529 288L520 315L511 342L487 362L457 377L426 383L398 376L379 368L359 371L299 509Z' },
        { id: 'oak', name: 'Дуб', spot: nearest({ x: 551, y: 363 }), angle: -1.32, art: 'oak',
            shape: 'M296 495L316 432C306 392 279 359 313 355C342 356 290 322 302 305C315 285 338 324 339 300C339 289 289 259 314 235C335 215 342 262 360 251C378 237 317 193 346 166C370 142 375 194 395 179C409 168 378 139 401 126C420 111 427 163 444 139C464 109 477 90 493 113C524 91 546 134 518 153C506 171 545 143 553 169C563 195 516 200 517 216C519 228 570 216 552 248C541 276 471 242 465 267C463 286 524 282 506 321C490 349 429 321 419 337C410 350 453 360 433 377C406 400 383 361 364 384C363 394 396 394 380 405Q372 412 322 433L301 495Z' },
        { id: 'willow', name: 'Ива', spot: nearest({ x: 1389, y: 449 }), angle: .76, art: 'willow',
            shape: 'M271 527L304 460C366 303 471 163 567 86C479 186 479 266 309 463L274 527Z' }
    ];
    let found = new Set(leaves.filter(l => get(storage)?.split(',').includes(l.id)).map(l => l.id));
    let enabled = get('gerbagret.sound') !== 'off', persisted = true;
    audio.setEnabled(enabled);
    el('sound').setAttribute('aria-pressed', String(enabled));
    document.addEventListener('pointerdown', () => audio.start(), { once: true });
    el('sound').onclick = () => {
        enabled = !enabled;
        audio.setEnabled(enabled);
        audio.start();
        save('gerbagret.sound', enabled ? 'on' : 'off');
        el('sound').setAttribute('aria-pressed', String(enabled));
    };
    let pos = nearest({ x: 679, y: 798 }), destination = null, chosen, returnTo = null;
    let action = 0, book = false, ready = false, walkTime = 0, faceLeft = false, away = true, pose = 1;
    let elapsed = 0, last = 0, tipUntil = 0, markAt = -10;
    let w = 0, h = 0, zoom = 1, cx = 0, cy = 0, ratio = 1;
    const pics = {}, cutouts = {};
    const tip = (message, duration = 5) => {
        el('tip').textContent = message;
        el('tip').style.opacity = '1';
        tipUntil = elapsed + duration;
    };
    function refresh() {
        el('count').textContent = found.size + ' / ' + leaves.length;
        el('guide').hidden = found.size === leaves.length;
        el('guide').style.display = el('guide').hidden ? 'none' : '';
        el('restart').hidden = !found.size;
        el('confirm').hidden = true;
    }
    function journal(l, replay = false) {
        book = true;
        paper.close();
        window.openJournal({ species: l.id, replay, onCue: audio.cue, onClose: () => {
                book = false;
                if (replay) {
                    menu(true);
                    return;
                }
                chosen = undefined;
                action = 0;
                pose = 8;
                if (returnTo) {
                    destination = returnTo;
                    returnTo = null;
                }
                else
                    destination = { branch: l.spot.branch, d: l.spot.d + 45 };
                tip(!persisted ? 'Браузер не сохранил находку. Она доступна до перезагрузки.' : found.size === 3 ?
                    'Все три листочка в книге. Можно заглянуть в гербарий.' : l.name + ' в гербарии  ·  ' + found.size + ' из 3', 6);
            } });
    }
    function menu(album) {
        if (book || action || !ready)
            return;
        el('collection').hidden = !album;
        el('instructions').hidden = album;
        refresh();
        const pages = el('pages');
        pages.replaceChildren();
        leaves.forEach(l => {
            const has = found.has(l.id), btn = document.createElement('button'), img = new Image();
            img.src = cutouts[l.id].toDataURL();
            img.alt = '';
            btn.append(img, has ? l.name : 'Найти');
            if (!has)
                btn.className = 'missing';
            btn.setAttribute('aria-label', has ? 'Открыть страницу. ' + l.name : 'Найти лист. ' + l.name);
            btn.onclick = () => { paper.close(); has ? journal(l, true) : go(l.spot, l); };
            pages.append(btn);
        });
        el('note').textContent = found.size === 3 ? 'Все летние листья собраны. Нажмите на любой, чтобы рассмотреть его.' :
            found.size ? 'Выберите лист, чтобы открыть страницу или отправиться на поиски.' : 'Выберите силуэт, чтобы отправиться за листом.';
        paper.showModal();
    }
    el('album').onclick = () => menu(true);
    el('help').onclick = () => menu(false);
    el('close').onclick = () => paper.close();
    el('restart').onclick = () => { el('confirm').hidden = false; el('restart').hidden = true; };
    el('cancel').onclick = refresh;
    el('reset').onclick = () => {
        found.clear();
        persisted = save(storage, '');
        refresh();
        paper.close();
        pos = nearest({ x: 679, y: 798 });
        destination = returnTo = null;
        chosen = undefined;
        faceLeft = false;
        pose = 1;
        camera(true);
        tip('Нажмите на тропинку или на мерцающий листочек', 10);
    };
    function go(place, l) {
        if (!ready || book || action || paper.open)
            return;
        if (l && chosen === l)
            return;
        returnTo = l && !chosen && destination && distance(destination, place) > 60 ? destination : null;
        chosen = l;
        destination = place;
        markAt = elapsed;
        tipUntil = 0;
    }
    function guide() {
        audio.start();
        const l = leaves.filter(l => !found.has(l.id)).sort((a, b) => distance(pos, a.spot) - distance(pos, b.spot))[0];
        if (l)
            go(l.spot, l);
    }
    el('guide').onclick = guide;
    document.addEventListener('keydown', event => {
        if (event.code === 'KeyE' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey)
            guide();
    });
    const world = (e) => ({ x: e.clientX / zoom + cx, y: e.clientY / zoom + cy });
    const target = (p) => leaves.find(l => !found.has(l.id) && dist(point(l.spot), p) < Math.max(35, 28 / zoom));
    canvas.onpointermove = e => { canvas.style.cursor = target(world(e)) ? 'pointer' : 'default'; };
    canvas.onpointerdown = e => {
        if (e.button !== 0 || !e.isPrimary)
            return;
        const p = world(e), l = target(p);
        go(l ? l.spot : nearest(p), l);
    };
    function camera(snap = false, dt = 0) {
        const p = point(pos), ease = snap ? 1 : 1 - Math.exp(-dt * 5);
        const x = clamp(p.x - w * .5 / zoom, 0, 1672 - w / zoom);
        const y = clamp(p.y - h * .61 / zoom, 0, 941 - h / zoom);
        cx += (x - cx) * ease;
        cy += (y - cy) * ease;
    }
    function resize() {
        w = innerWidth;
        h = innerHeight;
        ratio = Math.min(2, devicePixelRatio || 1);
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        zoom = Math.max(w / 1672, h / 941) * 1.12;
        camera(true);
    }
    window.addEventListener('resize', resize);
    resize();
    function move(dt) {
        if (action && chosen) {
            action += dt;
            pose = action < .32 ? 9 : action < .73 ? 10 : 11;
            if (action > 1.24) {
                found.add(chosen.id);
                persisted = save(storage, [...found].join(','));
                refresh();
                journal(chosen);
            }
            return;
        }
        if (!destination)
            return;
        const before = point(pos), step = dt * (110 + before.y * .09);
        const gap = distance(pos, destination);
        if (gap <= step + (chosen ? 25 : 0)) {
            if (!chosen)
                pos = { ...destination };
            destination = null;
            pose = away ? 1 : 8;
            if (chosen) {
                faceLeft = point(chosen.spot).x < before.x;
                action = .001;
                audio.cue('leaf');
            }
            return;
        }
        if (pos.branch === destination.branch)
            pos.d += Math.sign(destination.d - pos.d) * step;
        else if (pos.d > step)
            pos.d -= step;
        else
            pos = { branch: destination.branch, d: step - pos.d };
        const p = point(pos);
        if (Math.abs(p.x - before.x) > .01)
            faceLeft = p.x < before.x;
        away = p.y < before.y;
        const old = Math.floor(walkTime / .31);
        walkTime += dt;
        if (Math.floor(walkTime / .31) !== old)
            audio.step();
        pose = Math.floor(walkTime / .155) % 4 + (away ? 0 : 4);
    }
    // The tree is painted into the forest. Cut its silhouette out of the
    // character layer so the original bark stays opaque in both directions.
    // All contours are measured in the 1672 x 941 background coordinates.
    const behindOak = new Path2D();
    behindOak.rect(0, 0, 1672, 941);
    behindOak.addPath(new Path2D([
        'M290 0 H472 L463 63 Q466 88 462 126',
        'Q493 103 523 96 Q547 86 571 22 L596 0 H622',
        'Q590 39 571 94 Q560 120 530 130 Q499 142 490 170',
        'C486 188 475 198 474 218',
        // Upper and lower contours of the low branch over the path.
        'Q483 219 490 216 L509 213 Q526 210 534 198',
        'C544 189 560 179 582 181 L605 186 L613 215',
        'C591 208 569 207 555 220 C544 230 545 237 531 241',
        'L514 249 Q505 253 495 254 L478 260',
        'Q475 271 463 277 Q458 280 457 294 L447 324',
        'L447 374 L471 437 L216 437 L274 363 L300 282',
        'L321 249 Q332 227 327 214 L331 201 L338 194',
        'Q345 170 337 132 L326 109 L300 81 L266 76',
        'Q229 51 210 33 L220 29 Q245 50 262 50 L302 65 Z'
    ].join(' ')));
    function player() {
        const p = point(pos);
        // Each pose shares the same foot anchor as the autumn sprite sheet.
        const x0 = (pose % 4) * 320, y0 = Math.floor(pose / 4) * 420;
        const scale = .204 + p.y * .000215;
        ctx.save();
        if (pos.branch === 1 && p.x < 660)
            ctx.clip(behindOak, 'evenodd');
        ctx.translate(p.x, p.y);
        ctx.scale(faceLeft ? -scale : scale, scale);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 101);
        g.addColorStop(0, '#2e180bd9');
        g.addColorStop(1, '#32221100');
        ctx.save();
        ctx.scale(1, .33);
        ctx.fillStyle = g;
        ctx.fillRect(-105, -105, 210, 210);
        ctx.restore();
        if (!destination && !action && !reduced)
            ctx.scale(1, 1 + .005 * Math.sin(elapsed * 2));
        ctx.drawImage(pics.walk, x0, y0, 320, 420, -160, -406, 320, 420);
        ctx.restore();
    }
    function cut(l) {
        const c = document.createElement('canvas');
        c.width = 320;
        c.height = 460;
        const brush = c.getContext('2d');
        brush.translate(-257, -79);
        brush.clip(new Path2D(l.shape));
        brush.drawImage(pics[l.id], 0, 0);
        cutouts[l.id] = c;
    }
    const sparks = Array.from({ length: 120 }, () => [Math.random() * 1672, Math.random() * 941, Math.random() * 6.28]);
    function air() {
        if (reduced)
            return;
        for (const [x, y, seed] of sparks) {
            const t = elapsed + seed;
            ctx.fillStyle = 'rgba(255,248,181,' + (.34 + .3 * Math.sin(t * 1.7)) + ')';
            ctx.beginPath();
            ctx.arc(x + 13 * Math.sin(t * .7), y + 12 * Math.sin(t * 1.3), 1 + seed * .18, 0, Math.PI * 2);
            ctx.fill();
        }
        for (let i = 0; i < 13; i++) {
            const l = leaves[i % 3], p = point(l.spot), phase = (elapsed * .15 + i * .631) % 1;
            ctx.save();
            ctx.translate(p.x + Math.sin(i * 21) * 145 + 39 * Math.sin(phase * 8), p.y - 250 + phase * 300);
            ctx.globalAlpha = Math.sin(Math.PI * phase) * .92;
            ctx.rotate(1.5 + Math.cos(phase * 11));
            ctx.scale(.4 + .6 * Math.cos(phase * 13), 1);
            ctx.drawImage(cutouts[l.id], -7, -10, 14, 21);
            ctx.restore();
        }
        for (let i = 0; i < 11; i++) {
            ctx.strokeStyle = 'rgba(255,249,205,' + (.28 + .25 * Math.cos(i + elapsed * 3)) + ')';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(1500 + Math.cos(i * 8) * 26, 498 + i * 38 + Math.sin(elapsed * 2 + i) * 3, 10 + 7 * Math.sin(i + elapsed * 2), 2, 0, 0, Math.PI);
            ctx.stroke();
        }
    }
    function leaf(l, i) {
        if (found.has(l.id) || (chosen === l && action > .68))
            return;
        const p = point(l.spot), v = reduced ? .5 : .5 + .5 * Math.sin(elapsed * 2 + i);
        ctx.save();
        ctx.translate(p.x, p.y);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
        g.addColorStop(0, '#fffbc8');
        g.addColorStop(.45, '#ffe87fbf');
        g.addColorStop(1, '#ffdf5600');
        ctx.fillStyle = g;
        ctx.globalAlpha = .7 + .3 * v;
        ctx.fillRect(-44, -44, 88, 88);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fffde1';
        ctx.shadowColor = '#fffebc';
        ctx.shadowBlur = 6;
        for (const [x, y, s] of [[-16, -24 - v * 4, 4 + v * 3], [18, -15, 5 - v * 2], [6, -32, 3]]) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(s, s);
            ctx.fill(new Path2D('M0 -1 Q.08 -.08 .7 0Q.08 .08 0 1Q-.08 .08 -.7 0Q-.08 -.08 0 -1'));
            ctx.restore();
        }
        ctx.rotate(l.angle);
        ctx.shadowColor = '#492900aa';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(cutouts[l.id], -13, -19, 26, 38);
        ctx.restore();
    }
    function render(now) {
        const dt = Math.min(.05, (now - last) / 1000);
        last = now;
        requestAnimationFrame(render);
        if (book || document.hidden)
            return;
        if (!paper.open) {
            elapsed += dt;
            move(dt);
            camera(false, dt);
        }
        if (elapsed > tipUntil)
            el('tip').style.opacity = '0';
        const z = ratio * zoom;
        ctx.setTransform(z, 0, 0, z, -cx * z, -cy * z);
        ctx.drawImage(pics.woods, 0, 0, 1672, 941);
        air();
        leaves.forEach(leaf);
        if (destination && !chosen) {
            const p = point(destination);
            ctx.beginPath();
            ctx.strokeStyle = '#fff9d9';
            ctx.lineWidth = 2.5;
            ctx.ellipse(p.x, p.y, 14 + Math.max(0, 1 - (elapsed - markAt) * 2) * 24, 6, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        player();
    }
    async function load(name, url) {
        const pic = new Image();
        pic.src = 'assets/' + url;
        await pic.decode();
        pics[name] = pic;
    }
    Promise.all([load('woods', 'summer/woods.webp'), load('walk', 'summer/denim.webp'),
        ...leaves.map(l => load(l.id, 'journal/denim-' + l.art + '.jpg'))]).then(() => {
        leaves.forEach(cut);
        ready = true;
        refresh();
        loadingButtons.forEach(b => b.disabled = false);
        tip(found.size === 3 ? 'Все летние находки ждут вас в гербарии' : 'Нажмите на тропинку или на мерцающий листочек', 10);
        requestAnimationFrame(render);
    }).catch(err => { el('tip').textContent = 'Не удалось загрузить лес. Обновите страницу.'; console.error(err); });
})();
