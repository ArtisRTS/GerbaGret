"use strict";
(() => {
    const regions = {
        summer: ['woods', 'grove', 'brook', 'garden', 'meadow', 'pines'],
        siberia: ['taiga', 'marsh', 'ridge', 'altai', 'katun', 'baikal']
    };
    const areas = [...regions.summer, ...regions.siberia];
    const regionOf = (a) => regions.siberia.some(id => id === a) ? 'siberia' : 'summer';
    let browsing = 'summer';
    const el = (id) => document.getElementById(id);
    const canvas = el('forest');
    const ctx = canvas.getContext('2d', { alpha: false });
    const loadingButtons = ['album', 'guide', 'help', 'map', 'travel', 'notes'].map(id => el(id));
    loadingButtons.forEach(b => b.disabled = true);
    const notes = window.forestNotes;
    const specimens = notes.items;
    const marks = [];
    let inspecting;
    const audio = window.forestAudio;
    const paper = el('paper');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    motion.addEventListener('change', () => { reduced = motion.matches; });
    const smooth = (v) => v * v * (3 - 2 * v);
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
        pines: trail([[455, 314], [376, 327], [250, 354], [165, 394], [114, 437], [98, 506], [121, 569], [185, 623], [302, 659], [406, 676], [588, 676], [753, 706], [944, 749], [1170, 763], [1312, 783], [1430, 826], [1534, 901]], [[455, 314], [402, 276], [260, 256], [164, 227], [109, 182], [111, 146], [155, 90]], [[455, 314], [672, 330], [851, 315], [948, 292], [983, 264], [932, 242], [857, 229]]),
        taiga: trail([[846, 475], [684, 494], [593, 522], [535, 558], [513, 601], [506, 654], [466, 696], [404, 723], [222, 763], [115, 804], [40, 872]], [[846, 475], [1009, 461], [1098, 439], [1158, 403], [1167, 374], [1118, 298], [1115, 268], [1171, 231], [1245, 213], [1398, 181], [1464, 150], [1465, 123], [1444, 86]]),
        marsh: trail([[834, 529], [1004, 538], [1136, 562], [1258, 602], [1339, 648], [1379, 702], [1427, 799], [1487, 852], [1581, 903]], [[834, 529], [672, 525], [555, 502], [465, 469], [399, 424], [367, 377], [369, 341], [427, 247], [428, 211], [389, 172], [307, 147], [165, 125], [93, 101]]),
        ridge: trail([[803, 535], [923, 563], [976, 592], [988, 624], [948, 660], [852, 686], [707, 703], [406, 716], [287, 742], [200, 778], [120, 831], [66, 895]], [[803, 535], [656, 490], [590, 455], [551, 413], [555, 378], [612, 327], [699, 290], [843, 255], [1126, 222], [1249, 200], [1344, 168], [1394, 123], [1383, 89]]),
        altai: trail([[737, 624], [939, 642], [1131, 671], [1305, 720], [1431, 765], [1530, 823], [1589, 896]], [[737, 624], [518, 600], [369, 557], [275, 515], [226, 465], [225, 414], [281, 370], [381, 332], [514, 301], [577, 262], [578, 226], [531, 194], [441, 165], [306, 143], [151, 119], [79, 95]]),
        katun: trail([[733, 649], [857, 680], [1125, 727], [1282, 759], [1414, 798], [1518, 853], [1574, 899]], [[733, 649], [576, 589], [497, 547], [455, 498], [454, 454], [507, 410], [593, 378], [756, 352], [825, 325], [848, 290], [852, 240], [916, 198], [998, 169], [1117, 144], [1166, 123], [1174, 92]]),
        baikal: trail([[605, 493], [569, 549], [573, 601], [613, 649], [693, 705], [808, 751], [885, 807], [930, 897]], [[605, 493], [676, 425], [695, 387], [682, 345], [637, 302], [506, 245], [464, 202], [458, 156], [412, 120], [335, 94]])
    };
    // Each exit and its reverse use the same branch indices as the local paths.
    const gates = {
        woods: [{ to: 'pines', label: 'В бор' }, { to: 'grove', label: 'В рощу' }, { to: 'brook', label: 'К ручью' }],
        grove: [{ to: 'woods', label: 'На опушку' }, { to: 'garden', label: 'В сад' }],
        brook: [{ to: 'woods', label: 'На опушку' }, { to: 'garden', label: 'В сад' }],
        garden: [{ to: 'brook', label: 'К ручью' }, { to: 'grove', label: 'В рощу' }, { to: 'meadow', label: 'На луг' }],
        meadow: [{ to: 'garden', label: 'В сад' }, { to: 'pines', label: 'В бор' }],
        pines: [{ to: 'woods', label: 'На опушку' }, { to: 'meadow', label: 'На луг' }, null],
        taiga: [{ to: 'baikal', label: 'К Байкалу' }, { to: 'marsh', label: 'На болото' }],
        marsh: [{ to: 'taiga', label: 'В тайгу' }, { to: 'ridge', label: 'К камням' }],
        ridge: [{ to: 'marsh', label: 'На болото' }, { to: 'altai', label: 'На Алтай' }],
        altai: [{ to: 'ridge', label: 'К камням' }, { to: 'katun', label: 'К Катуни' }],
        katun: [{ to: 'altai', label: 'На Алтай' }, { to: 'baikal', label: 'К Байкалу' }],
        baikal: [{ to: 'katun', label: 'К Катуни' }, { to: 'taiga', label: 'В тайгу' }]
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
                // Round the bend locally, preserving the distance scale used by old saves.
                const j = d - a.d < b.d - d ? i - 1 : i;
                if (j > 0 && j < line.length - 1) {
                    const prev = line[j - 1], mid = line[j], next = line[j + 1];
                    const r = Math.min(26, (mid.d - prev.d) * .45, (next.d - mid.d) * .45);
                    if (Math.abs(d - mid.d) < r) {
                        const t = (d - mid.d + r) / (2 * r);
                        const start = mix(mid, prev, r / (mid.d - prev.d)), finish = mix(mid, next, r / (next.d - mid.d));
                        return mix(mix(start, mid, t), mix(mid, finish, t), t);
                    }
                }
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
        pine: [564, 678, .68], spruce: [1311, 783, -.37], larch: [901, 303, .55],
        cedar: [514, 610, -.64], fir: [1165, 383, .53],
        dwarfbirch: [1172, 572, .47], rosemary: [377, 333, -.59],
        stonepine: [601, 707, -.56], juniper: [633, 318, .57],
        caragana: [1089, 665, .68], honeysuckle: [228, 419, -.52],
        buckthorn: [1051, 713, .61], laurelpoplar: [641, 372, -.57],
        dahurian: [818, 759, -.55], siberianapple: [680, 344, .63]
    };
    const edges = {
        strawberry: { x: 851, y: 735 }, bell: { x: 1115, y: 434 }, porcini: { x: 728, y: 518 },
        bolete: { x: 876, y: 681 }, raspberry: { x: 692, y: 768 }, clover: { x: 595, y: 524 },
        daisy: { x: 1040, y: 525 }, bilberry: { x: 728, y: 811 }, chanterelle: { x: 283, y: 556 },
        lingonberry: { x: 717, y: 611 }, cloudberry: { x: 938, y: 641 }, cranberry: { x: 549, y: 407 },
        bergenia: { x: 1193, y: 449 }, edelweiss: { x: 655, y: 598 },
        globeflower: { x: 937, y: 757 }, martagon: { x: 438, y: 414 },
        fireweed: { x: 777, y: 513 }, thyme: { x: 767, y: 623 },
        maral: { x: 731, y: 504 }, redbrush: { x: 1074, y: 641 }, goldenroot: { x: 483, y: 634 },
        peony: { x: 983, y: 358 }, redroot: { x: 1284, y: 614 }, sagan: { x: 901, y: 358 }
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
    let elapsed = 0, last, tipUntil = 0, markAt = -10;
    let speed = 0, stride = 0, lookX = 0, lookY = 0;
    let cameraDirty = true;
    document.addEventListener('visibilitychange', () => { last = undefined; });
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
    let overlayX = NaN, overlayY = NaN;
    function placeSigns() {
        overlayX = overlayY = NaN;
        document.body.setAttribute('data-region', regionOf(area));
        el('place').textContent = title(area);
        el('other').textContent = regionOf(area) === 'summer' ? 'Сибирь' : 'Летняя тропа';
        canvas.setAttribute('aria-label', title(area) + '. Нажмите на тропу, чтобы идти, или на лист, чтобы поднять его.');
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
            button.onclick = () => approach(item);
            el('marks').append(button);
            marks.push({ item, button, center: edges[item.id], img, hover: 0 });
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
    // Paint the plant behind the walker. A transparent DOM button keeps the same
    // pointer target and keyboard focus even when she stands in front of it.
    function drawPlants(dt) {
        const size = (h <= 480 ? 38 : clamp(w * .047, 47, 85)) / zoom;
        for (const mark of marks) {
            const { button, img, center } = mark;
            if (!img.naturalWidth || !img.naturalHeight || !img.complete)
                continue;
            if (center.x < cx - size || center.y < cy - size || center.x > cx + w / zoom + size || center.y > cy + h / zoom + size)
                continue;
            const hover = button.matches(':hover,:focus-visible') ? 1 : 0;
            mark.hover += (hover - mark.hover) * (reduced ? 1 : 1 - Math.exp(-dt * 14));
            const scale = (1 + .14 * mark.hover) * size / Math.max(img.naturalWidth, img.naturalHeight);
            const sw = img.naturalWidth * scale, sh = img.naturalHeight * scale;
            ctx.save();
            ctx.translate(center.x, center.y);
            if (!button.classList.contains('recorded')) {
                const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * .68);
                glow.addColorStop(0, '#fff1a993');
                glow.addColorStop(1, '#fff3ac00');
                ctx.fillStyle = glow;
                ctx.fillRect(-size, -size, size * 2, size * 2);
                const pulse = reduced ? 1 : .84 + .16 * Math.sin(elapsed * 2.3 + center.x);
                const r = 9 * pulse / zoom;
                ctx.save();
                ctx.translate(size * .4, -size * .45);
                ctx.scale(r, r);
                ctx.fillStyle = '#fffbe5';
                ctx.shadowColor = '#ffe694';
                ctx.shadowBlur = 5;
                ctx.fill(star);
                ctx.restore();
            }
            ctx.shadowColor = '#29250699';
            ctx.shadowBlur = 2;
            ctx.shadowOffsetY = 3;
            ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);
            ctx.restore();
        }
    }
    function drawSigns() {
        if (cx === overlayX && cy === overlayY && !destination)
            return;
        overlayX = cx;
        overlayY = cy;
        for (const { button, center } of marks) {
            const x = (center.x - cx) * zoom, y = (center.y - cy) * zoom;
            const hidden = x < -44 || x > w + 44 || y < -44 || y > h + 44;
            if (button.hidden !== hidden)
                button.hidden = hidden;
            if (!hidden)
                button.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) translate(-50%,-50%)';
        }
        signs.forEach(({ button, branch }) => {
            const p = end(branch), x = (p.x - cx) * zoom, y = (p.y - cy) * zoom;
            const left = p.x < 835;
            const margin = w < 560 ? 63 : 80;
            const top = h < 500 ? 80 : 116;
            const fromBottom = p.y > 880;
            const sx = fromBottom && w <= 665 ? (left ? margin : w - margin) :
                clamp(x + (fromBottom ? (left ? -110 : 110) : left ? -16 : 16), margin, w - margin);
            const bottom = h < 500 ? 80 : w <= 665 ? 158 : 110;
            const sy = clamp(y + (fromBottom ? -65 : 52), top, h - bottom);
            button.classList.toggle('left', left);
            button.style.transform = 'translate(' + sx.toFixed(2) + 'px,' + sy.toFixed(2) + 'px) translate(-50%,-50%)';
            const edge = w >= 1000 ? 160 : 45;
            button.hidden = regionOf(area) === 'summer' && (x < -edge || x > w + edge || y < -90 || y > h + 90);
        });
    }
    // A slow connection can leave the next landscape loading when a sign is clicked.
    function travelTo(next, arrive = () => { }, via, reset = false) {
        if (!ready)
            return;
        if (next === area && !reset) {
            arrive();
            return;
        }
        function finish() {
            enter(next, via, reset);
            arrive();
        }
        if (pics[next]) {
            finish();
            return;
        }
        ready = false;
        destination = null;
        leaving = chosen = inspecting = undefined;
        loadingButtons.forEach(b => b.disabled = true);
        tip('Открываем тропу…', Infinity);
        load(next, 'summer/' + next + '.webp').then(() => {
            ready = true;
            loadingButtons.forEach(b => b.disabled = false);
            finish();
        }, () => {
            ready = true;
            loadingButtons.forEach(b => b.disabled = false);
            tip('Не удалось загрузить тропу. Попробуйте ещё раз.');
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
        speed = stride = lookX = lookY = walkTime = 0;
        pose = branch > 0 ? 8 : 1;
        faceLeft = false;
        away = pose === 1;
        entered = visited.has(area) ? -10 : elapsed;
        visited.add(area);
        camera(true);
        placeSigns();
        remember();
        cameraDirty = true;
        if (!reduced)
            canvas.animate?.([{ opacity: .55 }, { opacity: 1 }], { duration: 460, easing: 'ease-out' });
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
        travelTo(item.area, () => {
            const plant = edges[item.id], spot = nearest(plant);
            // If her head would hide the specimen, stop a step to one side.
            const score = (place) => {
                const p = point(place), dx = Math.abs(p.x - plant.x), dy = p.y - plant.y;
                return dist(p, plant) + (dy > 0 && dy < 178 ? Math.max(0, 66 - dx) * 2 : 0);
            };
            const options = [spot, ...[-84, 84].map(offset => ({
                    branch: spot.branch, d: clamp(spot.d + offset, 0, end(spot.branch).d)
                }))];
            go(options.sort((a, b) => score(a) - score(b))[0]);
            inspecting = item;
        });
    }
    function observe(item, region = regionOf(area)) {
        if (!ready || book || action || paper.open)
            return;
        book = true;
        const known = item && notes.has(item.id);
        notes.open({ id: item?.id, region, onCue: audio.cue, onClose: () => {
                book = false;
                refresh();
                if (item && !known && notes.has(item.id)) {
                    tip(specimens.every(o => notes.has(o.id)) ? 'Все зарисовки в альбоме!' :
                        item.name + '  ·  ' + el('seen').textContent, 5);
                }
            }, onSeek: (id) => {
                const next = specimens.find(o => o.id === id);
                if (next)
                    approach(next);
            } });
    }
    el('notes').onclick = () => observe();
    el('herbs').onclick = () => { paper.close(); observe(undefined, 'siberia'); };
    function journal(l, replay = false) {
        book = true;
        paper.close();
        window.openJournal({ species: l.id, replay, collected: [...found], onCue: audio.cue, onClose: () => {
                book = false;
                if (replay) {
                    menu('collection', regionOf(l.area));
                    return;
                }
                chosen = undefined;
                action = 0;
                pose = 8;
                destination = returnTo || { branch: l.spot.branch, d: Math.min(end(l.spot.branch).d, l.spot.d + 45) };
                returnTo = null;
                tip(!persisted ? 'Браузер не сохранил находку. Она доступна до перезагрузки.' :
                    found.size === leaves.length ? 'Собраны все образцы! Откройте гербарий, чтобы полистать книгу.' :
                        !regions[regionOf(area)].some(a => remaining(a).length) ? 'Гербарий региона собран! Откройте карту другой области.' :
                            !remaining(area).length ? 'Здесь собраны все образцы. Выберите следующую тропу на карте.' :
                                l.short + ' в гербарии  ·  ' + found.size + ' из ' + leaves.length, 6);
            } });
    }
    function album() {
        const pages = el('pages');
        pages.replaceChildren();
        for (const a of regions[browsing]) {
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
        el('note').textContent = complete ? 'Все образцы в книге. Откройте любую страницу и полистайте книгу.' :
            'Выберите лист, чтобы открыть страницу, или силуэт, чтобы отправиться на поиски.';
    }
    function atlas() {
        const pins = el('pins');
        pins.replaceChildren();
        pins.classList.toggle('siberia', browsing === 'siberia');
        el('herbs').hidden = browsing !== 'siberia';
        for (const a of regions[browsing]) {
            const btn = document.createElement('button'), count = document.createElement('b');
            const local = specimens.filter(o => o.area === a);
            const sketched = local.filter(o => notes.has(o.id)).length;
            const tally = sketched + ' / ' + local.length;
            const samples = document.createElement('span'), sketches = document.createElement('span');
            samples.textContent = progress(a);
            sketches.textContent = tally;
            count.append(samples, sketches);
            btn.className = a;
            btn.setAttribute('aria-label', title(a) + '. Листья ' + progress(a) + '. Зарисовки ' + tally);
            btn.title = 'Листья ' + progress(a) + ' · Зарисовки ' + tally;
            btn.append(title(a), count);
            if (a === area)
                btn.setAttribute('aria-current', 'location');
            btn.onclick = () => { paper.close(); travelTo(a); };
            pins.append(btn);
        }
    }
    function chooseRegion(region) {
        browsing = region;
        for (const key of ['summer', 'siberia']) {
            const items = leaves.filter(l => regionOf(l.area) === key);
            el(key).setAttribute('aria-pressed', String(key === region));
            el(key).dataset.count = items.filter(l => found.has(l.id)).length + ' / ' + items.length;
        }
        refresh();
        if (!el('collection').hidden)
            album();
        if (!el('atlas').hidden)
            atlas();
        paper.scrollTop = 0;
    }
    el('summer').onclick = () => chooseRegion('summer');
    el('siberia').onclick = () => chooseRegion('siberia');
    function menu(section, region = regionOf(area)) {
        if (book || action || !ready || paper.open)
            return;
        for (const id of ['atlas', 'collection', 'instructions'])
            el(id).hidden = id !== section;
        paper.className = section;
        el('regions').hidden = section === 'instructions';
        chooseRegion(region);
        paper.showModal();
        paper.scrollTop = 0;
    }
    el('album').onclick = () => menu('collection');
    el('help').onclick = () => menu('instructions');
    el('map').onclick = () => menu('atlas');
    el('travel').onclick = () => menu('atlas', regionOf(area) === 'summer' ? 'siberia' : 'summer');
    function openLinkedMap() {
        const link = window.location?.hash;
        if ((link !== '#siberia' && link !== '#herbs') || !ready || action || book)
            return;
        if (paper.open)
            paper.close();
        if (link === '#herbs')
            observe(undefined, 'siberia');
        else
            menu('atlas', 'siberia');
        // A normal refresh should resume the walk after arriving from a shared link.
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.addEventListener('hashchange', openLinkedMap);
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
        travelTo('woods', () => { }, undefined, true);
    };
    function go(place, l, exit) {
        if (!ready || book || action || paper.open)
            return;
        if (l && chosen === l)
            return;
        const samePath = destination && Math.abs(distance(pos, place) + distance(place, destination) - distance(pos, destination)) < 1;
        returnTo = l && samePath && !chosen && !inspecting && !leaving && destination && distance(destination, place) > 60 ? destination : null;
        inspecting = undefined;
        leaving = exit;
        chosen = l;
        destination = place;
        markAt = elapsed;
        tipUntil = 0;
    }
    function seek(l) {
        travelTo(l.area, () => go(l.spot, l));
    }
    function guide() {
        if (!ready || book || action || paper.open)
            return;
        audio.start();
        const nearby = remaining(area).sort((a, b) => distance(pos, a.spot) - distance(pos, b.spot));
        const l = nearby[0] || gates[area].flatMap(g => g ? remaining(g.to) : [])[0] ||
            regions[regionOf(area)].flatMap(remaining)[0] || leaves.find(l => !found.has(l.id));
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
        return reduced ? 0 : smooth(clamp(1 - time / (1.7 + here.indexOf(l) * .42), 0, 1));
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
        const p = point(pos), ease = snap ? 1 : 1 - Math.exp(-dt * 7);
        const x = clamp(p.x + lookX - w * .5 / zoom, 0, 1672 - w / zoom);
        const y = clamp(p.y + lookY - h * .61 / zoom, 0, 941 - h / zoom);
        cx += (x - cx) * ease;
        cy += (y - cy) * ease;
        if (Math.abs(x - cx) < .01)
            cx = x;
        if (Math.abs(y - cy) < .01)
            cy = y;
    }
    function resize() {
        w = innerWidth;
        h = innerHeight;
        ratio = Math.min(2, devicePixelRatio || 1, Math.sqrt(4500000 / (w * h)));
        cameraDirty = true;
        overlayX = overlayY = NaN;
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
        if (!destination) {
            lookX *= Math.exp(-dt * 8);
            lookY *= Math.exp(-dt * 8);
            return;
        }
        const before = point(pos), cruise = 110 + before.y * .09;
        const gap = Math.max(0, distance(pos, destination) - (chosen ? 25 : 0));
        const braking = Math.sqrt(2 * cruise * 5 * gap);
        speed = Math.min(cruise, speed + dt * cruise * 6, braking);
        const step = dt * speed;
        if (gap <= Math.max(.15, step)) {
            speed = stride = 0;
            if (chosen && falling(chosen)) {
                pose = away ? 1 : 8;
                return;
            }
            if (!chosen)
                pos = { ...destination };
            destination = null;
            pose = away ? 1 : 8;
            if (leaving) {
                travelTo(leaving, () => { }, area);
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
                pose = 9;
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
        const dx = p.x - before.x, dy = p.y - before.y;
        if (Math.abs(dx) > step * .12)
            faceLeft = dx < 0;
        if (Math.abs(dy) > step * .065)
            away = dy < 0;
        const lead = reduced ? 0 : .14 / Math.max(dt, .001);
        lookX += (dx * lead - lookX) * (1 - Math.exp(-dt * 6));
        lookY += (dy * lead - lookY) * (1 - Math.exp(-dt * 6));
        const old = Math.floor(walkTime * 2);
        stride = speed / cruise;
        walkTime += step / (cruise * .58);
        if (Math.floor(walkTime * 2) !== old)
            audio.step();
        pose = (Math.floor(walkTime * 4 + .5) + 1) % 4 + (away ? 0 : 4);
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
        if (!reduced) {
            if (stride) {
                // All four poses share a planted foot. Compensate for head offsets in the painted sheet.
                const phase = walkTime * Math.PI * 2;
                ctx.translate(159 - [164, 156, 164, 160, 155, 155, 164, 157][pose] + 2 * Math.sin(phase), 0);
                const lift = 3 - 3 * Math.cos(phase * 2);
                ctx.scale(1, 1 + (lift - (pose % 2 === 0 ? 6 : 0)) * stride / 380);
            }
            else if (!action)
                ctx.scale(1, 1 + .005 * Math.sin(elapsed * 2));
        }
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
    const sparks = Array.from({ length: 68 }, () => [Math.random() * 1672, Math.random() * 941, Math.random() * 6.28]);
    const star = new Path2D('M0 -1 Q.08 -.08 .7 0Q.08 .08 0 1Q-.08 .08 -.7 0Q-.08 -.08 0 -1');
    const motes = {};
    function smallLeaf(id) {
        if (motes[id])
            return motes[id];
        const art = cutouts[id], scale = Math.min(40 / art.width, 50 / art.height);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(art.width * scale));
        c.height = Math.max(1, Math.round(art.height * scale));
        const brush = c.getContext('2d');
        brush.imageSmoothingQuality = 'high';
        brush.drawImage(art, 0, 0, c.width, c.height);
        return motes[id] = c;
    }
    function air() {
        if (reduced)
            return;
        for (const [x, y, seed] of sparks) {
            const t = elapsed + seed;
            if (x < cx - 35 || y < cy - 20 || x > cx + w / zoom + 35 || y > cy + h / zoom + 20)
                continue;
            ctx.fillStyle = 'rgba(255,248,196,' + (.29 + .26 * Math.sin(t * 1.35)) + ')';
            ctx.beginPath();
            ctx.arc(x + 29 * Math.sin(t * .45), y + 15 * Math.sin(t * .86), .8 + seed * .19, 0, Math.PI * 2);
            ctx.fill();
        }
        const count = ['ridge', 'altai', 'marsh', 'meadow'].includes(area) ? 3 : 8;
        for (let i = 0; i < count; i++) {
            const l = here[i % here.length], p = point(l.spot), phase = (elapsed * (.1 + .007 * (i % 5)) + i * .631) % 1;
            const x = p.x + Math.sin(i * 21) * 230 + 52 * Math.sin(phase * 8 + i), y = p.y - 315 + phase * 350;
            if (x < cx - 18 || y < cy - 18 || x > cx + w / zoom + 18 || y > cy + h / zoom + 18)
                continue;
            const art = smallLeaf(l.id), s = .28 + .035 * (i % 4);
            ctx.save();
            ctx.translate(x, y);
            ctx.globalAlpha = Math.sin(Math.PI * phase) * .7;
            ctx.rotate(i + 1.4 * Math.cos(phase * 9 + i));
            ctx.scale(s * (.63 + .37 * Math.cos(phase * 13 + i)), s);
            ctx.drawImage(art, -art.width / 2, -art.height / 2);
            ctx.restore();
        }
        if (area === 'katun' || area === 'baikal' || area === 'marsh') {
            const pools = area === 'katun' ? [[216, 195], [137, 369], [152, 676], [374, 840]] :
                area === 'baikal' ? [[1243, 209], [1474, 369], [1344, 497], [1584, 630]] :
                    [[243, 272], [1111, 211], [1178, 385], [500, 693]];
            for (const [x, y] of pools)
                for (let i = 0; i < 9; i++) {
                    const t = elapsed * (area === 'katun' ? 2.4 : 1.2) + i * 7.6 + x;
                    ctx.strokeStyle = 'rgba(255,255,234,' + (.24 + .22 * Math.sin(t)) + ')';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.ellipse(x + 42 * Math.cos(4 * i) + Math.cos(t) * 6, y + i * 6 + Math.sin(t) * 3, 8 + 6 * Math.cos(t), 1.8, area === 'katun' ? -.36 : .07, 0, Math.PI);
                    ctx.stroke();
                }
            return;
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
        if (p.x < cx - 60 || p.y < cy - 60 || p.x > cx + w / zoom + 60 || p.y > cy + h / zoom + 60)
            return;
        ctx.save();
        ctx.translate(p.x, p.y);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 49);
        g.addColorStop(0, '#fffde7');
        g.addColorStop(.48, '#ffe6a68a');
        g.addColorStop(1, '#ffd97000');
        ctx.fillStyle = g;
        ctx.globalAlpha = .78 + .22 * v;
        ctx.fillRect(-50, -50, 100, 100);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fffde1';
        ctx.shadowColor = '#fffebc';
        ctx.shadowBlur = 6;
        for (const [x, y, s] of [[-16, -24 - v * 4, 4 + v * 3], [18, -15, 5 - v * 2], [6, -32, 3]]) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(s, s);
            ctx.fill(star);
            ctx.restore();
        }
        ctx.rotate(l.angle + falling(l) * .85);
        ctx.shadowColor = '#492900aa';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 3;
        const art = cutouts[l.id], scale = Math.min(41 / art.width, 49 / art.height);
        const width = art.width * scale, height = art.height * scale;
        ctx.drawImage(art, -width / 2, -height / 2, width, height);
        ctx.restore();
    }
    function render(now) {
        const dt = last === undefined ? 0 : clamp((now - last) / 1000, 0, .25);
        last = now;
        requestAnimationFrame(render);
        if (document.hidden || ((book || paper.open) && !cameraDirty))
            return;
        if (ready && !paper.open && !book) {
            // Substeps keep motion and stopping distance consistent at low refresh rates.
            const parts = Math.ceil(dt * 90);
            for (let i = 0; i < parts; i++) {
                elapsed += dt / parts;
                move(dt / parts);
                camera(false, dt / parts);
                if (book || !ready)
                    break;
            }
        }
        cameraDirty = false;
        if (elapsed > tipUntil && el('tip').style.opacity !== '0')
            el('tip').style.opacity = '0';
        const z = ratio * zoom;
        ctx.setTransform(z, 0, 0, z, -cx * z, -cy * z);
        ctx.drawImage(pics[area], 0, 0, 1672, 941);
        air();
        drawPlants(dt);
        here.forEach(leaf);
        if (destination) {
            const p = chosen ? leafPoint(chosen) : point(destination);
            const t = reduced ? 1 : Math.min(1, (elapsed - markAt) / .57);
            const radius = chosen ? 26 : 13;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.scale(1, chosen ? 1 : .44);
            ctx.shadowColor = '#483a18';
            ctx.shadowBlur = 4;
            ctx.strokeStyle = '#fff7cc';
            ctx.lineWidth = chosen ? 1.5 : 3;
            if (t < 1) {
                ctx.globalAlpha = .9 * (1 - t);
                ctx.beginPath();
                ctx.arc(0, 0, radius + 27 * t * (2 - t), 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.globalAlpha = reduced ? .85 : .78 + .17 * Math.cos((elapsed - markAt) * 4);
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, Math.PI * 2);
            ctx.stroke();
            if (!chosen) {
                ctx.fillStyle = '#fff6bf';
                ctx.beginPath();
                ctx.arc(0, 0, 4, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
        player();
        drawSigns();
    }
    const loading = new Map();
    function load(name, url, priority = 'auto') {
        const pending = loading.get(name);
        if (pending)
            return pending;
        const pic = new Image();
        pic.fetchPriority = priority;
        pic.src = 'assets/' + url;
        const task = pic.decode().then(() => { pics[name] = pic; }).finally(() => loading.delete(name));
        loading.set(name, task);
        return task;
    }
    Promise.all([load(area, 'summer/' + area + '.webp'), load('walk', 'summer/denim.webp'),
        ...leaves.map(l => load(l.id, l.art ? 'journal/field-' + l.art + '.jpg' : 'species/' + l.id + '-leaf.webp'))]).then(() => {
        leaves.forEach(cut);
        ready = true;
        refresh();
        placeSigns();
        visited.add(area);
        loadingButtons.forEach(b => b.disabled = false);
        tip(found.size === leaves.length ? 'Гербарий собран. Загляните в наблюдения!' :
            area === 'woods' && found.size > 0 && !leaves.some(l => regionOf(l.area) === 'siberia' && found.has(l.id)) ? 'Откройте «Сибирь» рядом с картой, чтобы выбрать новую тропу.' :
                !remaining(area).length ? 'Откройте карту, чтобы продолжить прогулку' :
                    'Нажмите на тропинку или на мерцающий листочек', 10);
        // Paint the current trail behind the album before the modal pauses rendering.
        requestAnimationFrame(now => { render(now); openLinkedMap(); });
        // Warm the other paths after the first frame is scheduled, without blocking play.
        for (const a of areas)
            if (a !== area)
                load(a, 'summer/' + a + '.webp', 'low').catch(() => { });
    }).catch(err => { el('tip').textContent = 'Не удалось загрузить лес. Обновите страницу.'; console.error(err); });
})();
