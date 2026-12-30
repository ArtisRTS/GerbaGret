"use strict";
(() => {
    const el = (id) => document.getElementById(id);
    const canvas = el('forest');
    const ctx = canvas.getContext('2d', { alpha: false });
    const loadingButtons = ['album', 'guide', 'help', 'map', 'notes'].map(id => el(id));
    loadingButtons.forEach(b => b.disabled = true);
    const notes = window.forestNotes;
    const specimens = notes.items;
    const marks = [];
    let inspecting;
    const audio = window.forestAudio;
    const paper = el('paper');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    function trail(...lines) {
        return lines.map(line => {
            let d = 0;
            return line.map(([x, y], i) => {
                if (i)
                    d += Math.hypot(x - line[i - 1][0], y - line[i - 1][1]);
                return { x, y, d };
            });
        });
    }
    const routes = {
        woods: trail([[902, 580], [808, 643], [720, 701], [675, 766], [674, 805], [695, 849], [748, 925]], [[902, 580], [918, 532], [900, 485], [840, 446], [774, 421], [661, 397], [551, 363], [498, 330], [455, 278], [406, 226], [317, 199], [214, 163], [161, 137]], [[902, 580], [992, 559], [1147, 533], [1240, 519], [1291, 494], [1348, 461], [1400, 447], [1542, 405], [1565, 401]]),
        grove: trail([[782, 385], [670, 385], [540, 414], [465, 464], [449, 513], [470, 568], [542, 626], [728, 686], [993, 721], [1203, 733], [1352, 772], [1488, 827], [1560, 894]], [[782, 385], [900, 374], [964, 350], [991, 322], [975, 262], [1004, 234], [1150, 192], [1238, 162], [1262, 128], [1240, 91]]),
        brook: trail([[1024, 477], [988, 528], [823, 586], [744, 638], [699, 705], [625, 742], [488, 770], [321, 780], [254, 760], [60, 810]], [[1024, 477], [1028, 445], [978, 387], [980, 330], [1030, 286], [1154, 240], [1348, 192], [1447, 148], [1446, 116], [1403, 91]]),
        garden: trail([[974, 483], [910, 578], [820, 622], [615, 690], [447, 778], [359, 901]], [[974, 483], [932, 428], [820, 372], [732, 341]], [[974, 483], [1113, 436], [1305, 394], [1383, 359], [1407, 280], [1503, 226]]),
        meadow: trail([[755, 485], [803, 540], [807, 594], [764, 629], [664, 667], [563, 686], [394, 698], [299, 730], [220, 770], [151, 842], [100, 901]], [[755, 485], [752, 461], [805, 422], [892, 395], [977, 384], [1070, 381], [1161, 366], [1225, 336], [1213, 276], [1263, 231], [1363, 200], [1518, 173], [1597, 142], [1615, 113]]),
        pines: trail([[455, 314], [376, 327], [250, 354], [165, 394], [114, 437], [98, 506], [121, 569], [185, 623], [302, 659], [406, 676], [588, 676], [753, 706], [944, 749], [1170, 763], [1312, 783], [1430, 826], [1534, 901]], [[455, 314], [402, 276], [260, 256], [164, 227], [109, 182], [111, 146], [155, 90]], [[455, 314], [672, 330], [851, 315], [948, 292], [983, 264], [932, 242], [857, 229]])
    };
    const areas = Object.keys(routes);
    // Each exit and its reverse use the same branch indices as the local paths.
    const gates = {
        woods: [{ to: 'pines', label: 'В бор' }, { to: 'grove', label: 'В рощу' }, { to: 'brook', label: 'К ручью' }],
        grove: [{ to: 'woods', label: 'На опушку' }, { to: 'garden', label: 'В сад' }],
        brook: [{ to: 'woods', label: 'На опушку' }, { to: 'garden', label: 'В сад' }],
        garden: [{ to: 'brook', label: 'К ручью' }, { to: 'grove', label: 'В рощу' }, { to: 'meadow', label: 'На луг' }],
        meadow: [{ to: 'garden', label: 'В сад' }, { to: 'pines', label: 'В бор' }],
        pines: [{ to: 'woods', label: 'На опушку' }, { to: 'meadow', label: 'На луг' }, null]
    };
    let area = 'woods', paths = routes.woods;
    const end = (branch) => paths[branch][paths[branch].length - 1];
    // Distances start at the fork. Travel between branches always goes through it.
    function nearest(p, lines = paths) {
        let best = Infinity, answer = { branch: 0, d: 0 };
        lines.forEach((line, branch) => line.slice(1).forEach((b, i) => {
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
    const original = [
        { id: 'birch', spot: nearest({ x: 1002, y: 552 }), angle: .43, art: 'spread',
            shape: 'M294 507L352 371Q301 343 303 287L311 248L325 230L343 220L363 199L387 195L407 177L428 176L459 155L480 154L497 145L502 149L556 98L528 158L527 190L524 223L531 245L525 266L529 288L520 315L511 342L487 362L457 377L426 383L398 376L379 368L359 371L299 509Z' },
        { id: 'oak', spot: nearest({ x: 551, y: 363 }), angle: -1.32, art: 'oak',
            shape: 'M296 495L316 432C306 392 279 359 313 355C342 356 290 322 302 305C315 285 338 324 339 300C339 289 289 259 314 235C335 215 342 262 360 251C378 237 317 193 346 166C370 142 375 194 395 179C409 168 378 139 401 126C420 111 427 163 444 139C464 109 477 90 493 113C524 91 546 134 518 153C506 171 545 143 553 169C563 195 516 200 517 216C519 228 570 216 552 248C541 276 471 242 465 267C463 286 524 282 506 321C490 349 429 321 419 337C410 350 453 360 433 377C406 400 383 361 364 384C363 394 396 394 380 405Q372 412 322 433L301 495Z' },
        { id: 'willow', spot: nearest({ x: 1389, y: 449 }), angle: .76, art: 'willow',
            shape: 'M271 527L304 460C366 303 471 163 567 86C479 186 479 266 309 463L274 527Z' }
    ];
    const placements = {
        rowan: [1190, 727, -.68], linden: [456, 510, .74], maple: [1140, 190, -.3],
        aspen: [768, 622, .72], alder: [985, 335, -.45],
        apple: [603, 692, .38], pear: [904, 411, -.75], cherry: [1340, 378, .34], plum: [1110, 436, -.38],
        ash: [354, 707, .43], elm: [1220, 313, -.75], birdcherry: [935, 391, .31],
        pine: [564, 678, .68], spruce: [1311, 783, -.37], larch: [901, 303, .55]
    };
    const edges = {
        strawberry: { x: 851, y: 735 }, bell: { x: 1115, y: 434 }, porcini: { x: 728, y: 518 },
        bolete: { x: 876, y: 681 }, raspberry: { x: 692, y: 768 }, clover: { x: 595, y: 524 },
        daisy: { x: 1040, y: 525 }, bilberry: { x: 728, y: 811 }, chanterelle: { x: 283, y: 556 }
    };
    const leaves = window.herbariumSpecies.map(entry => {
        const old = original.find(l => l.id === entry.id);
        if (old)
            return { ...entry, ...old };
        const [x, y, angle] = placements[entry.id];
        return { ...entry, spot: nearest({ x, y }, routes[entry.area]), angle };
    });
    const chapter = (a) => leaves.filter(l => l.area === a);
    const title = (a) => chapter(a)[0].place;
    const progress = (a) => chapter(a).filter(l => found.has(l.id)).length + ' / ' + chapter(a).length;
    const remaining = (a) => chapter(a).filter(l => !found.has(l.id));
    const saved = get(storage)?.split(',') || [];
    const found = new Set(leaves.filter(l => saved.includes(l.id)).map(l => l.id));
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
    const walkKey = 'gerbagret.walk.2';
    function remember() { save(walkKey, JSON.stringify({ area, ...pos })); }
    function restore() {
        try {
            const v = JSON.parse(get(walkKey) || 'null');
            if (!v || !areas.includes(v.area) || !Number.isInteger(v.branch) || !Number.isFinite(v.d))
                return;
            const a = v.area;
            if (!routes[a][v.branch])
                return;
            area = a;
            paths = routes[a];
            pos = { branch: v.branch, d: clamp(v.d, 0, end(v.branch).d) };
        }
        catch { /* Ignore unreadable local saves. */ }
    }
    restore();
    window.addEventListener('pagehide', () => { if (ready)
        remember(); });
    let here = chapter(area), entered = 0, leaving;
    const signs = [];
    const visited = new Set();
    function placeSigns() {
        el('place').textContent = title(area);
        el('exits').replaceChildren();
        signs.length = 0;
        el('marks').replaceChildren();
        marks.length = 0;
        for (const item of specimens.filter(o => o.area === area)) {
            const button = document.createElement('button'), img = new Image();
            img.alt = '';
            img.src = 'assets/observations/' + item.id + '.webp';
            button.setAttribute('aria-label', 'Рассмотреть. ' + item.name);
            button.className = 'wild';
            button.classList.toggle('recorded', notes.has(item.id));
            button.append(img);
            button.onclick = () => approach(item);
            el('marks').append(button);
            marks.push({ item, button, center: edges[item.id] });
        }
        gates[area].forEach((gate, branch) => {
            if (!gate)
                return;
            const button = document.createElement('button');
            button.className = 'sign';
            button.textContent = gate.label;
            button.onclick = () => go({ branch, d: end(branch).d }, undefined, gate.to);
            signs.push({ button, branch });
            el('exits').append(button);
        });
    }
    function drawSigns() {
        for (const { button, center } of marks) {
            const x = (center.x - cx) * zoom, y = (center.y - cy) * zoom;
            button.hidden = x < -36 || x > w + 36 || y < -36 || y > h + 36;
            button.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)';
        }
        signs.forEach(({ button, branch }) => {
            const p = end(branch), x = (p.x - cx) * zoom, y = (p.y - cy) * zoom;
            const left = p.x < 835;
            const margin = w < 560 ? 56 : 70;
            const top = h < 500 ? 80 : 116;
            const fromBottom = p.y > 880;
            const sx = clamp(x + (fromBottom ? (left ? -110 : 110) : left ? -16 : 16), margin, w - margin);
            let sy = clamp(y + (p.y > 600 ? -65 : 44), top, h - (h < 500 ? 80 : 110));
            if (!fromBottom && h > 500 && Math.abs((point(pos).x - cx) * zoom - sx) < 74 && Math.abs((point(pos).y - cy) * zoom - sy) < 95) {
                sy = clamp(y + 60, top, h - 110);
            }
            button.classList.toggle('left', left);
            button.style.transform = 'translate(' + Math.round(sx) + 'px,' + Math.round(sy) + 'px) translate(-50%,-50%)';
            const edge = w >= 1000 ? 160 : 45;
            button.hidden = x < -edge || x > w + edge || y < -90 || y > h + 90;
        });
    }
    function enter(next, via, reset = false) {
        area = next;
        paths = routes[area];
        here = chapter(area);
        const branch = via ? gates[area].findIndex(g => g?.to === via) : -1;
        pos = branch >= 0 ? { branch, d: Math.max(0, end(branch).d - 135) } :
            area === 'woods' ? nearest({ x: 679, y: 798 }) : { branch: 0, d: end(0).d * .76 };
        destination = returnTo = null;
        leaving = chosen = inspecting = undefined;
        pose = branch > 0 ? 8 : 1;
        faceLeft = false;
        away = pose === 1;
        entered = visited.has(area) ? -10 : elapsed;
        visited.add(area);
        camera(true);
        placeSigns();
        remember();
        if (!reduced)
            canvas.animate?.([{ opacity: .3 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' });
        tip(reset ? 'Нажмите на тропинку или на мерцающий листочек' : title(area) + '  ·  ' + progress(area), 4);
    }
    function refresh() {
        el('count').textContent = found.size + ' / ' + leaves.length;
        el('guide').hidden = found.size === leaves.length;
        const seen = specimens.filter(o => notes.has(o.id)).length;
        el('seen').textContent = seen + ' / ' + specimens.length;
        for (const { button, item } of marks)
            button.classList.toggle('recorded', notes.has(item.id));
        el('restart').hidden = !found.size && !seen;
        el('confirm').hidden = true;
    }
    function approach(item) {
        if (!ready || book || action || paper.open)
            return;
        if (item.area !== area)
            enter(item.area);
        go(nearest(edges[item.id]));
        inspecting = item;
    }
    function observe(item) {
        if (!ready || book || action || paper.open)
            return;
        book = true;
        const known = item && notes.has(item.id);
        notes.open({ id: item?.id, onCue: audio.cue, onClose: () => {
                book = false;
                refresh();
                if (item && !known && notes.has(item.id)) {
                    tip(specimens.every(o => notes.has(o.id)) ? 'Все девять зарисовок в альбоме!' :
                        item.name + '  ·  ' + el('seen').textContent, 5);
                }
            }, onSeek: (id) => {
                const next = specimens.find(o => o.id === id);
                if (next)
                    approach(next);
            } });
    }
    el('notes').onclick = () => observe();
    function journal(l, replay = false) {
        book = true;
        paper.close();
        window.openJournal({ species: l.id, replay, collected: [...found], onCue: audio.cue, onClose: () => {
                book = false;
                if (replay) {
                    menu('collection');
                    return;
                }
                chosen = undefined;
                action = 0;
                pose = 8;
                destination = returnTo || { branch: l.spot.branch, d: Math.min(end(l.spot.branch).d, l.spot.d + 45) };
                returnTo = null;
                tip(!persisted ? 'Браузер не сохранил находку. Она доступна до перезагрузки.' :
                    found.size === leaves.length ? 'Собраны все 18 образцов! Откройте гербарий, чтобы полистать книгу.' :
                        !remaining(area).length ? 'Здесь собраны все листья. Выберите следующую тропу на карте.' :
                            l.short + ' в гербарии  ·  ' + found.size + ' из ' + leaves.length, 6);
            } });
    }
    function album() {
        const pages = el('pages');
        pages.replaceChildren();
        for (const a of areas) {
            const group = document.createElement('section'), h3 = document.createElement('h3');
            h3.textContent = title(a);
            group.append(h3);
            for (const l of chapter(a)) {
                const has = found.has(l.id), btn = document.createElement('button'), img = new Image();
                const art = cutouts[l.id];
                img.src = art instanceof HTMLCanvasElement ? art.toDataURL() : art.src;
                img.alt = '';
                btn.append(img, has ? l.short : 'Найти');
                if (!has)
                    btn.className = 'missing';
                btn.setAttribute('aria-label', (has ? 'Открыть страницу. ' : 'Найти лист. ') + l.name);
                btn.onclick = () => { paper.close(); if (has)
                    journal(l, true);
                else
                    seek(l); };
                group.append(btn);
            }
            pages.append(group);
        }
        const complete = found.size === leaves.length;
        el('collection').querySelector('h2').textContent = complete ? 'Гербарий собран!' : 'Мой гербарий';
        el('note').textContent = complete ? 'Все летние деревья в книге. Откройте любую страницу и полистайте книгу.' :
            'Выберите лист, чтобы открыть страницу, или силуэт, чтобы отправиться на поиски.';
    }
    function atlas() {
        const pins = el('pins');
        pins.replaceChildren();
        for (const a of areas) {
            const btn = document.createElement('button'), count = document.createElement('b');
            btn.className = a;
            count.textContent = progress(a);
            btn.append(title(a), count);
            if (a === area)
                btn.setAttribute('aria-current', 'location');
            btn.onclick = () => { paper.close(); if (a !== area)
                enter(a); };
            pins.append(btn);
        }
    }
    function menu(section) {
        if (book || action || !ready || paper.open)
            return;
        for (const id of ['atlas', 'collection', 'instructions'])
            el(id).hidden = id !== section;
        paper.className = section;
        refresh();
        if (section === 'collection')
            album();
        if (section === 'atlas')
            atlas();
        paper.showModal();
        paper.scrollTop = 0;
    }
    el('album').onclick = () => menu('collection');
    el('help').onclick = () => menu('instructions');
    el('map').onclick = () => menu('atlas');
    el('close').onclick = () => paper.close();
    el('restart').onclick = () => { el('confirm').hidden = false; el('restart').hidden = true; };
    el('cancel').onclick = refresh;
    el('reset').onclick = () => {
        found.clear();
        notes.reset();
        persisted = save(storage, '');
        refresh();
        paper.close();
        visited.clear();
        enter('woods', undefined, true);
    };
    function go(place, l, exit) {
        if (!ready || book || action || paper.open)
            return;
        if (l && chosen === l)
            return;
        returnTo = l && !chosen && !inspecting && !leaving && destination && distance(destination, place) > 60 ? destination : null;
        inspecting = undefined;
        leaving = exit;
        chosen = l;
        destination = place;
        markAt = elapsed;
        tipUntil = 0;
    }
    function seek(l) {
        if (l.area !== area)
            enter(l.area);
        go(l.spot, l);
    }
    function guide() {
        if (!ready || book || action || paper.open)
            return;
        audio.start();
        const nearby = remaining(area).sort((a, b) => distance(pos, a.spot) - distance(pos, b.spot));
        const l = nearby[0] || gates[area].flatMap(g => g ? remaining(g.to) : [])[0] || leaves.find(l => !found.has(l.id));
        if (l)
            seek(l);
    }
    el('guide').onclick = guide;
    document.addEventListener('keydown', event => {
        if (event.repeat || event.ctrlKey || event.metaKey || event.altKey)
            return;
        if (event.code === 'KeyE')
            guide();
        if (event.code === 'KeyM')
            menu('atlas');
        if (event.code === 'KeyN')
            observe();
    });
    function falling(l) {
        const time = elapsed - entered;
        return reduced ? 0 : clamp(1 - time / (1.5 + here.indexOf(l) * .45), 0, 1);
    }
    function leafPoint(l) {
        const p = point(l.spot), t = falling(l);
        return { x: p.x + Math.sin(t * 8) * 32 * t, y: p.y - t * 160 };
    }
    const world = (e) => ({ x: e.clientX / zoom + cx, y: e.clientY / zoom + cy });
    const target = (p) => here.filter(l => !found.has(l.id) && dist(leafPoint(l), p) < Math.max(35, 28 / zoom))
        .sort((a, b) => dist(leafPoint(a), p) - dist(leafPoint(b), p))[0];
    canvas.onpointermove = e => { canvas.style.cursor = target(world(e)) ? 'pointer' : 'default'; };
    canvas.onpointerdown = e => {
        if (e.button !== 0 || !e.isPrimary)
            return;
        const p = world(e), l = target(p);
        if (l) {
            go(l.spot, l);
            return;
        }
        const place = nearest(p), gate = gates[area][place.branch];
        go(place, undefined, gate && dist(p, end(place.branch)) < 45 ? gate.to : undefined);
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
            if (chosen && falling(chosen))
                return;
            if (!chosen)
                pos = { ...destination };
            destination = null;
            pose = away ? 1 : 8;
            if (leaving) {
                enter(leaving, area);
                return;
            }
            remember();
            if (inspecting) {
                const item = inspecting;
                inspecting = undefined;
                faceLeft = edges[item.id].x < before.x;
                pose = 8;
                observe(item);
                return;
            }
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
        if (area === 'woods' && pos.branch === 1 && p.x < 660)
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
        if (!l.shape) {
            cutouts[l.id] = pics[l.id];
            return;
        }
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
            const l = here[i % here.length], p = point(l.spot), phase = (elapsed * .15 + i * .631) % 1;
            ctx.save();
            ctx.translate(p.x + Math.sin(i * 21) * 145 + 39 * Math.sin(phase * 8), p.y - 250 + phase * 300);
            ctx.globalAlpha = Math.sin(Math.PI * phase) * .92;
            ctx.rotate(1.5 + Math.cos(phase * 11));
            ctx.scale(.4 + .6 * Math.cos(phase * 13), 1);
            ctx.drawImage(cutouts[l.id], -7, -10, 14, 21);
            ctx.restore();
        }
        if (area !== 'woods' && area !== 'brook')
            return;
        for (let i = 0; i < 11; i++) {
            ctx.strokeStyle = 'rgba(255,249,205,' + (.28 + .25 * Math.cos(i + elapsed * 3)) + ')';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse((area === 'woods' ? 1500 : 420) + Math.cos(i * 8) * 26, (area === 'woods' ? 498 : 165) + i * 38 + Math.sin(elapsed * 2 + i) * 3, 10 + 7 * Math.sin(i + elapsed * 2), 2, 0, 0, Math.PI);
            ctx.stroke();
        }
    }
    function leaf(l, i) {
        if (found.has(l.id) || (chosen === l && action > .68))
            return;
        const p = leafPoint(l), v = reduced ? .5 : .5 + .5 * Math.sin(elapsed * 2 + i);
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
        ctx.rotate(l.angle + falling(l) * .85);
        ctx.shadowColor = '#492900aa';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 3;
        const art = cutouts[l.id], scale = Math.min(36 / art.width, 43 / art.height);
        const width = art.width * scale, height = art.height * scale;
        ctx.drawImage(art, -width / 2, -height / 2, width, height);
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
        ctx.drawImage(pics[area], 0, 0, 1672, 941);
        air();
        here.forEach(leaf);
        if (destination && !chosen) {
            const p = point(destination);
            ctx.beginPath();
            ctx.strokeStyle = '#fff9d9';
            ctx.lineWidth = 2.5;
            ctx.ellipse(p.x, p.y, 14 + Math.max(0, 1 - (elapsed - markAt) * 2) * 24, 6, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        player();
        drawSigns();
    }
    async function load(name, url) {
        const pic = new Image();
        pic.src = 'assets/' + url;
        await pic.decode();
        pics[name] = pic;
    }
    Promise.all([...areas.map(a => load(a, 'summer/' + a + '.webp')), load('walk', 'summer/denim.webp'),
        ...leaves.map(l => load(l.id, l.art ? 'journal/field-' + l.art + '.jpg' : 'species/' + l.id + '-leaf.webp'))]).then(() => {
        leaves.forEach(cut);
        ready = true;
        refresh();
        placeSigns();
        visited.add(area);
        loadingButtons.forEach(b => b.disabled = false);
        tip(found.size === 12 && chapter('meadow').concat(chapter('pines')).every(l => !found.has(l.id)) ? 'На карте появились луг и бор. Ищите ягоды, грибы и цветы у тропы!' :
            found.size === leaves.length ? 'Все деревья в гербарии. Загляните в наблюдения!' :
                !remaining(area).length ? 'Откройте карту, чтобы продолжить прогулку' :
                    'Нажмите на тропинку или на мерцающий листочек', 10);
        requestAnimationFrame(render);
    }).catch(err => { el('tip').textContent = 'Не удалось загрузить лес. Обновите страницу.'; console.error(err); });
})();
