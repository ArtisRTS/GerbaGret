(() => {
  'use strict';

  const width = 1200;
  const height = 675;
  const portraitWidth = 860;
  const assetRoot = new URL('assets/journal/', document.currentScript.src);
  const speciesRoot = new URL('../species/', assetRoot);
  const sources = {
    lap: new URL('field-lap.jpg', assetRoot).href,
    cover: new URL('cover.jpg', assetRoot).href,
    writing: new URL('writing.jpg', assetRoot).href,
    spread: new URL('field-spread.jpg', assetRoot).href
  };
  const speciesOptions = {
    birch: { name: 'Берёза повислая', latin: 'Betula pendula', hand: 'denim-leaf.jpg', spread: sources.spread },
    oak: { name: 'Дуб черешчатый', latin: 'Quercus robur', hand: 'denim-oak-hand.jpg', spread: new URL('field-oak.jpg', assetRoot).href },
    willow: { name: 'Ива белая', latin: 'Salix alba', hand: 'denim-willow-hand.jpg', spread: new URL('field-willow.jpg', assetRoot).href }
  };
  const handGrip = [438, 387];
  const pinchMask = new Path2D('M411 388 Q426 378 434 382 Q442 385 444 398 Q450 414 436 428 Q424 443 402 448 L389 429 Q395 402 411 388 Z');
  const handSource = new URL('empty-hand.jpg', assetRoot).href;


  function getSpecimen(species) {
    const entry = window.herbariumSpecies?.find(({ id }) => id === species);
    if (Object.hasOwn(speciesOptions, species)) return { ...entry, ...speciesOptions[species] };
    return entry;
  }
  // All species use the same timeline. The camera rests on the leaf and
  // on the closed cover before the spine turns, then on the empty pages.
  const phases = {
    takeOut: 1900, closed: 2700, open: 3250, blank: 4650, place: 5100,
    crayon: 6450, write: 9010, signed: 12150, close: 13750, shut: 15150
  };
  const cues = [[0, 'leaf'], [phases.open, 'open'], [phases.crayon, 'crayon'],
    [phases.write, 'write'], [phases.close, 'close']];
  const duration = 15600;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const portraitPreference = matchMedia('(max-width: 640px) and (orientation: portrait)');
  let activeDialog;

  // Outlines follow the approved images at their encoded dimensions.
  const specimenOutline = 'M290 509 L325 439 Q340 410 354 373 Q337 359 325 345 L310 328 L302 309 L303 282 L309 255 L321 233 L343 220 L364 198 L387 194 L407 176 L428 175 L446 162 L463 152 L479 153 L491 143 L502 147 L558 96 L528 157 L528 182 L530 207 L525 227 L534 247 L528 268 L532 288 L523 316 L512 343 L487 364 L457 380 L426 385 L397 378 L380 369 Q362 367 354 386 L332 443 L297 513 Z';
  const oakOutline = 'M293 492 L308 436 Q310 424 305 415 Q294 409 304 395 Q314 387 301 375 Q292 358 306 354 Q321 358 317 345 Q303 332 299 316 Q296 301 306 294 Q316 286 326 303 Q342 317 343 307 Q346 294 325 281 Q311 274 306 254 Q302 233 319 230 Q332 224 344 240 Q363 268 369 247 Q373 230 352 211 Q329 187 337 173 Q351 144 376 174 Q398 203 395 171 Q384 131 402 123 Q417 113 426 137 Q435 152 444 138 Q459 99 480 103 Q488 104 492 112 Q496 121 505 111 Q521 95 530 118 Q536 128 527 145 Q518 157 542 158 Q563 157 556 183 Q550 203 527 211 Q507 221 531 224 Q550 225 556 244 Q560 263 542 276 Q517 286 476 280 Q453 278 463 293 Q472 296 490 300 Q512 307 509 328 Q504 349 483 348 Q457 351 430 340 Q407 337 420 352 Q434 357 438 369 Q446 390 418 385 Q389 376 380 381 Q369 386 382 399 Q390 410 378 410 Q353 403 344 419 Q338 428 327 431 L301 493 Z';
  const willowOutline = 'M268 527 L304 463 Q313 434 328 406 L350 367 L378 315 L407 270 L432 234 L462 196 L492 161 Q534 105 571 83 Q548 109 528 146 Q505 195 478 244 Q452 301 417 351 Q383 402 345 431 Q328 445 312 464 L274 529 Z';
  const coverOutline = 'M332 106 Q327 86 348 77 L653 7 Q668 4 679 21 L808 446 Q817 463 798 473 L481 549 Q469 554 458 539 Z';
  const waxTip = [837, 194];
  const waxOutline = 'M837 194 Q839 189 847 192 L872 198 L947 234 Q955 239 949 251 Q945 262 937 260 L862 226 Q849 213 837 198 Z';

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
    [[909, 380], [927, 368], [940, 344], [950, 324], [945, 350], [945, 370], [951, 379], [958, 382]]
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

  function isolate(image, outline) {
    const layer = makeCanvas();
    layer.save();
    layer.clip(new Path2D(outline));
    layer.drawImage(image, 0, 0);
    layer.restore();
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

  function sharedArtwork(images) {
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
    const emptySpread = clean(images.spread, [leafPatch, artPatch]);
    // The birch close-up has a hand baked into the artwork. Prepare both
    // stages from the same clean page so it never reappears during the fade.
    const tile = [652, 518, 210, 134];
    const writing = clean(images.writing, [{
      outline: 'M955 381 L962 359 L1007 323 L1007 269 L1058 185 L1081 95 L1157 24 H1240 V575 L1065 530 L1004 434 L955 400 Z',
      tile, feather: 4
    }, {
      outline: 'M957 376 L974 360 L988 386 L957 394 Z', tile, feather: 1
    }]);
    const blankWriting = clean(writing, [{
      outline: 'M105 274 H198 V311 H975 V430 H101 V307 Z M316 286 H359 V314 H316 Z M629 269 H679 V320 H629 Z',
      tile, feather: 3
    }]);
    return {
      ...images,
      artPatch,
      writing, blankWriting,
      emptySpread,
      blankTurn: restoreMargins(emptySpread, emptySpread),
      coverFace: isolate(images.cover, coverOutline),
      wax: isolate(images.cover, waxOutline)
    };
  }

  // Replace the thumbs on the paper with unobstructed page corners while
  // the cover is moving and before the hands reach the edges.
  function restoreMargins(image, emptySpread) {
    const layer = makeCanvas();
    layer.drawImage(image, 0, 0);
    layer.save();
    layer.translate(0, 648);
    layer.scale(1, -1);
    layer.drawImage(emptySpread, 202, 58, 62, 193, 192, 58, 62, 193);
    layer.drawImage(emptySpread, 928, 58, 74, 193, 938, 58, 74, 193);
    layer.restore();
    return layer.canvas;
  }

  function collectArtwork(images, species) {
    const unsignedSpread = clean(images.spread, [images.artPatch]);
    const crayonSpread = makeCanvas(false);
    layerImage(crayonSpread, unsignedSpread);
    clipped(crayonSpread, images.spread, legacyDrawingMask);
    return {
      ...images,
      finishedTurn: restoreMargins(images.spread, images.emptySpread),
      unsignedSpread,
      crayonSpread: crayonSpread.canvas,
      specimen: isolate(images.spread, { birch: specimenOutline, oak: oakOutline, willow: willowOutline }[species]),
      drawing: trace({ birch: crayonLines, oak: oakCrayon, willow: willowCrayon }[species]),
      species
    };
  }

  // Measure the cutout itself so broad leaves fit the paper after the tilt,
  // and the stem, wherever it is in the sprite, meets the same fingertip.
  function measureLeaf(image) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 180 / Math.max(image.width, image.height));
    canvas.width = Math.ceil(image.width * scale);
    canvas.height = Math.ceil(image.height * scale);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const points = [];
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (pixels[(y * canvas.width + x) * 4 + 3] > 112) points.push([x, y]);
      }
    }
    if (!points.length) throw new Error('Empty specimen cutout');
    const bottom = points.at(-1)[1];
    const foot = points.filter(([, y]) => y >= bottom - 2);
    const scaleX = image.width / canvas.width;
    const scaleY = image.height / canvas.height;
    const stem = [(foot.reduce((sum, [x]) => sum + x, 0) / foot.length + .5) * scaleX, (bottom + 1) * scaleY];
    return { stem, points: points.map(([x, y]) => [(x + .5) * scaleX - stem[0], (y + .5) * scaleY - stem[1]]) };
  }

  function tiltedBounds(points, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    let left = 0;
    let right = 0;
    let top = 0;
    let bottom = 0;
    for (const [x, y] of points) {
      const horizontal = x * cosine - y * sine;
      const vertical = x * sine + y * cosine;
      left = Math.min(left, horizontal);
      right = Math.max(right, horizontal);
      top = Math.min(top, vertical);
      bottom = Math.max(bottom, vertical);
    }
    return { left, right, top, bottom };
  }

  function drawHeldLeaf(background, leaf, { stem, points }) {
    const held = makeCanvas(false);
    layerImage(held, background);
    const angle = .76;
    const { left, right, top, bottom } = tiltedBounds(points, angle);
    const scale = Math.min(118 / Math.max(-left, 1), 405 / Math.max(right, 1),
      333 / Math.max(-top, 1), 145 / Math.max(bottom, 1), 530 / Math.max(leaf.width, leaf.height));
    moveSprite(held, leaf, stem, ...handGrip, scale, angle);
    clipped(held, background, pinchMask);
    return held.canvas;
  }

  function drawTape(context, paper, x, y, angle) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    const strip = new Path2D('M-23 -8 L21 -7 L24 6 L-22 8 L-20 4 Z');
    context.shadowColor = 'rgba(58,33,16,.32)';
    context.shadowBlur = 2;
    context.shadowOffsetY = 1;
    context.fillStyle = 'rgba(223, 196, 155, .44)';
    context.fill(strip);
    context.shadowColor = 'transparent';
    context.clip(strip);
    context.globalAlpha = .84;
    context.drawImage(paper, 252, 458, 47, 16, -23, -8, 47, 16);
    context.strokeStyle = 'rgba(154,119,74,.52)';
    context.stroke(strip);
    context.restore();
  }

  function drawContained(context, image, [x, y, width, height]) {
    const scale = Math.min(width / image.width, height / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    const left = x + (width - w) / 2;
    const top = y + (height - h) / 2;
    context.drawImage(image, left, top, w, h);
    return [left, top, w, h];
  }

  function chalkLines([x, y, w, h]) {
    const rows = Math.max(2, Math.ceil(h / 25));
    const columns = Math.max(2, Math.ceil(w / 29));
    return Array.from({ length: rows }, (_, row) => Array.from({ length: columns + 1 }, (_, column) => {
      const leftToRight = row % 2 === 0 ? column : columns - column;
      return [x + w * leftToRight / columns, y + h * (row + .5) / rows + 3 * Math.sin(row * 3 + column * 2)];
    }));
  }

  function titleLine(context, text, y, maxSize) {
    const family = 'Caveat, Georgia, cursive';
    context.font = `${maxSize}px ${family}`;
    const size = Math.min(maxSize, Math.floor(maxSize * 320 / Math.max(1, context.measureText(text).width)));
    context.font = `${size}px ${family}`;
    const textWidth = context.measureText(text).width;
    return { text, font: context.font, x: 788 - textWidth / 2, y, width: textWidth };
  }

  function writeLine(context, line, progress) {
    if (progress <= 0) return;
    context.save();
    if (progress < 1) {
      context.beginPath();
      context.rect(line.x - 5, line.y - 58, line.width * progress + 5, 75);
      context.clip();
    }
    context.font = line.font;
    context.fillStyle = 'rgba(83,51,32,.89)';
    context.fillText(line.text, line.x, line.y);
    context.restore();
  }

  function composeArtwork(shared, background, leaf, tree, detail, entry) {
    const measured = measureLeaf(leaf);
    const specimen = makeCanvas();
    const angle = .54;
    const { left, right, top, bottom } = tiltedBounds(measured.points, angle);
    const scale = Math.min(315 / (right - left), 406 / (bottom - top));
    const stemX = 411 - (left + right) * scale / 2;
    const stemY = 305 - (top + bottom) * scale / 2;
    moveSprite(specimen, leaf, measured.stem, stemX, stemY, scale, angle);

    const unsigned = makeCanvas(false);
    layerImage(unsigned, shared.emptySpread);
    unsigned.save();
    unsigned.shadowColor = 'rgba(75,49,17,.30)';
    unsigned.shadowBlur = 5;
    unsigned.shadowOffsetY = 3;
    layerImage(unsigned, specimen.canvas);
    unsigned.restore();
    drawTape(unsigned, shared.emptySpread, stemX + 18, stemY - 30, angle);

    const illustrations = makeCanvas(false);
    layerImage(illustrations, unsigned.canvas);
    const treeBounds = drawContained(illustrations, tree, [624, 79, 330, 253]);
    const detailBounds = drawContained(illustrations, detail, [647, 427, 270, 126]);

    const finished = makeCanvas(false);
    layerImage(finished, illustrations.canvas);
    const lines = [titleLine(finished, entry.name, 376, 47), titleLine(finished, entry.latin, 412, 34)];
    for (const line of lines) writeLine(finished, line, 1);

    return {
      ...shared,
      species: entry.id,
      leaf: drawHeldLeaf(background, leaf, measured),
      specimen: specimen.canvas,
      unsignedSpread: unsigned.canvas,
      crayonSpread: illustrations.canvas,
      spread: finished.canvas,
      finishedTurn: restoreMargins(finished.canvas, shared.emptySpread),
      drawing: trace([...chalkLines(treeBounds), ...chalkLines(detailBounds)]),
      lines
    };
  }

  function trace(lines) {
    const segments = [];
    let length = 0;
    let previous;
    for (const line of lines) {
      if (previous) {
        const hop = Math.hypot(line[0][0] - previous[0], line[0][1] - previous[1]);
        const end = length + Math.min(hop * .65, 90);
        if (hop > 0) segments.push({ from: previous, to: line[0], start: length, end, lifted: true });
        length = end;
      }
      for (let index = 1; index < line.length; index++) {
        const from = line[index - 1];
        const to = line[index];
        const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (distance > 0) segments.push({ from, to, start: length, end: length + distance, lifted: false });
        length += distance;
      }
      previous = line.at(-1);
    }
    return { segments, length };
  }

  const letters = trace(handwriting);
  const drawingMask = new Path2D('M610 70 H960 V342 H610 Z M631 422 H922 V556 H631 Z');
  const legacyDrawingMask = new Path2D('M610 70 H960 V342 H610 Z M631 422 H914 V551 H631 Z');
  const writingMask = new Path2D('M99 266 H962 V424 H99 Z');

  function reveal(layer, image, drawing, progress, size) {
    layer.clearRect(0, 0, width, height);
    layer.strokeStyle = 'white';
    layer.lineCap = 'round';
    layer.lineWidth = size;
    const distance = drawing.length * progress;
    let tip = drawing.segments[0].from;
    let lift = 0;
    layer.beginPath();
    for (const segment of drawing.segments) {
      if (distance < segment.start) break;
      const progress = range(distance, segment.start, segment.end);
      const advance = segment.lifted ? ease(progress) : progress;
      tip = [
        mix(segment.from[0], segment.to[0], advance),
        mix(segment.from[1], segment.to[1], advance)
      ];
      lift = segment.lifted ? Math.sin(progress * Math.PI) : 0;
      if (!segment.lifted) {
        layer.moveTo(...segment.from);
        layer.lineTo(...tip);
      }
    }
    layer.stroke();
    layer.globalCompositeOperation = 'source-in';
    layer.drawImage(image, 0, 0);
    layer.globalCompositeOperation = 'source-over';
    return { tip, lift };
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

  // A closed book is the right stack of pages under a single opaque lid.
  // The left page is painted only on the reverse of that lid, after it
  // has passed the spine. No open book is ever used as the backdrop.
  const rightStack = new Path2D('M595 65 Q620 57 657 60 L969 61 Q993 60 992 83 L1002 555 Q1006 588 977 588 L595 589 Z');
  const leftPage = new Path2D('M597 66 Q568 56 530 60 L234 60 Q208 59 207 86 L195 552 Q193 588 224 589 L595 589 Z');
  const leftGrip = new Path2D('M70 675 Q112 605 117 487 Q140 419 197 400 L195 474 Q219 420 240 422 Q257 423 251 449 Q235 501 216 521 L189 590 L143 675 Z');
  const rightGrip = new Path2D('M1128 675 Q1085 599 1080 492 Q1068 429 1001 400 L1002 477 Q979 412 960 417 Q942 423 951 451 Q969 513 986 524 L1010 593 L1056 675 Z');

  function clipped(context, image, mask) {
    context.save();
    context.clip(mask);
    context.drawImage(image, 0, 0);
    context.restore();
  }

  function drawHinge(context, art, paper, progress, arrival = 1) {
    layerImage(context, art.lap);
    if (progress >= 1) {
      layerImage(context, paper);
      return;
    }
    const u = ease(progress);
    const reach = Math.cos(u * Math.PI);
    const lift = Math.sin(u * Math.PI);
    const settle = ease(range(progress, .78, 1));

    context.save();
    // The whole book comes up from the lower edge, then shifts to the
    // right to give its opening cover room on the left.
    context.translate(-191 * (1 - u) + 78 * (1 - arrival), 655 * (1 - arrival));
    context.translate(598, 325);
    context.rotate(.105 * (1 - arrival));
    context.translate(-598, -325);
    context.save();
    context.shadowColor = 'rgba(52,22,8,.55)';
    context.shadowBlur = 23;
    context.shadowOffsetY = 13;
    context.fillStyle = '#473c21';
    context.fill(rightStack);
    context.restore();
    const pages = paper === art.emptySpread ? art.blankTurn : art.finishedTurn;
    clipped(context, pages, rightStack);
    const spine = 596;
    const shadow = context.createLinearGradient(spine, 0, 1000, 0);
    shadow.addColorStop(0, 'rgba(56,31,10,.50)');
    shadow.addColorStop(1, 'rgba(56,31,10,0)');
    context.save();
    context.clip(rightStack);
    context.globalAlpha = lift;
    context.fillStyle = shadow;
    context.fillRect(595, 56, 414, 540);
    context.restore();

    if (reach > .002) {
      stretchedCover(context, art.coverFace, [
        [spine - 4, 54], [spine + 404 * reach, 54 - 47 * lift], [spine - 4, 582]
      ]);
    } else if (reach < -.002) {
      context.save();
      context.translate(spine, 0);
      context.transform(-reach, .118 * lift, 0, 1, 0, 0);
      context.translate(-spine, 0);
      clipped(context, pages, leftPage);
      context.clip(leftPage);
      context.globalAlpha = lift * .34;
      context.fillStyle = '#5b3919';
      context.fillRect(185, 50, 424, 550);
      context.restore();
    }
    if (lift > 0) {
      const edgeX = spine + (reach > 0 ? 404 : 399) * reach;
      context.fillStyle = `rgba(139,109,55,${lift})`;
      context.fillRect(edgeX - 1.5, 58 - 47 * lift, 3, 523);
    }
    context.restore();

    // The hands meet the edges after the lid has cleared them.
    if (settle > 0) {
      context.save();
      context.globalAlpha = settle;
      context.translate(0, 92 * (1 - settle));
      clipped(context, paper, leftGrip);
      clipped(context, paper, rightGrip);
      context.restore();
      layerImage(context, paper, ease(range(progress, .90, 1)));
    }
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

  function drawWax(context, art, x, y, opacity, tilt = 0, scale = .69) {
    if (opacity <= 0) return;
    context.save();
    context.shadowColor = 'rgba(67, 40, 13, .35)';
    context.shadowBlur = 3 * scale;
    context.shadowOffsetY = 5 * scale;
    moveSprite(context, art.wax, waxTip, x, y, scale, -1.04 + tilt, opacity);
    context.restore();
  }

  function drawCrayon(context, brushLayer, art, progress) {
    layerImage(context, art.unsignedSpread);
    const drawingPage = art.crayonSpread;
    const cleanup = ease(range(progress, .82, 1));
    const progressOnPage = range(progress, .05, .87);
    const { tip, lift } = reveal(brushLayer, drawingPage, art.drawing, progressOnPage, 37);
    context.save();
    context.clip(art.lines ? drawingMask : legacyDrawingMask);
    layerImage(context, brushLayer.canvas);
    layerImage(context, drawingPage, cleanup);
    context.restore();
    const exitLift = 26 * ease(range(progress, .87, 1));
    const toolOpacity = ease(range(progress, 0, .055)) * (1 - ease(range(progress, .88, 1)));
    const [x, y] = tip;
    drawWax(context, art, x, y - exitLift - 5 * lift, toolOpacity, Math.sin(progress * 42) * .04);
  }

  function drawWriting(context, brushLayer, art, progress) {
    const closeup = ease(range(progress, 0, .075));
    if (closeup < 1) layerImage(context, art.crayonSpread);
    layerImage(context, art.blankWriting, closeup);
    const writing = range(progress, .045, .92);
    const { tip, lift } = reveal(brushLayer, art.writing, letters, writing, 20);
    layerImage(context, brushLayer.canvas, closeup);
    context.save();
    context.clip(writingMask);
    layerImage(context, art.writing, ease(range(progress, .92, .99)));
    context.restore();
    const [x, y] = tip;
    const opacity = closeup * (1 - ease(range(progress, .92, 1)));
    drawWax(context, art, x, y - 5 * lift, opacity, Math.sin(writing * Math.PI * 12) * .034, 1.66);
    return mix(170, clamp(x - portraitWidth * .62, 0, width - portraitWidth), closeup);
  }

  function drawSpreadWriting(context, art, progress) {
    layerImage(context, art.crayonSpread);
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
    layerImage(context, art.spread, ease(range(progress, .91, 1)));
    const lift = ease(range(progress, .77, .79));
    const x = mix(titleX, latinX, lift);
    const y = mix(368, 404, lift) - Math.sin(lift * Math.PI) * 14;
    drawWax(context, art, x, y + Math.sin(progress * 96) * 1.6,
      ease(range(progress, 0, .06)) * (1 - ease(range(progress, .94, 1))), Math.sin(progress * 72) * .03);
  }

  function drawNewWriting(context, art, progress) {
    layerImage(context, art.crayonSpread);
    const [title, latin] = art.lines;
    const titleProgress = range(progress, .08, .63);
    const latinProgress = range(progress, .73, .94);
    writeLine(context, title, titleProgress);
    writeLine(context, latin, latinProgress);
    const lift = ease(range(progress, .63, .73));
    const x = mix(title.x + title.width * titleProgress, latin.x + latin.width * latinProgress, lift);
    const y = mix(title.y, latin.y, lift) - 6 - Math.sin(lift * Math.PI) * 16;
    const toolOpacity = ease(range(progress, 0, .08)) * (1 - ease(range(progress, .94, 1)));
    const arrival = 1 - ease(range(progress, 0, .08));
    drawWax(context, art, x + 55 * arrival, y + 38 * arrival + Math.sin(progress * 128) * 1.4,
      toolOpacity, Math.sin(progress * 72) * .025);
  }

  function renderFrame(scene, frame, brush, art, time, still) {
    let portraitX = 170;
    const p = phases;
    if (still) {
      layerImage(frame, art.spread);
    } else if (time < p.takeOut) {
      layerImage(frame, art.leaf);
    } else if (time < p.open) {
      const arrival = range(time, p.takeOut, p.closed);
      drawHinge(frame, art, art.emptySpread, 0, ease(range(arrival, .22, 1)));
      if (arrival < .30) layerImage(frame, art.leaf, 1 - ease(arrival / .30));
    } else if (time < p.blank) {
      drawHinge(frame, art, art.emptySpread, range(time, p.open, p.blank));
    } else if (time < p.place) {
      layerImage(frame, art.emptySpread);
    } else if (time < p.crayon) {
      drawSpecimen(frame, art, range(time, p.place, p.crayon));
    } else if (time < p.write) {
      drawCrayon(frame, brush, art, range(time, p.crayon, p.write));
    } else if (time < p.signed) {
      const progress = range(time, p.write, p.signed);
      if (art.species === 'birch') portraitX = drawWriting(frame, brush, art, progress);
      else if (art.lines) drawNewWriting(frame, art, progress);
      else drawSpreadWriting(frame, art, progress);
    } else if (time < p.close) {
      if (art.species === 'birch') {
        layerImage(frame, art.writing);
        const widen = ease(range(time, p.signed, p.signed + 320));
        layerImage(frame, art.spread, widen);
        portraitX = mix(width - portraitWidth, 170, widen);
      } else {
        layerImage(frame, art.spread);
      }
    } else {
      drawHinge(frame, art, art.spread, 1 - range(time, p.close, p.shut));
    }
    const shade = still ? 0 : ease(range(time, p.shut + 120, duration));
    const portrait = portraitPreference.matches;
    const sceneWidth = portrait ? portraitWidth : width;
    if (scene.canvas.width !== sceneWidth) scene.canvas.width = sceneWidth;
    scene.drawImage(frame.canvas, portrait ? portraitX : 0, 0, sceneWidth, height, 0, 0, sceneWidth, height);
    if (shade) {
      scene.fillStyle = `rgba(25, 40, 32, ${shade})`;
      scene.fillRect(0, 0, sceneWidth, height);
    }
  }

  let shared;
  let hand;
  let latestArtwork;
  const legacyArtwork = new Map();
  const pendingArtwork = new Map();

  function prepareSharedArtwork() {
    if (!shared) {
      shared = Promise.all(
        Object.entries(sources).map(async ([name, src]) => [name, await loadImage(src)])
      ).then(entries => sharedArtwork(Object.fromEntries(entries))).catch(error => {
        shared = undefined;
        throw error;
      });
    }
    return shared;
  }

  function prepareArtwork(species) {
    if (Object.hasOwn(speciesOptions, species)) {
      if (legacyArtwork.has(species)) return legacyArtwork.get(species);
      const artwork = prepareSharedArtwork().then(async images => {
        const { hand, spread: url } = speciesOptions[species];
        const [leaf, spread] = await Promise.all([
          loadImage(new URL(hand, assetRoot).href),
          species === 'birch' ? images.spread : loadImage(url)
        ]);
        return collectArtwork({ ...images, leaf, spread }, species);
      }).catch(error => {
        legacyArtwork.delete(species);
        throw error;
      });
      legacyArtwork.set(species, artwork);
      return artwork;
    }
    if (latestArtwork?.species === species) return latestArtwork.promise;
    if (pendingArtwork.has(species)) {
      const request = pendingArtwork.get(species);
      latestArtwork = request;
      return request.promise;
    }
    const entry = getSpecimen(species);
    if (!entry) return Promise.reject(new Error(`Unknown specimen: ${species}`));
    if (!hand) {
      hand = loadImage(handSource).catch(error => {
        hand = undefined;
        throw error;
      });
    }
    // Keep one composed new spread. The browser caches its small source sprites.
    const request = { species };
    request.promise = Promise.all([
      prepareSharedArtwork(),
      hand,
      ...['leaf', 'tree', 'detail'].map(kind => loadImage(new URL(`${species}-${kind}.webp`, speciesRoot).href)),
      document.fonts?.load('47px Caveat', `${entry.name} ${entry.latin}`).catch(() => {})
    ]).then(([images, background, leaf, tree, detail]) => composeArtwork(images, background, leaf, tree, detail, entry))
      .catch(error => {
        if (latestArtwork === request) latestArtwork = undefined;
        throw error;
      }).finally(() => {
        pendingArtwork.delete(species);
      });
    pendingArtwork.set(species, request);
    latestArtwork = request;
    return request.promise;
  }

  window.openJournal = ({ species = 'birch', replay = false, collected = [], onClose = () => {}, onCue = () => {} } = {}) => {
    if (activeDialog) return;
    let specimen = getSpecimen(species);
    if (!specimen) {
      species = 'birch';
      specimen = getSpecimen(species);
    }
    const catalog = window.herbariumSpecies?.map(({ id }) => id) || Object.keys(speciesOptions);
    const pages = replay ? catalog.filter(id => (collected.includes(id) || id === species) && getSpecimen(id)) : [];
    const focused = document.activeElement;
    const dialog = document.createElement('dialog');
    const replayAsStill = replay || motionPreference.matches;
    dialog.className = replay ? 'journal-scene journal-gallery' : 'journal-scene';
    dialog.setAttribute('aria-labelledby', 'journal-heading');
    dialog.innerHTML = `
      <div class="journal-frame">
        <div class="journal-top">
          <h2 class="journal-label" id="journal-heading" aria-live="polite"></h2>
          <button type="button" class="journal-close" aria-label="Закрыть гербарий">×</button>
        </div>
        <figure class="journal-stage">
          <span class="journal-loading" role="status">Открываем гербарий…</span>
          <canvas hidden aria-label="Разворот гербария с листом, рисунком и подписью" role="img"></canvas>
          <img class="journal-image-fallback" hidden alt="" />
        </figure>
        <div class="journal-actions">
          <span class="journal-status" hidden></span>
          <div class="journal-buttons">
            <button type="button" class="journal-pause" aria-pressed="false">Пауза</button>
            <button type="button" class="journal-skip">К развороту</button>
            <div class="journal-navigation" hidden>
              <button type="button" class="journal-prev" aria-label="Предыдущий разворот" title="Предыдущий разворот">←</button>
              <button type="button" class="journal-next" aria-label="Следующий разворот" title="Следующий разворот">→</button>
            </div>
            <button type="button" class="journal-confirm" hidden>Закрыть гербарий</button>
          </div>
        </div>
        <p class="journal-fact" hidden></p>
      </div>
    `;
    const query = selector => dialog.querySelector(selector);
    const closeButton = query('.journal-close');
    const pauseButton = query('.journal-pause');
    const skipButton = query('.journal-skip');
    const confirmButton = query('.journal-confirm');
    const navigation = query('.journal-navigation');
    const prevButton = query('.journal-prev');
    const nextButton = query('.journal-next');
    const label = query('.journal-label');
    const status = query('.journal-status');
    const fact = query('.journal-fact');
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
    let loadId = 0;
    let drawnTime;

    function stopAnimation() {
      if (animation !== undefined) cancelAnimationFrame(animation);
      animation = undefined;
      previous = undefined;
    }

    function scheduleAnimation() {
      if (art && !paused && !reading && !document.hidden &&
          animation === undefined && activeDialog === dialog) {
        animation = requestAnimationFrame(tick);
      }
    }

    function visibilityChanged() {
      if (document.hidden) stopAnimation();
      else scheduleAnimation();
    }

    function updateLabels() {
      label.textContent = specimen.name;
      status.textContent = specimen.latin;
      fact.textContent = specimen.fact || '';
      const description = `Две страницы гербария. Слева образец, справа рисунок и подписи «${specimen.name}» и ${specimen.latin}.`;
      fallback.setAttribute('alt', description);
      if (replay) {
        confirmButton.textContent = 'К оглавлению';
        const index = pages.indexOf(species);
        prevButton.disabled = index <= 0;
        nextButton.disabled = index === -1 || index >= pages.length - 1;
      }
    }

    function dismiss() {
      if (activeDialog !== dialog) return;
      activeDialog = null;
      stopAnimation();
      portraitPreference.removeEventListener('change', redrawForViewport);
      motionPreference.removeEventListener('change', motionChanged);
      document.removeEventListener?.('visibilitychange', visibilityChanged);
      dialog.close();
      dialog.remove();
      if (focused instanceof HTMLElement && focused.isConnected) focused.focus({ preventScroll: true });
      onClose();
    }

    function redraw() {
      if (!art) return;
      let renderTime = time;
      const signed = art.species === 'birch' ? phases.signed + 320 : phases.signed;
      if (reading || time < phases.takeOut) renderTime = 0;
      else if (time >= phases.closed && time <= phases.open) renderTime = phases.closed;
      else if (time >= phases.blank && time <= phases.place) renderTime = phases.blank;
      else if (time >= signed && time <= phases.close) renderTime = signed;
      else if (time >= phases.shut && time <= phases.shut + 120) renderTime = phases.shut;
      if (drawnTime === renderTime) return;
      renderFrame(scene, frame, brush, art, renderTime, reading);
      drawnTime = renderTime;
    }

    function redrawForViewport() {
      drawnTime = undefined;
      redraw();
    }

    function showSpread() {
      reading = true;
      stopAnimation();
      pauseButton.hidden = true;
      skipButton.hidden = true;
      confirmButton.hidden = false;
      status.hidden = false;
      navigation.hidden = pages.length < 2;
      fact.hidden = !replay || !specimen.fact;
      if (art) {
        redrawForViewport();
        loading.hidden = true;
        fallback.hidden = true;
        canvas.hidden = false;
      }
    }

    function motionChanged(event) {
      if (event.matches && !reading) showSpread();
    }

    function loadPage(imageOnly = false) {
      const id = ++loadId;
      const isCurrent = () => activeDialog === dialog && id === loadId;
      const spreadUrl = specimen.spread;
      loading.textContent = 'Открываем гербарий…';
      loading.hidden = false;
      canvas.hidden = true;
      fallback.hidden = true;

      const failed = error => {
        if (!isCurrent()) return;
        console.error('Journal artwork could not be prepared', error);
        loading.textContent = 'Не удалось открыть разворот.';
        showSpread();
      };

      function useFallback(error) {
        if (!isCurrent()) return;
        art = undefined;
        canvas.hidden = true;
        if (!spreadUrl) {
          failed(error);
          return;
        }
        showSpread();
        loadImage(spreadUrl).then(() => {
          if (!isCurrent()) return;
          fallback.src = spreadUrl;
          fallback.hidden = false;
          loading.hidden = true;
        }).catch(failed);
      }

      if (imageOnly || !scene) return useFallback(new Error('Canvas is unavailable'));
      prepareArtwork(species).then(prepared => {
        if (!isCurrent()) return;
        art = prepared;
        frame ||= makeCanvas(false);
        if (reading) showSpread();
        else {
          brush ||= makeCanvas();
          redrawForViewport();
          canvas.hidden = false;
          loading.hidden = true;
          scheduleAnimation();
        }
      }).catch(useFallback);
    }

    function navigate(step) {
      const next = pages[pages.indexOf(species) + step];
      if (!reading || !next) return;
      const wasFocused = document.activeElement;
      species = next;
      specimen = getSpecimen(species);
      art = undefined;
      updateLabels();
      showSpread();
      if (wasFocused === prevButton && prevButton.disabled) nextButton.focus();
      if (wasFocused === nextButton && nextButton.disabled) prevButton.focus();
      loadPage(Boolean(specimen.spread));
    }

    function tick(now) {
      animation = undefined;
      if (activeDialog !== dialog || reading || paused || document.hidden) return;
      const elapsed = now - (previous ?? now);
      // A continuously slow device still has to reach the next phase.
      if (elapsed < 1000) time += Math.min(elapsed, 150);
      previous = now;
      while (cueIndex < cues.length && time >= cues[cueIndex][0]) {
        const name = cues[cueIndex++][1];
        try {
          onCue(name);
        } catch (error) {
          console.error('Journal cue callback failed', error);
        }
      }
      if (activeDialog !== dialog || reading || paused) return;
      if (time >= duration) {
        dismiss();
        return;
      }
      redraw();
      scheduleAnimation();
    }

    closeButton.addEventListener('click', dismiss);
    confirmButton.addEventListener('click', dismiss);
    prevButton.addEventListener('click', () => navigate(-1));
    nextButton.addEventListener('click', () => navigate(1));
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss();
    });
    pauseButton.addEventListener('click', () => {
      paused = !paused;
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.textContent = paused ? 'Продолжить' : 'Пауза';
      if (paused) stopAnimation();
      else scheduleAnimation();
    });
    skipButton.addEventListener('click', () => {
      showSpread();
      confirmButton.focus();
    });
    portraitPreference.addEventListener('change', redrawForViewport);
    motionPreference.addEventListener('change', motionChanged);
    document.addEventListener?.('visibilitychange', visibilityChanged);
    activeDialog = dialog;
    document.body.append(dialog);
    dialog.showModal();
    closeButton.focus();
    updateLabels();
    if (reading) showSpread();
    loadPage(reading && Boolean(specimen.spread));
  };
})();
