(() => {
  'use strict';

  const width = 1200;
  const height = 675;
  const portraitWidth = 860;
  const assetRoot = new URL('assets/journal/', document.currentScript.src);
  const sources = {
    leaf: new URL('leaf.jpg', assetRoot).href,
    cover: new URL('cover.jpg', assetRoot).href,
    writing: new URL('writing.jpg', assetRoot).href,
    spread: new URL('spread.jpg', assetRoot).href
  };
  const speciesOptions = {
    birch: { name: 'Берёза повислая', latin: 'Betula pendula', spread: sources.spread },
    oak: { name: 'Дуб черешчатый', latin: 'Quercus robur', spread: new URL('oak.jpg', assetRoot).href },
    willow: { name: 'Ива белая', latin: 'Salix alba', spread: new URL('willow.jpg', assetRoot).href }
  };
  const cues = [[0, 'leaf'], [2580, 'open'], [5180, 'crayon'], [7740, 'write'], [12480, 'close']];
  const duration = 13600;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const portraitPreference = matchMedia('(max-width: 640px) and (orientation: portrait)');
  let activeDialog;

  // Outlines follow the approved images at their encoded dimensions.
  const handheld = 'M0 632 Q45 582 70 480 Q93 422 112 401 Q125 376 225 337 Q267 307 318 319 Q403 327 454 369 L475 348 Q477 312 454 273 L437 237 L442 181 Q464 138 503 125 Q539 91 594 86 L648 91 L718 91 L779 77 L854 25 L810 73 L777 131 L777 204 L758 247 L746 284 L717 325 L682 353 L644 379 L596 394 L551 393 L510 374 Q486 365 457 385 Q492 411 431 443 Q474 485 425 503 Q412 506 397 501 Q431 556 384 568 L367 574 Q345 626 311 602 L295 600 Q260 634 244 675 H0 Z';
  const specimenOutline = 'M290 509 L325 439 Q340 410 354 373 Q337 359 325 345 L310 328 L302 309 L303 282 L309 255 L321 233 L343 220 L364 198 L387 194 L407 176 L428 175 L446 162 L463 152 L479 153 L491 143 L502 147 L558 96 L528 157 L528 182 L530 207 L525 227 L534 247 L528 268 L532 288 L523 316 L512 343 L487 364 L457 380 L426 385 L397 378 L380 369 Q362 367 354 386 L332 443 L297 513 Z';
  const oakOutline = 'M293 492 L308 436 Q310 424 305 415 Q294 409 304 395 Q314 387 301 375 Q292 358 306 354 Q321 358 317 345 Q303 332 299 316 Q296 301 306 294 Q316 286 326 303 Q342 317 343 307 Q346 294 325 281 Q311 274 306 254 Q302 233 319 230 Q332 224 344 240 Q363 268 369 247 Q373 230 352 211 Q329 187 337 173 Q351 144 376 174 Q398 203 395 171 Q384 131 402 123 Q417 113 426 137 Q435 152 444 138 Q459 99 480 103 Q488 104 492 112 Q496 121 505 111 Q521 95 530 118 Q536 128 527 145 Q518 157 542 158 Q563 157 556 183 Q550 203 527 211 Q507 221 531 224 Q550 225 556 244 Q560 263 542 276 Q517 286 476 280 Q453 278 463 293 Q472 296 490 300 Q512 307 509 328 Q504 349 483 348 Q457 351 430 340 Q407 337 420 352 Q434 357 438 369 Q446 390 418 385 Q389 376 380 381 Q369 386 382 399 Q390 410 378 410 Q353 403 344 419 Q338 428 327 431 L301 493 Z';
  const willowOutline = 'M268 527 L304 463 Q313 434 328 406 L350 367 L378 315 L407 270 L432 234 L462 196 L492 161 Q534 105 571 83 Q548 109 528 146 Q505 195 478 244 Q452 301 417 351 Q383 402 345 431 Q328 445 312 464 L274 529 Z';
  const nib = [960, 382];
  const pencilOutline = 'M956 383 L975 366 L1028 318 Q1019 310 1028 298 Q1028 270 1053 236 Q1077 208 1090 162 Q1121 87 1200 65 L1200 488 Q1175 477 1148 452 Q1119 467 1103 426 Q1072 434 1068 402 Q1058 389 1073 369 Q1056 354 1050 355 Q1006 377 956 383 Z';
  const gripOutline = 'M1027 299 Q1021 278 1053 236 Q1077 208 1090 162 Q1121 87 1200 65 L1200 207 Q1150 235 1083 279 Q1040 310 1027 299 Z M1200 289 Q1061 258 1060 333 Q1061 351 1073 369 Q1058 389 1068 402 Q1072 434 1103 426 Q1119 467 1148 452 Q1175 477 1200 488 Z';
  const coverOutline = 'M332 106 Q327 86 348 77 L653 7 Q668 4 679 21 L808 446 Q817 463 798 473 L481 549 Q469 554 458 539 Z';
  const waxOutline = 'M837 194 Q846 187 866 193 L945 225 Q954 231 954 244 Q952 257 941 263 L856 224 Q840 215 837 194 Z';

  const handwriting = [
    [[140, 286], [131, 310], [123, 344], [114, 382], [115, 389], [137, 387], [163, 374], [176, 355], [179, 336], [174, 324], [156, 317], [133, 319]],
    [[137, 289], [156, 286], [181, 285]],
    [[196, 349], [209, 346], [225, 336], [228, 326], [222, 323], [211, 329], [199, 345], [192, 363], [197, 376], [209, 379], [223, 370]],
    [[250, 351], [247, 374], [244, 401], [245, 421]],
    [[245, 399], [253, 367], [267, 337], [277, 326], [286, 324], [294, 335], [291, 351], [280, 367], [264, 376], [253, 374]],
    [[304, 349], [318, 346], [332, 335], [334, 327], [327, 325], [316, 332], [306, 345], [302, 366], [307, 374], [318, 377], [332, 368]],
    [[325, 299], [327, 298]],
    [[347, 300], [349, 299]],
    [[354, 339], [368, 329], [382, 325], [394, 331], [393, 341], [374, 353], [388, 355], [396, 365], [392, 383], [382, 399], [370, 405], [354, 408]],
    [[451, 328], [437, 324], [424, 333], [412, 350], [410, 367], [415, 375], [428, 374], [440, 361], [451, 332]],
    [[450, 335], [446, 361], [451, 374], [458, 377], [471, 365]],
    [[516, 375], [522, 353], [528, 328], [544, 325], [557, 324], [550, 348], [544, 375]],
    [[605, 325], [592, 329], [583, 344], [577, 360], [579, 371], [586, 377], [599, 372], [609, 358], [615, 342], [615, 332], [610, 325], [604, 326]],
    [[640, 334], [651, 318], [662, 296], [668, 283], [664, 279], [656, 285], [644, 307], [633, 334], [628, 356], [630, 371], [638, 377], [650, 374], [659, 361], [662, 350], [658, 342], [651, 341], [638, 347]],
    [[689, 326], [681, 344], [677, 363], [681, 373], [692, 375], [704, 361], [717, 328], [712, 352], [708, 368], [715, 375], [722, 372]],
    [[768, 328], [760, 325], [750, 333], [739, 346], [735, 363], [741, 374], [754, 376], [767, 365]],
    [[775, 375], [788, 357], [803, 338], [818, 324], [812, 349], [809, 368], [815, 376], [822, 374]],
    [[882, 329], [869, 325], [854, 335], [845, 352], [844, 367], [852, 377], [864, 372], [873, 358], [883, 328]],
    [[881, 333], [879, 353], [879, 369], [885, 377], [900, 370]],
    [[948, 327], [936, 322], [921, 325], [911, 336], [909, 346], [916, 354], [930, 352], [942, 337]],
    [[909, 380], [927, 368], [940, 344], [950, 324], [945, 350], [945, 370], [951, 379], nib]
  ];

  const crayonLines = [
    [[718, 326], [739, 282], [758, 238], [775, 192], [790, 145], [795, 80]],
    [[766, 211], [739, 204], [709, 207], [667, 230], [639, 260], [681, 218], [659, 291], [706, 204], [692, 282], [725, 211], [718, 254]],
    [[772, 182], [752, 153], [722, 143], [684, 146], [652, 165], [630, 222], [663, 160], [653, 235], [686, 149], [679, 212], [707, 147], [708, 203], [729, 155], [733, 191]],
    [[780, 135], [758, 105], [732, 89], [703, 93], [678, 120], [690, 139], [712, 94], [715, 141], [741, 99], [735, 146], [754, 111], [762, 145]],
    [[786, 134], [800, 97], [826, 78], [852, 87], [876, 125], [856, 146], [850, 91], [838, 139], [829, 86], [814, 136]],
    [[782, 183], [803, 154], [833, 139], [866, 145], [901, 166], [920, 205], [900, 212], [879, 151], [878, 228], [859, 144], [852, 210], [835, 150], [826, 191]],
    [[775, 221], [799, 199], [832, 211], [871, 238], [895, 282], [878, 311], [862, 228], [852, 307], [838, 218], [825, 274], [816, 214], [802, 251]],
    [[659, 331], [683, 317], [700, 339], [717, 307], [735, 336], [755, 310], [775, 328], [796, 313], [817, 328], [847, 325]],
    [[845, 431], [809, 436], [778, 443], [751, 454], [715, 474], [688, 497], [681, 529], [716, 502], [732, 477], [704, 482], [728, 445], [679, 467], [731, 445], [758, 437]],
    [[789, 442], [777, 457], [775, 477], [764, 505], [750, 527], [777, 497], [788, 462], [798, 478], [804, 509], [801, 539], [787, 539], [790, 506], [794, 473]]
  ];
  const oakCrayon = [
    [[727, 312], [761, 279], [767, 251], [785, 226], [785, 177], [804, 129]],
    [[828, 309], [804, 284], [805, 261], [793, 238], [784, 222], [756, 197], [719, 178], [697, 170], [644, 172], [677, 148], [716, 181], [700, 123], [746, 102], [755, 142], [788, 101], [804, 130], [824, 101], [868, 112], [859, 130], [840, 151]],
    [[660, 250], [688, 230], [644, 220], [686, 201], [754, 230], [717, 254], [711, 221], [751, 248], [796, 205], [820, 188], [850, 166], [911, 155], [929, 175], [910, 191], [867, 180], [847, 207], [889, 241], [871, 259], [848, 238], [836, 214], [893, 213], [939, 229], [942, 252], [910, 241]],
    [[647, 318], [676, 307], [718, 320], [741, 302], [767, 321], [805, 309], [841, 324], [886, 314]],
    [[883, 432], [839, 445], [804, 453], [759, 473], [695, 485], [649, 516], [683, 466], [719, 444], [744, 454], [730, 480], [702, 518], [691, 491]],
    [[780, 467], [765, 484], [753, 511], [746, 533], [756, 541], [777, 524], [795, 487]],
    [[833, 450], [821, 472], [816, 489], [834, 513], [855, 537], [860, 511], [842, 478]]
  ];
  const willowCrayon = [
    [[673, 306], [705, 284], [736, 252], [771, 225], [804, 193], [813, 151], [805, 116]],
    [[762, 228], [736, 205], [704, 217], [669, 237], [644, 271], [642, 222], [618, 247], [632, 203], [660, 166], [691, 139], [709, 161], [668, 200], [683, 158]],
    [[789, 196], [773, 161], [749, 150], [722, 122], [754, 94], [786, 88], [799, 112], [803, 135], [821, 96], [854, 110], [879, 130], [840, 136], [848, 155]],
    [[802, 199], [849, 175], [884, 171], [916, 172], [937, 199], [907, 184], [929, 229], [914, 255], [896, 212], [880, 182], [865, 227], [884, 267], [848, 225], [826, 204], [813, 241], [846, 264], [827, 230]],
    [[617, 304], [646, 293], [696, 320], [738, 304], [767, 315], [792, 294], [832, 278], [864, 285], [906, 269], [934, 290], [921, 315], [877, 328], [832, 315], [797, 329]],
    [[899, 422], [874, 434], [829, 441], [777, 461], [721, 472], [659, 489], [697, 448], [731, 440], [787, 441], [758, 475], [710, 507], [663, 543]],
    [[834, 450], [815, 467], [808, 489], [799, 520], [791, 540], [814, 515], [825, 483], [845, 456], [846, 492], [842, 527]]
  ];

  const clamp = (number, low = 0, high = 1) => Math.max(low, Math.min(high, number));
  const mix = (a, b, progress) => a + (b - a) * progress;
  const range = (time, start, end) => clamp((time - start) / (end - start));
  const ease = progress => progress * progress * (3 - 2 * progress);

  function makeCanvas(transparent = true) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d', { alpha: transparent, willReadFrequently: false });
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  function isolate(image, outline, soften = false) {
    const layer = makeCanvas();
    layer.save();
    layer.clip(new Path2D(outline));
    layer.drawImage(image, 0, 0);
    layer.restore();
    if (soften) {
      const edge = layer.createLinearGradient(1144, 0, width, 0);
      edge.addColorStop(0, 'transparent');
      edge.addColorStop(1, 'black');
      layer.globalCompositeOperation = 'destination-out';
      layer.fillStyle = edge;
      layer.fillRect(1144, 0, width - 1144, height);
    }
    return layer.canvas;
  }

  // Transfer nearby paper grain with a feathered edge to prepare the unfinished pages.
  function clean(image, patches) {
    const result = makeCanvas();
    result.drawImage(image, 0, 0);
    for (const { outline, tile, feather, brightness = 1 } of patches) {
      const erased = makeCanvas();
      const texture = makeCanvas();
      const [x, y, w, h] = tile;
      const paper = document.createElement('canvas');
      paper.width = w * 2;
      paper.height = h * 2;
      const sample = paper.getContext('2d');
      for (let horizontal = 0; horizontal < 2; horizontal++) {
        for (let vertical = 0; vertical < 2; vertical++) {
          sample.save();
          sample.translate(horizontal * w * 2, vertical * h * 2);
          sample.scale(horizontal ? -1 : 1, vertical ? -1 : 1);
          sample.drawImage(image, x, y, w, h, 0, 0, w, h);
          sample.restore();
        }
      }
      texture.filter = `brightness(${brightness})`;
      texture.fillStyle = texture.createPattern(paper, 'repeat');
      texture.fillRect(0, 0, width, height);
      erased.filter = `blur(${feather}px)`;
      erased.fill(new Path2D(outline));
      erased.filter = 'none';
      erased.globalCompositeOperation = 'source-in';
      erased.drawImage(texture.canvas, 0, 0);
      result.drawImage(erased.canvas, 0, 0);
    }
    return result.canvas;
  }

  function collectArtwork(images, species = 'birch') {
    const leafPatch = {
      outline: 'M270 535 L295 445 L319 405 Q275 384 280 277 Q284 223 329 201 L371 166 L489 125 L551 81 L575 89 L554 178 L565 222 L567 272 Q568 349 520 390 Q450 429 368 417 L357 439 L370 452 L360 480 L333 471 L306 537 Z',
      tile: [438, 415, 126, 126],
      feather: 8,
      brightness: 1
    };
    const artPatch = {
      outline: 'M613 96 Q688 70 772 70 Q842 68 913 82 L955 159 L961 248 L952 313 L937 344 L958 344 L957 425 H910 V547 H621 V425 H615 Z',
      tile: [438, 415, 125, 126],
      feather: 4
    };
    const unsignedSpread = clean(images.spread, [artPatch]);
    const emptySpread = clean(images.birchSpread || images.spread, [leafPatch, artPatch]);
    const writingPaper = [818, 477, 205, 138];
    const blankWriting = clean(images.writing, [
      { outline: 'M105 274 H198 V311 H957 V430 H101 V307 Z M316 286 H359 V314 H316 Z M629 269 H679 V320 H629 Z', tile: writingPaper, feather: 3 },
      { outline: 'M944 384 Q954 361 1003 318 Q1020 277 1050 220 Q1082 120 1136 80 L1200 53 H1220 V542 Q1154 539 1112 510 Q1065 491 1024 454 L967 426 Z', tile: writingPaper, feather: 14 }
    ]);

    return {
      ...images,
      emptySpread,
      unsignedSpread,
      blankWriting,
      handLeaf: isolate(images.leaf, handheld),
      specimen: isolate(images.spread, { birch: specimenOutline, oak: oakOutline, willow: willowOutline }[species]),
      coverFace: isolate(images.cover, coverOutline),
      pencil: isolate(images.writing, pencilOutline, true),
      grip: isolate(images.writing, gripOutline, true),
      wax: isolate(images.cover, waxOutline),
      drawing: trace({ birch: crayonLines, oak: oakCrayon, willow: willowCrayon }[species]),
      species
    };
  }

  function trace(lines) {
    const segments = [];
    let length = 0;
    let previous;
    for (const line of lines) {
      if (previous) {
        const hop = Math.hypot(line[0][0] - previous[0], line[0][1] - previous[1]);
        const end = length + Math.min(hop * .45, 16);
        segments.push({ from: previous, to: line[0], start: length, end, lifted: true });
        length = end;
      }
      for (let index = 1; index < line.length; index++) {
        const from = line[index - 1];
        const to = line[index];
        const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
        segments.push({ from, to, start: length, end: length + distance, lifted: false });
        length += distance;
      }
      previous = line.at(-1);
    }
    return { segments, length };
  }

  const letters = trace(handwriting);
  function reveal(layer, image, drawing, progress, size) {
    layer.clearRect(0, 0, width, height);
    layer.strokeStyle = 'white';
    layer.lineCap = 'round';
    layer.lineWidth = size;
    const distance = drawing.length * progress;
    let tip = drawing.segments[0].from;
    let lifted = false;
    layer.beginPath();
    for (const segment of drawing.segments) {
      if (distance < segment.start) break;
      const advance = range(distance, segment.start, segment.end);
      tip = [
        mix(segment.from[0], segment.to[0], advance),
        mix(segment.from[1], segment.to[1], advance)
      ];
      lifted = segment.lifted;
      if (!lifted) {
        layer.moveTo(...segment.from);
        layer.lineTo(...tip);
      }
    }
    layer.stroke();
    layer.globalCompositeOperation = 'source-in';
    layer.drawImage(image, 0, 0);
    layer.globalCompositeOperation = 'source-over';
    return { tip, lifted };
  }

  function layerImage(context, image, opacity = 1) {
    context.globalAlpha = opacity;
    context.drawImage(image, 0, 0);
    context.globalAlpha = 1;
  }

  function moveSprite(context, image, anchor, x, y, scale, rotation, opacity = 1) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.scale(scale, scale);
    context.globalAlpha = opacity;
    context.drawImage(image, -anchor[0], -anchor[1]);
    context.restore();
  }

  function drawLeaf(context, art, time) {
    if (art.species !== 'birch') {
      const approach = ease(range(time, 0, 1850));
      context.save();
      const scale = mix(1.34, 1.43, approach);
      context.translate(600, 337);
      context.scale(scale, scale);
      context.drawImage(art.spread, -419, -307);
      context.translate(-419, -307);
      context.scale(-1, 1);
      context.drawImage(art.spread, 0, 0);
      context.restore();
      return;
    }
    const drift = Math.sin(time * .003);
    const scale = 1.055 + .022 * ease(time / 1750);
    context.save();
    context.translate(565, 314);
    context.scale(scale, scale);
    context.drawImage(art.leaf, -565, -314);
    context.restore();
    // The foreground moves around the leaf stem, keeping the pinch together.
    moveSprite(context, art.handLeaf, [442, 386], 565 - 123 * scale + drift * 2, 314 + 72 * scale - drift * 3, scale, drift * .009);
  }

  function stretchedCover(context, face, target) {
    const [a, b, c] = [[333, 83], [670, 7], [459, 548]];
    const [p, q, r] = target;
    const denominator = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const m11 = ((q[0] - p[0]) * (c[1] - a[1]) - (r[0] - p[0]) * (b[1] - a[1])) / denominator;
    const m21 = ((r[0] - p[0]) * (b[0] - a[0]) - (q[0] - p[0]) * (c[0] - a[0])) / denominator;
    const m12 = ((q[1] - p[1]) * (c[1] - a[1]) - (r[1] - p[1]) * (b[1] - a[1])) / denominator;
    const m22 = ((r[1] - p[1]) * (b[0] - a[0]) - (q[1] - p[1]) * (c[0] - a[0])) / denominator;
    context.save();
    context.transform(m11, m12, m21, m22, p[0] - m11 * a[0] - m21 * a[1], p[1] - m12 * a[0] - m22 * a[1]);
    context.drawImage(face, 0, 0);
    context.restore();
  }

  function drawHinge(context, art, paper, progress) {
    layerImage(context, art.cover);
    const match = ease(range(progress, 0, .31));
    layerImage(context, paper, match);
    const turn = ease(range(progress, .24, .97)) * Math.PI;
    const reach = Math.cos(turn);
    const lift = Math.sin(turn);
    if (reach >= 0) {
      const shadow = context.createLinearGradient(600, 0, 978, 0);
      shadow.addColorStop(0, 'rgba(70, 45, 25, .47)');
      shadow.addColorStop(1, 'rgba(70, 45, 25, 0)');
      context.globalAlpha = match * lift;
      context.fillStyle = shadow;
      context.fillRect(597, 72, 375, 494);
      context.globalAlpha = 1;
      stretchedCover(context, art.coverFace, [
        [mix(333, 597, match), mix(83, 66, match)],
        [mix(670, 597 + 385 * reach, match), mix(7, 66 - 64 * lift, match)],
        [mix(459, 595, match), mix(548, 567, match)]
      ]);
      return;
    }

    // At the spine the cover turns edge-on and its cream endpaper faces the light.
    const span = Math.max(2, -reach * 380);
    context.save();
    context.globalAlpha = 1 - ease(range(progress, .88, 1));
    context.translate(596, 68);
    context.transform(span / 380, 55 * lift / 380, 0, 1, 0, 0);
    context.drawImage(paper, 214, 68, 380, 499, -380, 0, 380, 499);
    const shade = context.createLinearGradient(-380, 0, 0, 0);
    shade.addColorStop(0, 'rgba(89, 57, 31, 0)');
    shade.addColorStop(1, `rgba(89, 57, 31, ${lift * .40})`);
    context.fillStyle = shade;
    context.fillRect(-380, 0, 380, 499);
    context.restore();
  }

  function drawSpecimen(context, art, progress) {
    layerImage(context, art.emptySpread);
    const lowering = ease(range(progress, 0, .83));
    const fixing = ease(range(progress, .79, 1));
    if (fixing < 1) {
      context.save();
      context.shadowColor = `rgba(56, 40, 19, ${mix(.34, .10, lowering)})`;
      context.shadowBlur = mix(26, 3, lowering);
      context.shadowOffsetY = mix(36, 3, lowering);
      moveSprite(context, art.specimen, [380, 367], mix(224, 380, lowering), mix(315, 367, lowering),
        mix(1.20, 1, lowering), mix(-.44, 0, lowering), ease(range(progress, 0, .22)));
      context.restore();
    }
    layerImage(context, art.unsignedSpread, fixing);
  }

  function drawCrayon(context, brushLayer, art, progress) {
    layerImage(context, art.unsignedSpread);
    let point;
    if (brushLayer) {
      const progressOnPage = range(progress, .05, .87);
      point = reveal(brushLayer, art.spread, art.drawing, progressOnPage, 37);
      layerImage(context, brushLayer.canvas, 1 - ease(range(progress, .91, 1)));
    }
    const cleanup = ease(range(progress, .77, 1));
    context.save();
    context.clip(new Path2D('M610 70 H960 V342 H610 Z M631 422 H914 V551 H631 Z'));
    layerImage(context, art.spread, cleanup);
    context.restore();
    if (!point) return;
    const { tip, lifted } = point;
    const lift = -26 * ease(range(progress, .87, 1)) - (lifted ? 4 : 0);
    const toolOpacity = ease(range(progress, 0, .055)) * (1 - ease(range(progress, .88, 1)));
    const [x, y] = tip;
    moveSprite(context, art.wax, [837, 194], x, y + lift, .59, -.84, toolOpacity);
    moveSprite(context, art.grip, [960, 382], x + 9, y + lift - 3, .30, .13, toolOpacity);
  }

  function drawWriting(context, brushLayer, art, progress) {
    layerImage(context, art.blankWriting);
    const writing = range(progress, .045, .92);
    const { tip, lifted } = reveal(brushLayer, art.writing, letters, writing, 20);
    layerImage(context, brushLayer.canvas);
    context.save();
    context.clip(new Path2D('M99 266 H962 V424 H99 Z'));
    layerImage(context, art.writing, ease(range(progress, .92, .99)));
    context.restore();
    const [x, y] = tip;
    const handEntry = 1 - ease(range(progress, 0, .08));
    moveSprite(context, art.pencil, nib, x + 88 * handEntry, y + 90 * handEntry - (lifted ? 5 : 0),
      mix(.84, 1, range(writing, .74, 1)),
      Math.sin(writing * Math.PI * 12) * .034);
    layerImage(context, art.writing, ease(range(progress, .965, 1)));
    return clamp(x - portraitWidth * .62, 0, width - portraitWidth);
  }

  function drawSpreadWriting(context, art, progress) {
    drawCrayon(context, null, art, 1);
    const [start, end] = art.species === 'oak' ? [629, 951] : [673, 905];
    const titleX = mix(start, end, range(progress, .03, .77));
    const latinX = mix(start + 58, end - 44, range(progress, .79, 1));
    context.save();
    context.beginPath();
    context.rect(start - 2, 340, titleX - start + 2, 53);
    if (progress > .79) context.rect(start - 2, 393, latinX - start + 2, 29);
    context.clip();
    layerImage(context, art.spread);
    context.restore();
    const [x, y] = progress < .79 ? [titleX, 368] : [latinX, 404];
    moveSprite(context, art.pencil, nib, x, y + Math.sin(progress * 96) * 5, .35,
      Math.sin(progress * 72) * .06, ease(range(progress, 0, .06)) * (1 - ease(range(progress, .94, 1))));
  }

  function renderFrame(scene, frame, brush, art, time, still) {
    let portraitX = 170;
    let shade = 0;
    if (still) {
      layerImage(frame, art.spread);
    } else if (time < 2580) {
      drawLeaf(frame, art, Math.min(time, 1900));
      const lookDown = ease(range(time, 1760, 2260));
      layerImage(frame, art.cover, lookDown);
      portraitX = mix(art.species === 'birch' ? 116 : 170, 186, lookDown);
    } else if (time < 3830) {
      drawHinge(frame, art, art.emptySpread, range(time, 2580, 3830));
    } else if (time < 5180) {
      drawSpecimen(frame, art, range(time, 3830, 5180));
    } else if (time < 7740) {
      drawCrayon(frame, brush, art, range(time, 5180, 7740));
    } else if (time < 10880) {
      if (art.species === 'birch') {
        portraitX = drawWriting(frame, brush, art, range(time, 7740, 10880));
      } else {
        drawSpreadWriting(frame, art, range(time, 7740, 10880));
      }
    } else if (time < 12480) {
      if (art.species === 'birch') {
        layerImage(frame, art.writing);
        const widen = ease(range(time, 10880, 11200));
        layerImage(frame, art.spread, widen);
        portraitX = mix(width - portraitWidth, 170, widen);
      } else {
        layerImage(frame, art.spread);
      }
    } else {
      drawHinge(frame, art, art.spread, 1 - range(time, 12480, 13470));
      shade = ease(range(time, 13330, duration));
    }

    const portrait = portraitPreference.matches;
    const sceneWidth = portrait ? portraitWidth : width;
    if (scene.canvas.width !== sceneWidth) scene.canvas.width = sceneWidth;
    scene.drawImage(frame.canvas, portrait ? portraitX : 0, 0, sceneWidth, height, 0, 0, sceneWidth, height);
    if (shade) {
      scene.fillStyle = `rgba(25, 40, 32, ${shade})`;
      scene.fillRect(0, 0, sceneWidth, height);
    }
  }

  let loadedImages;
  const preparedArtwork = new Map();
  function prepareArtwork(species) {
    if (!loadedImages) {
      loadedImages = Promise.all(
        Object.entries(sources).map(async ([name, src]) => [name, await loadImage(src)])
      ).then(entries => Object.fromEntries(entries));
    }
    if (!preparedArtwork.has(species)) {
      const artwork = loadedImages.then(async images => {
        if (species === 'birch') return collectArtwork(images);
        const spread = await loadImage(speciesOptions[species].spread);
        return collectArtwork({ ...images, spread, birchSpread: images.spread }, species);
      });
      preparedArtwork.set(species, artwork);
    }
    return preparedArtwork.get(species);
  }

  window.openJournal = ({ species = 'birch', replay = false, onClose = () => {}, onCue = () => {} } = {}) => {
    if (activeDialog) return;
    if (!Object.hasOwn(speciesOptions, species)) species = 'birch';
    const specimen = speciesOptions[species];
    const focused = document.activeElement;
    const dialog = document.createElement('dialog');
    const replayAsStill = replay || motionPreference.matches;
    dialog.className = 'journal-scene';
    dialog.setAttribute('aria-labelledby', 'journal-heading');
    dialog.innerHTML = `
      <div class="journal-frame">
        <div class="journal-top">
          <h2 class="journal-label" id="journal-heading">${specimen.name}</h2>
          <button type="button" class="journal-close" aria-label="Закрыть гербарий">×</button>
        </div>
        <figure class="journal-stage">
          <span class="journal-loading">Открываем гербарий…</span>
          <canvas aria-label="Разворот гербария с листом, рисунком и подписью" role="img"></canvas>
          <img class="journal-image-fallback" hidden alt="Две страницы гербария. Слева лист, справа рисунок, подписи «${specimen.name}» и ${specimen.latin}." />
        </figure>
        <div class="journal-actions">
          <span class="journal-status" hidden>${specimen.latin}</span>
          <div class="journal-buttons">
            <button type="button" class="journal-pause" aria-pressed="false">Пауза</button>
            <button type="button" class="journal-skip">К развороту</button>
            <button type="button" class="journal-confirm" hidden>Закрыть гербарий</button>
          </div>
        </div>
      </div>
    `;
    const query = selector => dialog.querySelector(selector);
    const closeButton = query('.journal-close');
    const pauseButton = query('.journal-pause');
    const skipButton = query('.journal-skip');
    const confirmButton = query('.journal-confirm');
    const status = query('.journal-status');
    const loading = query('.journal-loading');
    const fallback = query('.journal-image-fallback');
    const canvas = query('canvas');
    canvas.width = width;
    canvas.height = height;
    const scene = canvas.getContext('2d', { alpha: false });
    let frame;
    let brush;
    let art;
    let animation;
    let time = 0;
    let previous;
    let paused = false;
    let reading = replayAsStill;
    let cueIndex = 0;

    function dismiss() {
      if (activeDialog !== dialog) return;
      activeDialog = null;
      cancelAnimationFrame(animation);
      portraitPreference.removeEventListener('change', redraw);
      dialog.close();
      dialog.remove();
      if (focused instanceof HTMLElement && focused.isConnected) focused.focus({ preventScroll: true });
      onClose();
    }

    function redraw() {
      if (art) renderFrame(scene, frame, brush, art, time, reading);
    }

    function showSpread() {
      reading = true;
      cancelAnimationFrame(animation);
      loading.hidden = true;
      pauseButton.hidden = true;
      skipButton.hidden = true;
      confirmButton.hidden = false;
      status.hidden = false;
      fallback.hidden = false;
      fallback.src = specimen.spread;
      if (art) {
        redraw();
        fallback.hidden = true;
      }
    }

    function tick(now) {
      if (activeDialog !== dialog || reading) return;
      if (previous !== undefined && !paused) time += Math.min(now - previous, 80);
      previous = now;
      while (cueIndex < cues.length && time >= cues[cueIndex][0]) {
        const name = cues[cueIndex++][1];
        try {
          onCue(name);
        } catch (error) {
          console.error('Journal cue callback failed', error);
        }
      }
      if (time >= duration) {
        dismiss();
        return;
      }
      if (!paused) redraw();
      animation = requestAnimationFrame(tick);
    }

    closeButton.addEventListener('click', dismiss);
    confirmButton.addEventListener('click', dismiss);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss();
    });
    pauseButton.addEventListener('click', () => {
      paused = !paused;
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.textContent = paused ? 'Продолжить' : 'Пауза';
    });
    skipButton.addEventListener('click', () => {
      showSpread();
      confirmButton.focus();
    });
    portraitPreference.addEventListener('change', redraw);
    activeDialog = dialog;
    document.body.append(dialog);
    dialog.showModal();
    closeButton.focus();
    if (reading || !scene) {
      showSpread();
      return;
    }
    prepareArtwork(species).then(prepared => {
      if (activeDialog !== dialog || reading) return;
      art = prepared;
      frame = makeCanvas(false);
      brush = makeCanvas();
      loading.hidden = true;
      redraw();
      animation = requestAnimationFrame(tick);
    }).catch(error => {
      if (activeDialog !== dialog) return;
      console.error('Journal artwork could not be prepared', error);
      showSpread();
    });
  };
})();
