// Procedural Canvas 2D renderer. No images, no fonts, no network:
// every scene is painted from shapes, gradients and a seeded PRNG so
// the left and right panels are pixel-identical except for the
// differences listed in scene-data.js.
(function () {
  'use strict';
  var SD = window.SpotDifference;

  function circle(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function rect(ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  }
  function roundRect(ctx, x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function poly(ctx, points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function line(ctx, x1, y1, x2, y2, stroke, width) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.stroke();
  }
  function sky(ctx, stops, horizon) {
    var g = ctx.createLinearGradient(0, 0, 0, horizon);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    ctx.fillStyle = g; ctx.fillRect(0, 0, SD.PANEL_W, SD.PANEL_H);
  }
  function stars(ctx, seed, count, maxY) {
    var rand = SD.seededRandom(seed);
    for (var i = 0; i < count; i++) {
      var x = rand() * SD.PANEL_W, y = rand() * maxY, r = 0.6 + rand() * 1.5;
      circle(ctx, x, y, r, 'rgba(255,246,214,' + (0.35 + rand() * 0.6).toFixed(2) + ')');
    }
  }
  function glow(ctx, x, y, r, colour) {
    var g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function lantern(ctx, x, y, colour, scale) {
    var s = scale || 1;
    glow(ctx, x, y, 34 * s, 'rgba(255,190,90,0.35)');
    line(ctx, x, y - 26 * s, x, y - 13 * s, 'rgba(20,16,30,0.8)', 2);
    ellipse(ctx, x, y, 15 * s, 13 * s, colour);
    ellipse(ctx, x, y, 8 * s, 13 * s, 'rgba(255,255,255,0.18)');
    rect(ctx, x - 6 * s, y - 15 * s, 12 * s, 4 * s, '#3a2a1a');
    rect(ctx, x - 6 * s, y + 11 * s, 12 * s, 4 * s, '#3a2a1a');
    line(ctx, x, y + 15 * s, x, y + 24 * s, '#e8b64c', 2);
  }
  function signBoard(ctx, x, y, w, h, glyph, board, ink) {
    roundRect(ctx, x - w / 2, y - h / 2, w, h, 6, board);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
    ctx.strokeRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6);
    ctx.fillStyle = ink;
    ctx.font = 'bold ' + Math.round(h * 0.58) + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y + 2);
  }
  function crate(ctx, x, y, w, h) {
    rect(ctx, x, y, w, h, '#8a5a33');
    rect(ctx, x, y, w, 6, '#a06a3c');
    line(ctx, x, y + h / 2, x + w, y + h / 2, '#6e4525', 3);
    line(ctx, x + 4, y, x + 4, y + h, '#6e4525', 3);
    line(ctx, x + w - 4, y, x + w - 4, y + h, '#6e4525', 3);
  }
  function awning(ctx, x, y, w, colourA, colourB) {
    for (var i = 0; i < 8; i++) {
      var sx = x + (w / 8) * i;
      poly(ctx, [[sx, y + 26], [sx + w / 8, y + 26], [sx + w / 8 - 6, y], [sx + 6, y]],
        i % 2 ? colourA : colourB);
      circle(ctx, sx + w / 16, y + 26, w / 16, i % 2 ? colourA : colourB);
    }
  }

  // ---------------------------------------------------------- market
  function drawMarket(ctx, changed) {
    sky(ctx, [[0, '#16224a'], [0.55, '#3d3468'], [0.82, '#8a4f63'], [1, '#c97a52']], 300);
    stars(ctx, 1101, 110, 190);
    // Moon: crescent on the left, full on the right.
    glow(ctx, 478, 62, 58, 'rgba(255,240,190,0.30)');
    circle(ctx, 478, 62, 27, '#f7ead0');
    if (!changed('m-moon')) circle(ctx, 492, 54, 23, '#232c56');
    circle(ctx, 468, 54, 4, 'rgba(190,170,140,0.5)');
    circle(ctx, 486, 72, 3, 'rgba(190,170,140,0.5)');
    // Rooftops and lit windows.
    var roofs = [[0, 96, 140, 170], [128, 128, 120, 140], [240, 104, 130, 164], [362, 132, 198, 136]];
    roofs.forEach(function (b, bi) {
      rect(ctx, b[0], b[1], b[2], b[3], bi % 2 ? '#2b2748' : '#332c52');
      poly(ctx, [[b[0] - 6, b[1]], [b[0] + b[2] / 2, b[1] - 26], [b[0] + b[2] + 6, b[1]]], '#1d1a38');
      var rand = SD.seededRandom(500 + bi);
      for (var wy = b[1] + 18; wy < b[1] + b[3] - 16; wy += 30) {
        for (var wx = b[0] + 14; wx < b[0] + b[2] - 16; wx += 30) {
          if (Math.abs(wx + 7 - 66) < 16 && Math.abs(wy + 9 - 118) < 16) continue;
          rect(ctx, wx, wy, 14, 18, rand() > 0.45 ? '#ffd98a' : '#45406e');
        }
      }
    });
    // The one window that may go dark.
    rect(ctx, 59, 109, 14, 18, changed('m-window') ? '#45406e' : '#ffe9a8');
    if (!changed('m-window')) glow(ctx, 66, 118, 26, 'rgba(255,215,130,0.45)');
    // Rooftop flag.
    line(ctx, 238, 118, 238, 66, '#141126', 3);
    poly(ctx, [[238, 68], [266, 76], [238, 86]], changed('m-flag') ? '#2fb3a6' : '#e14b4b');
    // Strings of lanterns.
    [[-10, 150, 290, 104, 570, 150], [-10, 196, 280, 158, 570, 200]].forEach(function (s, si) {
      ctx.beginPath(); ctx.moveTo(s[0], s[1]);
      ctx.quadraticCurveTo(s[2], s[3] + 44, s[4], s[5]);
      ctx.strokeStyle = 'rgba(16,12,28,0.85)'; ctx.lineWidth = 2; ctx.stroke();
      var colours = ['#e14b4b', '#f2a03d', '#e86a92', '#f7d154'];
      for (var i = 1; i < 8; i++) {
        var t = i / 8, mt = 1 - t;
        var x = mt * mt * s[0] + 2 * mt * t * s[2] + t * t * s[4];
        var y = mt * mt * s[1] + 2 * mt * t * (s[3] + 44) + t * t * s[5];
        if (si === 0 && i === 4) continue; // the hero lantern sits here
        lantern(ctx, x, y + 22, colours[(i + si) % 4], 0.82);
      }
    });
    lantern(ctx, 300, 128, changed('m-lamp') ? '#2fb3a6' : '#e14b4b', 1.25);
    // Street backdrop behind the stalls, then ground and cobbles.
    rect(ctx, 0, 262, SD.PANEL_W, 76, '#463252');
    for (var arch = 0; arch < 7; arch++) {
      roundRect(ctx, 18 + arch * 78, 276, 52, 62, 24, 'rgba(255,190,110,0.14)');
    }
    rect(ctx, 0, 330, SD.PANEL_W, 90, '#3a2c44');
    var cob = SD.seededRandom(77);
    for (var c = 0; c < 70; c++) {
      ellipse(ctx, cob() * 560, 338 + cob() * 76, 9 + cob() * 12, 3.5, 'rgba(255,220,180,0.10)');
    }
    glow(ctx, 280, 350, 260, 'rgba(255,170,90,0.13)');
    // Left tea stall.
    rect(ctx, 56, 252, 164, 86, '#5d3d2a');
    rect(ctx, 56, 252, 164, 12, '#7a5138');
    awning(ctx, 44, 214, 188, '#e14b4b', '#f3e3c2');
    signBoard(ctx, 118, 196, 52, 58, changed('m-sign') ? '酒' : '茶', '#f3e3c2', '#7a2e2e');
    for (var j = 0; j < 5; j++) {
      roundRect(ctx, 70 + j * 30, 282, 18, 24, 4, ['#2fb3a6', '#f2a03d', '#e86a92', '#7fb069', '#5b8e7d'][j]);
      rect(ctx, 74 + j * 30, 276, 10, 7, '#3a2a1a');
    }
    // Right stall.
    rect(ctx, 316, 252, 188, 86, '#4c3550');
    rect(ctx, 316, 252, 188, 12, '#65486a');
    awning(ctx, 304, 196, 212, changed('m-awning') ? '#2e9e6b' : '#7a4fa3', '#f3e3c2');
    for (var b2 = 0; b2 < 6; b2++) {
      circle(ctx, 340 + b2 * 30, 292, 11, ['#f7d154', '#e86a92', '#f2a03d'][b2 % 3]);
      circle(ctx, 340 + b2 * 30, 316, 11, ['#e14b4b', '#7fb069', '#5b8e7d'][b2 % 3]);
    }
    // Apple crate: five apples, or nine.
    crate(ctx, 160, 340, 76, 44);
    var apples = [[178, 338], [198, 334], [218, 338], [188, 326], [208, 326]];
    if (changed('m-apples')) apples = apples.concat([[168, 322], [228, 322], [198, 314], [183, 306]]);
    apples.forEach(function (a) {
      circle(ctx, a[0], a[1], 9, '#d63c3c');
      circle(ctx, a[0] - 3, a[1] - 3, 3, 'rgba(255,255,255,0.55)');
      line(ctx, a[0], a[1] - 8, a[0] + 3, a[1] - 13, '#4a6b2f', 2);
    });
    crate(ctx, 40, 352, 62, 38); crate(ctx, 492, 356, 58, 36);
    // Shoppers (simple silhouettes keep the scene lively).
    [[268, 352, '#2fb3a6'], [292, 360, '#e86a92']].forEach(function (p) {
      circle(ctx, p[0], p[1] - 34, 9, '#e8b98d');
      roundRect(ctx, p[0] - 10, p[1] - 26, 20, 34, 8, p[2]);
      line(ctx, p[0] - 5, p[1] + 8, p[0] - 7, p[1] + 30, '#2b2748', 5);
      line(ctx, p[0] + 5, p[1] + 8, p[0] + 8, p[1] + 30, '#2b2748', 5);
    });
    // The cat, present or vanished.
    ellipse(ctx, 432, 378, 34, 7, 'rgba(0,0,0,0.30)');
    if (!changed('m-cat')) {
      ellipse(ctx, 432, 356, 20, 17, '#22202e');
      circle(ctx, 432, 334, 14, '#22202e');
      poly(ctx, [[421, 326], [424, 312], [431, 322]], '#22202e');
      poly(ctx, [[433, 322], [441, 312], [444, 326]], '#22202e');
      circle(ctx, 427, 334, 2.4, '#ffd98a'); circle(ctx, 437, 334, 2.4, '#ffd98a');
      ctx.beginPath(); ctx.arc(456, 360, 15, -0.4, 2.2);
      ctx.strokeStyle = '#22202e'; ctx.lineWidth = 6; ctx.stroke();
    } else {
      roundRect(ctx, 412, 356, 42, 18, 5, '#8a5a33');
      ellipse(ctx, 433, 356, 21, 6, '#a06a3c');
    }
  }

  // --------------------------------------------------------- harbour
  function boat(ctx, x, y, hull, sailColour, withFlag) {
    poly(ctx, [[x - 74, y], [x + 78, y], [x + 54, y + 30], [x - 50, y + 30]], hull);
    rect(ctx, x - 74, y - 6, 152, 8, '#4a3220');
    line(ctx, x, y, x, y - 132, '#3a2a1a', 4);
    poly(ctx, [[x + 5, y - 128], [x + 5, y - 14], [x + 64, y - 14]], sailColour);
    poly(ctx, [[x - 5, y - 118], [x - 5, y - 14], [x - 52, y - 14]], 'rgba(243,227,194,0.92)');
    line(ctx, x, y - 132, x + 70, y, 'rgba(40,30,20,0.6)', 1.5);
    line(ctx, x, y - 132, x - 66, y, 'rgba(40,30,20,0.6)', 1.5);
    if (withFlag) poly(ctx, [[x, y - 132], [x + 26, y - 125], [x, y - 116]], '#e14b4b');
    circle(ctx, x - 30, y + 14, 6, '#f3e3c2'); circle(ctx, x + 6, y + 14, 6, '#f3e3c2');
    circle(ctx, x + 40, y + 14, 6, '#f3e3c2');
  }
  function gull(ctx, x, y, s) {
    ctx.beginPath();
    ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = 'rgba(30,32,54,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  function drawHarbour(ctx, changed) {
    sky(ctx, [[0, '#3a3f7a'], [0.45, '#9a5a7d'], [0.75, '#e8845c'], [1, '#f7b267']], 262);
    var sunY = changed('h-sun') ? 108 : 82;
    glow(ctx, 96, sunY, 84, 'rgba(255,180,90,0.45)');
    circle(ctx, 96, sunY, 30, '#ffd98a');
    [[190, 66, 52], [330, 46, 64], [452, 84, 44]].forEach(function (cl) {
      ellipse(ctx, cl[0], cl[1], cl[2], 13, 'rgba(255,205,170,0.55)');
      ellipse(ctx, cl[0] + 26, cl[1] + 8, cl[2] * 0.7, 10, 'rgba(255,205,170,0.45)');
    });
    // Gulls: two, or five.
    gull(ctx, 300, 78, 1); gull(ctx, 344, 62, 0.8);
    if (changed('h-gulls')) { gull(ctx, 322, 96, 0.9); gull(ctx, 282, 52, 0.7); gull(ctx, 366, 88, 0.75); }
    // Distant headland, sea and wavelets.
    poly(ctx, [[0, 262], [120, 216], [250, 262]], '#4a4470');
    poly(ctx, [[330, 262], [450, 226], [560, 262]], '#554e7d');
    var sea = ctx.createLinearGradient(0, 262, 0, 420);
    sea.addColorStop(0, '#2e6f8e'); sea.addColorStop(1, '#173d5c');
    ctx.fillStyle = sea; ctx.fillRect(0, 262, 560, 158);
    var waves = SD.seededRandom(4242);
    for (var w = 0; w < 60; w++) {
      var wx = waves() * 540, wy = 272 + waves() * 140;
      ctx.beginPath(); ctx.arc(wx, wy, 7 + waves() * 9, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = 'rgba(190,230,240,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    }
    for (var r = 0; r < 9; r++) {
      rect(ctx, 78 + (r % 3) * 12, 272 + r * 15, 30 - r * 2, 4, 'rgba(255,190,110,0.5)');
    }
    // Lighthouse with recolourable bands.
    var band = changed('h-light') ? '#2fb3a6' : '#d63c3c';
    poly(ctx, [[468, 300], [478, 128], [510, 128], [520, 300]], '#f3ead8');
    [150, 196, 242].forEach(function (by) {
      var inset = (by - 128) * 0.06;
      poly(ctx, [[476 - inset, by], [512 + inset, by], [514 + inset, by + 24], [474 - inset, by + 24]], band);
    });
    rect(ctx, 476, 104, 36, 26, '#2b2748');
    circle(ctx, 494, 117, 9, '#ffe9a8');
    glow(ctx, 494, 117, 46, 'rgba(255,225,150,0.5)');
    poly(ctx, [[470, 104], [494, 84], [518, 104]], '#2b2748');
    poly(ctx, [[446, 300], [542, 300], [560, 330], [430, 330]], '#3d3a5c');
    // Boats. The near boat's sail and the far boat's flag can change.
    boat(ctx, 168, 306, '#7a3b2e', changed('h-sail') ? '#e86a5c' : '#f3e3c2', true);
    ctx.save(); ctx.translate(238, 290); ctx.scale(0.62, 0.62); ctx.translate(-238, -290);
    boat(ctx, 238, 290, '#2e5d6b', '#e9dcc0', !changed('h-flag'));
    ctx.restore();
    // Buoy, present or gone.
    if (!changed('h-buoy')) {
      ellipse(ctx, 392, 356, 24, 6, 'rgba(0,0,0,0.25)');
      poly(ctx, [[378, 352], [406, 352], [398, 322], [386, 322]], '#d63c3c');
      rect(ctx, 382, 334, 20, 8, '#f3ead8');
      circle(ctx, 392, 316, 6, '#ffd98a');
      glow(ctx, 392, 316, 24, 'rgba(255,215,130,0.45)');
    }
    // Dock, sign and barrels.
    rect(ctx, 0, 362, 330, 58, '#5d4030');
    for (var p = 0; p < 9; p++) line(ctx, p * 40, 362, p * 40, 420, '#4a3220', 3);
    line(ctx, 84, 362, 84, 316, '#3a2a1a', 6);
    signBoard(ctx, 84, 300, 54, 46, changed('h-sign') ? '渔' : '港', '#f3e3c2', '#274156');
    [[238, 348], [282, 348]].forEach(function (bb) {
      roundRect(ctx, bb[0] - 17, bb[1] - 24, 34, 48, 9, '#8a5a33');
      rect(ctx, bb[0] - 17, bb[1] - 12, 34, 5, '#5d3d2a');
      rect(ctx, bb[0] - 17, bb[1] + 8, 34, 5, '#5d3d2a');
    });
    if (changed('h-barrel')) {
      roundRect(ctx, 245, 300, 34, 48, 9, '#a06a3c');
      rect(ctx, 245, 312, 34, 5, '#5d3d2a'); rect(ctx, 245, 332, 34, 5, '#5d3d2a');
    }
    crate(ctx, 128, 368, 58, 38); crate(ctx, 140, 336, 44, 34);
    lantern(ctx, 330, 330, '#f2a03d', 0.9);
    line(ctx, 330, 362, 330, 312, '#3a2a1a', 5);
  }

  // ---------------------------------------------------------- garden
  function drawGarden(ctx, changed) {
    sky(ctx, [[0, '#10233d'], [0.6, '#1d3a52'], [1, '#2e5d5a']], 300);
    stars(ctx, 909, 90, 170);
    var moonX = changed('g-moon') ? 94 : 66;
    glow(ctx, moonX, 56, 52, 'rgba(230,245,255,0.30)');
    circle(ctx, moonX, 56, 23, '#eef3e4');
    circle(ctx, moonX + 13, 48, 19, '#16293f');
    // Bamboo grove on the right.
    for (var i = 0; i < 7; i++) {
      var bx = 500 + i * 9;
      line(ctx, bx, 420, bx - 8, 90 + (i % 3) * 26, i % 2 ? '#2e7d5b' : '#35936a', 6);
      for (var lf = 0; lf < 4; lf++) {
        ellipse(ctx, bx - 14 + lf * 8, 120 + lf * 34 + i * 5, 13, 4, 'rgba(70,160,110,0.8)');
      }
    }
    // Pagoda.
    rect(ctx, 302, 196, 56, 86, '#e8dcc4');
    rect(ctx, 312, 132, 36, 52, '#f0e4cc');
    rect(ctx, 322, 238, 16, 44, '#5d3d2a');
    rect(ctx, 320, 150, 20, 24, '#ffd98a');
    poly(ctx, [[288, 202], [330, 176], [372, 202]], '#33415e');
    poly(ctx, [[296, 140], [330, 112], [364, 140]],
      changed('g-pagoda') ? '#b03a48' : '#33415e');
    line(ctx, 330, 112, 330, 92, '#c9a24c', 3);
    circle(ctx, 330, 88, 5, '#c9a24c');
    lantern(ctx, 292, 226, '#e14b4b', 0.8);
    lantern(ctx, 368, 226, '#f2a03d', 0.8);
    // Cherry tree with recolourable blossom.
    ctx.beginPath(); ctx.moveTo(96, 330);
    ctx.quadraticCurveTo(104, 240, 92, 180);
    ctx.quadraticCurveTo(88, 140, 118, 116);
    ctx.strokeStyle = '#3d2b33'; ctx.lineWidth = 17; ctx.stroke();
    [[118, 116, 60, 84], [108, 150, 168, 104], [100, 190, 44, 150]].forEach(function (br) {
      line(ctx, br[0], br[1], br[2], br[3], '#3d2b33', 8);
    });
    var blossom = changed('g-blossom') ? '#c9b8f0' : '#f4a7c3';
    var blossom2 = changed('g-blossom') ? '#e6defa' : '#fbd0dd';
    var clusters = [[120, 96, 46], [66, 128, 34], [172, 118, 36], [104, 146, 32], [150, 76, 30]];
    clusters.forEach(function (cl, ci) {
      var rand = SD.seededRandom(300 + ci);
      for (var f = 0; f < 26; f++) {
        var ang = rand() * Math.PI * 2, dist = rand() * cl[2];
        circle(ctx, cl[0] + Math.cos(ang) * dist, cl[1] + Math.sin(ang) * dist * 0.62,
          6 + rand() * 7, rand() > 0.5 ? blossom : blossom2);
      }
    });
    var petals = SD.seededRandom(55);
    for (var pt = 0; pt < 26; pt++) {
      ellipse(ctx, 40 + petals() * 230, 170 + petals() * 190, 4, 2.4, 'rgba(244,167,195,0.75)');
    }
    // Ground, pond and stepping stones.
    rect(ctx, 0, 300, 560, 120, '#1e4638');
    var grass = SD.seededRandom(31);
    for (var gr = 0; gr < 80; gr++) {
      var gx = grass() * 560, gy = 306 + grass() * 108;
      line(ctx, gx, gy, gx - 3, gy - 9, 'rgba(90,180,130,0.55)', 2);
      line(ctx, gx, gy, gx + 3, gy - 11, 'rgba(90,180,130,0.55)', 2);
    }
    ellipse(ctx, 300, 366, 196, 46, '#1c4a63');
    ellipse(ctx, 300, 360, 182, 40, '#25607f');
    var rip = SD.seededRandom(64);
    for (var rp = 0; rp < 22; rp++) {
      ctx.beginPath();
      ctx.arc(150 + rip() * 300, 336 + rip() * 52, 6 + rip() * 12, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = 'rgba(190,230,240,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ellipse(ctx, 236, 348, 26, 4, 'rgba(238,243,228,0.35)');
    // Koi: three, or four.
    function koi(x, y, colour, flip) {
      ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
      ellipse(ctx, 0, 0, 17, 7, colour);
      poly(ctx, [[-16, 0], [-27, -8], [-27, 8]], colour);
      circle(ctx, 9, -2, 2, '#14202e');
      circle(ctx, -2, 1, 4, 'rgba(255,255,255,0.65)');
      ctx.restore();
    }
    koi(228, 372, '#f2f0e6', 1); koi(356, 382, '#e8845c', -1); koi(404, 352, '#f7d154', -1);
    if (changed('g-koi')) koi(300, 344, '#e14b4b', 1);
    // Lily pads and the frog.
    [[452, 342], [188, 386], [428, 388]].forEach(function (pad) {
      ellipse(ctx, pad[0], pad[1], 24, 9, '#2e8b62');
      poly(ctx, [[pad[0], pad[1]], [pad[0] + 22, pad[1] - 6], [pad[0] + 22, pad[1] + 5]], '#25607f');
    });
    circle(ctx, 188, 380, 6, '#f4a7c3'); circle(ctx, 428, 382, 5, '#fbd0dd');
    if (!changed('g-frog')) {
      ellipse(ctx, 452, 330, 15, 11, '#4caf6d');
      circle(ctx, 445, 319, 6, '#4caf6d'); circle(ctx, 459, 319, 6, '#4caf6d');
      circle(ctx, 445, 318, 2.6, '#14202e'); circle(ctx, 459, 318, 2.6, '#14202e');
      ctx.beginPath(); ctx.arc(452, 330, 7, 0.25, Math.PI - 0.25);
      ctx.strokeStyle = '#1e4638'; ctx.lineWidth = 2; ctx.stroke();
    }
    // Stepping stones: the middle one may be missing.
    ellipse(ctx, 104, 368, 26, 10, '#8b93a3');
    if (!changed('g-stone')) ellipse(ctx, 150, 356, 26, 10, '#9aa2b1');
    ellipse(ctx, 196, 344, 24, 9, '#8b93a3');
    // Stone lantern with a warm or cool glow.
    var lampGlow = changed('g-lantern') ? 'rgba(120,190,255,0.55)' : 'rgba(255,205,110,0.55)';
    glow(ctx, 214, 238, 44, lampGlow);
    rect(ctx, 208, 252, 12, 44, '#7d8595');
    roundRect(ctx, 196, 222, 36, 32, 5, '#98a0ae');
    roundRect(ctx, 204, 229, 20, 18, 3, changed('g-lantern') ? '#a8d8ff' : '#ffe1a0');
    poly(ctx, [[190, 224], [214, 204], [238, 224]], '#6b7280');
    circle(ctx, 214, 200, 5, '#6b7280');
    // Plaque and butterfly.
    line(ctx, 486, 300, 486, 224, '#3d2b33', 7);
    signBoard(ctx, 486, 196, 50, 54, changed('g-sign') ? '月' : '花', '#33415e', '#f3e3c2');
    if (changed('g-butterfly')) {
      ellipse(ctx, 360, 112, 13, 8, '#b388eb');
      ellipse(ctx, 384, 112, 13, 8, '#b388eb');
      ellipse(ctx, 362, 128, 10, 6, '#8e6cc8');
      ellipse(ctx, 382, 128, 10, 6, '#8e6cc8');
      ellipse(ctx, 372, 120, 4, 13, '#2b2748');
      line(ctx, 372, 108, 362, 96, '#2b2748', 2);
      line(ctx, 372, 108, 382, 96, '#2b2748', 2);
    }
    // Fireflies.
    var flies = SD.seededRandom(2024);
    for (var fl = 0; fl < 22; fl++) {
      var fx = flies() * 540 + 10, fy = 210 + flies() * 150;
      glow(ctx, fx, fy, 9, 'rgba(255,240,160,0.5)');
      circle(ctx, fx, fy, 1.8, '#fff3b0');
    }
  }

  var PAINTERS = { market: drawMarket, harbour: drawHarbour, garden: drawGarden };

  // side is 'left' (original) or 'right' (altered). activeIds is a Set
  // of difference ids currently in play (daily mode uses a subset).
  function drawScene(ctx, level, side, activeIds) {
    ctx.clearRect(0, 0, SD.PANEL_W, SD.PANEL_H);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, SD.PANEL_W, SD.PANEL_H); ctx.clip();
    PAINTERS[level.id](ctx, function (id) {
      return side === 'right' && activeIds.has(id);
    });
    ctx.restore();
  }

  // Found / hint / revealed rings, drawn identically on both panels.
  function drawMarkers(ctx, level, foundIds, hintId, pulse, revealedIds) {
    level.differences.forEach(function (d) {
      if (foundIds.has(d.id)) {
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#39e07a'; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
        circle(ctx, d.x + d.r * 0.72, d.y - d.r * 0.72, 11, '#39e07a');
        ctx.beginPath();
        ctx.moveTo(d.x + d.r * 0.72 - 5, d.y - d.r * 0.72);
        ctx.lineTo(d.x + d.r * 0.72 - 1, d.y - d.r * 0.72 + 4);
        ctx.lineTo(d.x + d.r * 0.72 + 6, d.y - d.r * 0.72 - 4);
        ctx.strokeStyle = '#0c2b18'; ctx.lineWidth = 3; ctx.stroke();
      } else if (revealedIds && revealedIds.has(d.id)) {
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
      }
    });
    if (hintId) {
      var target = null;
      level.differences.forEach(function (d) { if (d.id === hintId) target = d; });
      if (target) {
        var rr = target.r + 14 + Math.sin(pulse * 6) * 6;
        ctx.beginPath(); ctx.arc(target.x, target.y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
        ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }

  SD.drawScene = drawScene;
  SD.drawMarkers = drawMarkers;
})();
