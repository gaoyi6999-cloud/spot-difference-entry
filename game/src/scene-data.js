// Scene catalogue for Moonlit Market — Spot the Difference.
// Every picture is drawn procedurally in render.js; this file only
// describes the levels and where their differences live.
// Coordinates are in each panel's logical space: 560 x 420.
// `kind` documents the trick used: colour, missing, extra, moved, sign.
(function () {
  'use strict';

  var LEVELS = [
    {
      id: 'market',
      name: 'Level 1 · Moonlit Market',
      tagline: 'Lanterns, tea stalls and one very smug cat.',
      seconds: 150,
      differences: [
        { id: 'm-moon',   x: 478, y: 62,  r: 34, kind: 'moved',   label: 'The moon changed phase' },
        { id: 'm-sign',   x: 118, y: 196, r: 30, kind: 'sign',    label: 'The tea sign now reads differently' },
        { id: 'm-lamp',   x: 300, y: 128, r: 28, kind: 'colour',  label: 'A lantern changed colour' },
        { id: 'm-cat',    x: 432, y: 348, r: 32, kind: 'missing', label: 'The cat vanished' },
        { id: 'm-apples', x: 196, y: 344, r: 34, kind: 'extra',   label: 'Extra apples appeared' },
        { id: 'm-awning', x: 392, y: 214, r: 36, kind: 'colour',  label: 'An awning changed colour' },
        { id: 'm-window', x: 66,  y: 118, r: 26, kind: 'missing', label: 'A window went dark' },
        { id: 'm-flag',   x: 238, y: 92,  r: 26, kind: 'colour',  label: 'The rooftop flag changed colour' }
      ]
    },
    {
      id: 'harbour',
      name: 'Level 2 · Harbour at Dusk',
      tagline: 'Fishing boats, gulls and a lighthouse with secrets.',
      seconds: 165,
      differences: [
        { id: 'h-light',  x: 492, y: 150, r: 34, kind: 'colour',  label: 'The lighthouse bands changed colour' },
        { id: 'h-sail',   x: 168, y: 218, r: 38, kind: 'colour',  label: 'A sail changed colour' },
        { id: 'h-gulls',  x: 320, y: 74,  r: 34, kind: 'extra',   label: 'Extra gulls arrived' },
        { id: 'h-buoy',   x: 392, y: 338, r: 28, kind: 'missing', label: 'The buoy is gone' },
        { id: 'h-sign',   x: 84,  y: 300, r: 30, kind: 'sign',    label: 'The harbour sign changed' },
        { id: 'h-barrel', x: 262, y: 356, r: 30, kind: 'extra',   label: 'An extra barrel appeared' },
        { id: 'h-flag',   x: 246, y: 204, r: 24, kind: 'missing', label: 'A boat flag disappeared' },
        { id: 'h-sun',    x: 96,  y: 82,  r: 32, kind: 'moved',   label: 'The sun sank lower' }
      ]
    },
    {
      id: 'garden',
      name: 'Level 3 · Lantern Garden',
      tagline: 'Koi, cherry blossom and a frog who may or may not exist.',
      seconds: 180,
      differences: [
        { id: 'g-blossom', x: 120, y: 108, r: 42, kind: 'colour',  label: 'The blossom changed colour' },
        { id: 'g-koi',     x: 300, y: 344, r: 36, kind: 'extra',   label: 'An extra koi joined the pond' },
        { id: 'g-frog',    x: 452, y: 330, r: 28, kind: 'missing', label: 'The frog hopped away' },
        { id: 'g-sign',    x: 486, y: 196, r: 28, kind: 'sign',    label: 'The garden plaque changed' },
        { id: 'g-lantern', x: 214, y: 238, r: 28, kind: 'colour',  label: 'A stone lantern glows differently' },
        { id: 'g-butterfly', x: 372, y: 120, r: 26, kind: 'extra', label: 'A butterfly appeared' },
        { id: 'g-stone',   x: 150, y: 356, r: 30, kind: 'missing', label: 'A stepping stone is missing' },
        { id: 'g-pagoda',  x: 330, y: 150, r: 32, kind: 'colour',  label: 'The pagoda roof changed colour' },
        { id: 'g-moon',    x: 66,  y: 56,  r: 28, kind: 'moved',   label: 'The moon drifted' }
      ]
    }
  ];

  // Deterministic PRNG so starfields / cobbles are identical on both
  // panels and on every load (only the listed differences may differ).
  function seededRandom(seed) {
    var state = seed >>> 0;
    return function () {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  // Daily mode: a date-seeded shuffle picks 7 of the level's
  // differences, so everyone gets the same puzzle that day.
  function dailySubset(level, dateKey) {
    var hash = 2166136261;
    var text = dateKey + ':' + level.id;
    for (var i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    var rand = seededRandom(hash >>> 0);
    var pool = level.differences.slice();
    for (var j = pool.length - 1; j > 0; j--) {
      var k = Math.floor(rand() * (j + 1));
      var tmp = pool[j]; pool[j] = pool[k]; pool[k] = tmp;
    }
    return pool.slice(0, 7);
  }

  window.SpotDifference = window.SpotDifference || {};
  window.SpotDifference.LEVELS = LEVELS;
  window.SpotDifference.seededRandom = seededRandom;
  window.SpotDifference.dailySubset = dailySubset;
  window.SpotDifference.PANEL_W = 560;
  window.SpotDifference.PANEL_H = 420;
})();
