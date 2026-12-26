// The little people. Big heads, small bodies, and legs that really walk.
// person() draws one frame. LOOKS says what everyone wears, and wear() turns your choices in the wardrobe into a look.

const PW = 36, PH = 46;            // size of one frame. The feet stand on row 42.
const STEPS = 8;                   // frames in one full stride

// dir: 'd' facing you, 'u' facing away, 'r' facing right (flip it for left)
// f: 0 standing, 1 to 8 walking, 9 blinking
function person(dir, f, p) {
  const g = sheet(PW, PH), side = dir === 'r', back = dir === 'u', walking = f > 0 && f <= STEPS, t = (f - 1) / STEPS * Math.PI * 2, blink = f > STEPS;
  const kid = p.small ? 4 : 0, sin = walking ? Math.sin(t) : 0, cos = walking ? Math.cos(t) : 0;
  const bob = walking ? Math.round(side ? Math.abs(cos) * 1.2 : 1 - Math.abs(sin)) : 0, X = 6, Y = 8 + kid + bob;
  const b = (x, y, w, h, c) => box(g, X + x, Y + y, w, h, c), r = (x, y, w, h, k, c) => pill(g, X + x, Y + y, w, h, k, c);
  const at = (x, y, w, h, c) => box(g, X + Math.round(x), Math.round(y), w, h, c);         // measured from the ground, so feet don't bob
  const floor = 42, hip = 31 + bob + (kid ? 2 : 0), S = p.skin, top = p.top, sleeve = p.jacket || top, sole = dk(p.shoe, .4), robe = p.long, lower = robe || p.legs;

  /* legs */
  const bare = p.shorts || p.skirt, shin = y => bare && y > hip + 3 ? S : lower;
  const shoe = (x, y, tip, col) => { if (tip) { at(x - 1, y - 4, 4, 3, col); at(x, y - 1, 3, 1, col); at(x - 1, y - 1, 1, 1, sole); } else { at(x - 1, y - 2, 6, 2, col); at(x - 1, y - 3, 4, 1, col); at(x - 1, y, 6, 1, sole); at(x + 2, y - 2, 2, 1, lt(col, .4)); } };
  if (side) {
    const leg = (c, s, dim) => {
      const reach = robe ? 3.6 : 5.4, from = dim ? 8.8 : 10, foot = walking ? 9.6 + c * reach : dim ? 8 : 11, lift = walking ? Math.max(0, -s) * (robe ? 2 : 3.4) : 0, y1 = Math.round(floor - lift), n = y1 - 3 - hip;
      if (!robe) for (let i = 0; i <= n; i++) { const u = i / Math.max(1, n), x = from + (foot - from) * u + Math.sin(u * 3.14) * (walking ? 1 + lift * .6 : 0), c0 = shin(hip + i); at(x, hip + i, p.wide ? 5 : 4, 1, dim ? dk(c0, .3) : c0); at(x, hip + i, 1, 1, dim ? dk(c0, .4) : lt(c0, .2)); }
      shoe(foot, y1, walking && s < -.3 && c < .3, dim ? dk(p.shoe, .25) : p.shoe);
    };
    leg(walking ? -cos : 0, -sin, 1); leg(walking ? cos : 0, sin, 0);
  } else {
    const leg = (x, s) => {
      const lift = Math.round(Math.max(0, s) * 3), y1 = floor - lift + (s < -.5 ? 0 : 0);
      if (!robe) for (let y = hip; y < y1 - 1; y++) { const c0 = shin(y); at(x, y, p.wide ? 5 : 4, 1, lift ? dk(c0, .16) : c0); at(x, y, 1, 1, lift ? c0 : lt(c0, .2)); }
      at(x, y1 - 2, 4, 2, lift ? dk(p.shoe, .15) : p.shoe); at(x, y1, 4, 1, sole); if (!back && !lift) at(x + 1, y1 - 2, 2, 1, lt(p.shoe, .4));
    };
    leg(p.wide ? 6 : 7, sin); leg(13, -sin); if (!robe && !p.skirt) at(p.wide ? 11 : 11, hip, 2, 3, dk(lower, .35));
  }
  /* skirts and sarongs swing a little as you walk */
  if (robe || p.skirt) {
    const c = p.skirtCol || lower, y0 = hip - 3, y1 = robe ? floor - 3 : hip + 4;
    for (let y = y0; y <= y1; y++) { const u = (y - y0) / (y1 - y0), w = Math.round((side ? 9 : 12) + u * (robe ? 2 : 4)), sway = Math.round((side ? cos : sin) * u * 1.4), x = 12 - w / 2 + sway; at(x, y, w, 1, y === y1 && p.trim ? p.trim : c); at(x + w * .3, y, 1, 1, dk(c, .16)); at(x + w * .7, y, 1, 1, dk(c, .16)); at(x + 1, y, 1, 1, lt(c, .18)); }
  }

  /* backpack and bags behind */
  if (p.bag && side) { r(1, 15, 7, 9, 2, p.bag); b(2, 19, 4, 3, dk(p.bag, .2)); b(2, 16, 3, 1, lt(p.bag, .4)); }
  if (p.tote && side) { b(7, 15, 1, 6, dk(p.tote, .3)); }

  /* body */
  const bh = (p.tunic || p.kurta ? 13 : 10) - (kid ? 1 : 0), bx = side ? 8 : 6, bw = side ? 8 : 12;
  r(bx, 14, bw, bh, 1, top); b(bx + 1, 13 + bh, bw - 2, 1, dk(top, .28)); b(bx + 2, 20, 1, bh - 7, dk(top, .14)); b(bx + bw - 3, 18, 1, bh - 5, dk(top, .14));
  if (p.stripe) for (const y of [17, 20]) b(bx, y, bw, 1, p.stripe);
  if (p.vest && !side) { b(6, 14, 3, 3, S); b(15, 14, 3, 3, S); }
  if (p.jacket) {
    const c = p.jacket, jh = bh + 1; if (back) { r(6, 14, 12, jh, 1, c); b(6, 13 + jh, 12, 1, dk(c, .3)); b(8, 17, 8, 1, dk(c, .16)); }
    else if (side) { r(8, 14, 6, jh, 1, c); b(13, 15, 1, jh - 1, dk(c, .3)); b(8, 13 + jh, 6, 1, dk(c, .3)); }
    else { r(5, 14, 5, jh, 1, c); r(14, 14, 5, jh, 1, c); b(9, 15, 1, jh - 1, dk(c, .3)); b(14, 15, 1, jh - 1, dk(c, .3)); b(8, 14, 2, 3, lt(c, .24)); b(14, 14, 2, 3, lt(c, .24)); b(6, 19, 2, 1, dk(c, .24)); b(16, 19, 2, 1, dk(c, .24)); b(5, 13 + jh, 5, 1, dk(c, .3)); b(14, 13 + jh, 5, 1, dk(c, .3)); }
  }
  if (p.bib) { const c = p.bib; if (side) { b(9, 18, 7, 6, c); b(12, 14, 2, 4, c); } else { b(7, back ? 20 : 18, 10, back ? 4 : 6, c); b(7, 14, 2, 5, c); b(15, 14, 2, 5, c); if (!back) { b(9, 19, 6, 3, dk(c, .16)); b(7, 18, 1, 1, '#f2c14a'); b(16, 18, 1, 1, '#f2c14a'); } } }
  if (p.apron && !back) { b(side ? 12 : 8, 17, side ? 4 : 8, 9, p.apron); b(side ? 12 : 8, 17, side ? 4 : 8, 1, lt(p.apron, .35)); if (!side) b(9, 21, 6, 1, dk(p.apron, .2)); }
  if (p.logo && !back && !side) { b(11, 17, 2, 4, p.logo); b(10, 18, 4, 2, p.logo); }
  if (p.heart && !back && !side) { b(9, 18, 2, 2, p.heart); b(12, 18, 2, 2, p.heart); b(9, 19, 5, 1, p.heart); b(10, 20, 3, 1, p.heart); b(11, 21, 1, 1, p.heart); }
  if (p.saree) for (let i = 0; i < 11; i++) { b(back ? 5 + i : side ? 14 - (i * .6 | 0) : 15 - i, 14 + i, 4, 3, p.saree); if (i % 2) b(back ? 6 + i : side ? 14 - (i * .6 | 0) : 15 - i, 14 + i, 1, 1, lt(p.saree, .6)); }

  /* arms swing against the legs */
  const arm = (sx, hx, hy, c, dim) => {
    const n = kid ? 6 : 7, sl = p.vest ? 0 : p.tee ? 3 : n; if (dim) c = dk(c, .22);
    for (const [grow, col] of [[1, 1], [0, 0]]) for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(sx + (hx - sx) * u), y = Math.round(15 + (hy - 15) * u); if (grow) b(x - 1, y, 5, 1, dk(top, .36)); else { const k = i < sl ? c : dim ? dk(S, .2) : S; b(x, y, 3, 1, k); b(x, y, 1, 1, lt(k, .16)); } }
    b(Math.round(hx), Math.round(hy), 3, 2, dim ? dk(S, .16) : S);
  };
  const armsUp = !side && !back && ['peace', 'wave', 'heart', 'jump'].includes(p.pose);
  if (p.still) ; else if (armsUp) { if (p.pose === 'peace' || p.pose === 'wave') r(3, 15, 3, (kid ? 5 : 6) + 1, 1, p.vest ? S : sleeve); } else if (side) arm(10, 10 + (walking ? -cos * 5 : 0), (kid ? 21 : 22) - Math.abs(cos) * 1.6, sleeve);
  else for (const [x, s] of [[3, -sin], [18, sin]]) {
    
    const up = Math.round(Math.max(0, s) * 2), n = kid ? 5 : 6, c = p.vest ? S : sleeve, sl = p.tee ? 3 : n; r(x, 15, 3, n + 1 - up, 1, c); if (p.tee) b(x, 15 + sl, 3, n - sl + 1 - up, S); b(x < 9 ? 5 : 18, 16, 1, n - 1 - up, dk(c, .34)); b(x, 14 + sl, 3, p.vest ? 0 : 1, dk(c, .2)); b(x, 15 + n - up, 3, 2, up ? lt(S, .08) : S);
  }

  /* bags in front */
  if (p.bag && !side) { if (back) { r(6, 15, 12, 9, 2, p.bag); b(8, 19, 8, 4, dk(p.bag, .18)); b(8, 19, 8, 1, lt(p.bag, .35)); } else { b(7, 14, 2, 7, p.bag); b(15, 14, 2, 7, p.bag); } }
  if (p.cross) { const c = p.cross; if (side) { for (let i = 0; i < 6; i++) b(13 - i, 14 + i, 2, 1, dk(c, .16)); r(4, 19, 7, 6, 1, c); b(5, 21, 5, 1, dk(c, .3)); b(7, 21, 1, 2, '#f2c14a'); } else { for (let i = 0; i < 8; i++) b(back ? 15 - i : 7 + i, 14 + i, 2, 1, dk(c, .16)); r(back ? 4 : 13, 20, 7, 6, 1, c); b(back ? 5 : 14, 20, 4, 1, lt(c, .4)); b(back ? 5 : 14, 22, 5, 1, dk(c, .3)); b(back ? 7 : 16, 22, 1, 2, '#f2c14a'); } }
  if (p.tote) { const c = p.tote; if (side) { r(7, 20, 8, 7, 1, c); b(9, 17, 1, 3, dk(c, .3)); b(13, 17, 1, 3, dk(c, .3)); b(9, 23, 4, 2, dk(c, .18)); } else { const x = back ? 1 : 17; b(x + 1, 16, 1, 5, dk(c, .3)); b(x + 4, 16, 1, 5, dk(c, .3)); r(x, 20, 6, 7, 1, c); b(x + 1, 22, 4, 2, dk(c, .18)); } }
  /* a plushie on a short string, hanging from the bag or the waist */
  if (p.charm) { const [c, d] = charmCols(p.charm), x = side ? (p.cross || p.tote ? 3 : 6) : back ? (p.cross ? 5 : p.tote ? 1 : 15) : p.cross ? 15 : p.tote ? 18 : 4, y = p.cross ? 25 : p.tote ? 26 : 22; b(x + 1, y - 1, 1, 2, '#6a4a3a'); b(x - 1, y + 1, 6, 6, dk(c, .55)); b(x, y + 1, 4, 5, c); b(x, y + 1, 1, 1, lt(c, .6)); b(x + 1, y + 4, 2, 2, d); }
  if (p.towel) { b(side ? 9 : 14, 14, 4, 9, '#fffaf0'); b(side ? 9 : 14, 20, 4, 1, '#d8433f'); }

  /* head */
  const H = p.hair, hl = H && lt(H, .24), hd = H && dk(H, .24);
  const opening = (grow, c) => { for (const [y, x, w] of side ? [[3, 13, 6], [4, 12, 8], [5, 12, 8], [6, 12, 8], [7, 12, 8], [8, 12, 8], [9, 12, 8], [10, 12, 8], [11, 12, 8], [12, 12, 7], [13, 13, 5]] : [[3, 8, 8], [4, 6, 12], [5, 5, 14], [6, 5, 14], [7, 5, 14], [8, 5, 14], [9, 5, 14], [10, 5, 14], [11, 5, 14], [12, 6, 12], [13, 8, 8]]) for (let k = -grow; k <= grow; k++) b(x - grow, y + k, w + (side ? grow : grow * 2), 1, c); };
  if (p.scarf) {
    const s = p.scarf, d = p.fold, e = lt(s, .2), kind = p.wrap || 'shawl';
    if (back) {
      r(2, -1, 20, 17, 6, s); b(6, 0, 6, 1, e); b(4, 2, 3, 1, e); b(4, 5, 1, 5, e); b(18, 8, 2, 5, dk(s, .12)); b(8, 6, 1, 8, dk(s, .1)); b(15, 5, 1, 9, dk(s, .12));
      if (kind === 'bawal') { for (let i = 0; i < 8; i++) b(5 + i * .8 | 0, 14 + i, 14 - (i * .8 | 0) * 2, 1, i === 7 ? d : s); b(11, 14, 2, 6, dk(s, .12)); } else if (kind === 'sport') { r(5, 13, 14, 4, 1, s); b(6, 16, 12, 1, d); } else { r(4, 13, 16, 7, 2, s); b(5, 18, 14, 1, d); b(8, 14, 1, 5, dk(s, .12)); b(14, 14, 1, 5, dk(s, .12)); }
    } else {
      r(side ? 3 : 2, -1, side ? 17 : 20, 17, 6, s); b(7, 0, 6, 1, e); b(5, 1, 3, 1, e);
      if (kind === 'bawal') { if (side) { r(6, 13, 11, 4, 1, s); for (let i = 0; i < 6; i++) b(8 + (i >> 1), 17 + i, 9 - i, 1, i > 4 ? d : s); b(9, 15, 7, 1, dk(s, .14)); b(12, 17, 1, 3, dk(s, .14)); } else { r(4, 13, 16, 4, 1, s); for (let i = 0; i < 6; i++) b(6 + i, 17 + i, 12 - i * 2, 1, i > 4 ? d : s); b(11, 16, 1, 5, d); b(8, 16, 1, 2, dk(s, .14)); b(15, 16, 1, 2, dk(s, .14)); } }
      else if (kind === 'sport') { r(side ? 7 : 5, 13, side ? 9 : 14, 4, 1, s); b(side ? 8 : 6, 16, side ? 7 : 12, 1, d); }
      else { r(side ? 6 : 4, 13, side ? 11 : 16, side ? 5 : 6, 2, s); b(side ? 8 : 6, 15, side ? 8 : 12, 1, d); if (!side) b(6, 17, 8, 1, d); if (side) { r(13, 16, 4, 6, 1, s); b(13, 17, 1, 4, d); b(15, 17, 1, 3, e); b(7, 17, 6, 1, d); } else { r(14, 15, 4, 8, 1, s); b(14, 16, 1, 6, d); b(16, 16, 1, 5, e); } }
      opening(1, d); opening(0, S); b(side ? 13 : 7, 4, side ? 6 : 10, 1, dk(S, .18));
      if (side) { b(20, 9, 1, 2, S); b(12, 5, 1, 8, dk(S, .12)); b(6, 5, 1, 8, dk(s, .12)); b(8, 3, 1, 11, dk(s, .1)); b(4, 5, 1, 5, e); }
    }
  } else {
    const style = p.style || { curly: 'curls', bob: 'bob', shaved: 'shaved', recede: 'recede', comb: 'recede', spiky: 'spiky', messy: 'spiky', quiff: 'quiff' }[(p.face || {}).style] || (p.bald ? 'bald' : p.bun ? 'bun' : p.tails ? 'tails' : 'short'), full = { bob: 1, long: 1, curly: 1, pony: 1, bun: 1, tails: 1 }[style];
    // what falls behind the face
    if (style === 'long') { if (side) r(2, 0, 13, 22, 5, dk(H, .12)); else r(2, 0, 20, back ? 22 : 14, 5, dk(H, .12)); if (back) for (const x of [6, 11, 16]) b(x, 9, 1, 11, hd); }
    if (style === 'bob') r(side ? 2 : 1, 1, side ? 15 : 22, 15, 5, dk(H, .1));
    if (style === 'curly') for (const [x, y] of side ? [[5, 4], [4, 9], [6, 13], [10, 1], [15, 1]] : [[4, 4], [2, 9], [4, 13], [20, 4], [21, 9], [20, 13], [9, 1], [15, 1]]) oval(g, X + x, Y + y, 4, 4, H);
    if (style === 'tails') for (const x of side ? [2] : [0, 19]) { r(x, 6, 5, 11, 2, H); b(x + 1, 6, 3, 2, p.tails); b(x + 1, 9, 1, 5, hl); }
    if (style === 'pony') { if (side) { r(-2, 4, 7, 12, 3, H); b(0, 6, 1, 7, hl); b(3, 5, 2, 3, p.tie || '#f2c14a'); } else if (!back) { r(19, 3, 5, 12, 2, H); b(21, 5, 1, 7, hl); } }
    if (style === 'bun') { if (side) { r(0, 0, 8, 8, 3, H); b(2, 1, 3, 1, hl); } else { r(8, -5, 8, 7, 2, H); b(10, -4, 3, 1, hl); } }
    // the head itself
    if (side) { r(5, 2, 15, 13, 4, S); b(20, 9, 1, 2, S); } else { r(4, 2, 16, 13, 4, S); if (style !== 'bob' && style !== 'long' && style !== 'curly') { b(3, 8, 1, 3, S); b(20, 8, 1, 3, S); } }
    if (style === 'shaved') { if (back) r(3, 0, 18, 12, 5, mix(S, H, .34)); else { r(side ? 5 : 4, 0, side ? 14 : 16, 5, 4, mix(S, H, .3)); b(8, 1, 4, 1, lt(S, .3)); } }
    else if (style === 'bald') { b(8, 3, 4, 1, lt(S, .6)); b(7, 4, 2, 1, lt(S, .5)); if (back) { r(3, 7, 18, 6, 2, H); b(6, 9, 12, 1, hd); } else if (side) { r(4, 6, 6, 7, 1, H); b(5, 7, 1, 4, hl); b(10, 8, 2, 3, S); b(10, 9, 1, 1, dk(S, .34)); } else { r(3, 6, 3, 6, 1, H); r(18, 6, 3, 6, 1, H); } }
    else if (back) { r(3, -1, 18, full ? 16 : 14, 5, H); b(7, 1, 7, 1, hl); b(5, 3, 3, 1, hl); b(8, 6, 1, 7, hd); b(15, 5, 1, 8, hd); b(11, 8, 1, 6, hd); if (style === 'pony') { r(9, 3, 7, 16, 3, H); b(10, 4, 5, 2, p.tie || '#f2c14a'); b(10, 8, 1, 8, hl); } if (style === 'bun') { r(8, -3, 8, 8, 3, H); b(9, 4, 6, 1, hd); b(10, -2, 3, 1, hl); } }
    else if (side) {
      r(4, -1, 16, 7, 4, H); r(4, 3, 8, full ? 11 : 9, 2, H); b(11, 5, 4, 2, H); b(16, 5, 3, 1, H); b(12, 7, 1, 2, H); b(8, 0, 6, 1, hl); b(6, 2, 3, 1, hl); b(6, 5, 1, 5, hl); b(9, 6, 1, 5, hd); if (!full || style === 'pony' || style === 'bun') { b(10, 9, 2, 3, S); b(10, 10, 1, 1, dk(S, .34)); b(12, 9, 1, 2, dk(S, .12)); }
    } else {
      r(3, -1, 18, 7, 4, H); b(7, 0, 6, 1, hl); b(5, 2, 3, 1, hl); b(3, 4, 2, full ? 7 : 4, H); b(19, 4, 2, full ? 7 : 4, H);
      if (style === 'bob' || style === 'tails') { b(5, 5, 14, 2, H); b(6, 7, 3, 1, H); b(11, 7, 2, 1, H); b(15, 7, 3, 1, H); b(9, 4, 1, 3, hd); b(14, 4, 1, 3, hd); }
      else if (style === 'long' || style === 'pony' || style === 'bun') { for (let i = 0; i < 7; i++) { b(5 + i, 5, 1, Math.max(1, 5 - i), H); b(18 - i, 5, 1, Math.max(1, 5 - i), H); } b(11, 3, 1, 3, hd); }
      else if (style === 'recede') { r(6, 2, 12, 5, 2, S); b(8, 3, 4, 1, lt(S, .4)); }
      else if (style === 'quiff') { b(5, 5, 5, 1, H); }
      else { b(5, 5, 6, 2, H); b(12, 5, 6, 1, H); b(6, 7, 2, 1, H); b(9, 7, 1, 1, H); b(14, 6, 2, 1, H); b(11, 2, 1, 3, hd); }
    }
    if (style === 'long' && !back) { if (side) { b(4, 10, 5, 9, H); b(6, 9, 1, 9, hl); } else { r(2, 9, 3, 11, 1, H); r(19, 9, 3, 11, 1, H); b(3, 10, 1, 8, hl); } }
    if (!p.cap && !p.helmet && !p.songkok && !p.hat && !p.band) {
      if (style === 'spiky') for (const [x, h] of [[4, 2], [7, 4], [11, 5], [15, 4], [19, 2]]) { b(x, -1 - h, 2, h + 1, H); b(x + 1, -h, 1, h, hd); b(x - 1, -1, 4, 1, H); }
      if (style === 'curls') { for (const [x, y] of [[5, 2], [8, -1], [12, -2], [16, -1], [19, 2], [4, 5], [20, 5], [10, 2], [14, 2]]) { r(x - 2, y - 2, 5, 5, 2, H); b(x - 1, y - 1, 2, 1, hl); } }
      if (style === 'quiff') { r(side ? 7 : 5, -4, side ? 13 : 15, 6, 3, H); b(side ? 10 : 8, -3, 7, 1, hl); b(side ? 9 : 7, -1, 8, 1, hd); }
    }
    if (p.flower) { const x = side ? 3 : 15, y = side ? 0 : -2; b(x, y, 4, 4, p.flower); b(x + 1, y + 1, 2, 2, '#f2c14a'); }
    if (p.songkok) { r(4, -4, 16, 9, 2, p.songkok); b(4, 4, 16, 1, lt(p.songkok, .34)); b(6, -3, 6, 1, lt(p.songkok, .26)); }
    if (p.helmet) { const c = p.helmet; r(2, -3, 20, 12, 5, c); if (back) r(2, 0, 20, 13, 3, c); else { b(2, 1, 20, 5, c); b(side ? 11 : 6, 6, side ? 9 : 12, 3, S); } if (side) b(3, 5, 8, 8, c); else { b(2, 4, 3, 8, c); b(19, 4, 3, 8, c); } if (!side) b(11, -3, 2, back ? 14 : 8, '#fff'); b(6, -1, 5, 1, lt(c, .55)); if (!back) b(side ? 10 : 5, 5, side ? 11 : 14, 1, dk(c, .45)); }
    if (p.cap) { const c = p.cap; r(3, -3, 18, 8, 4, c); b(3, 1, 18, 4, c); b(7, -2, 6, 1, lt(c, .4)); b(11, -3, 1, 6, dk(c, .16)); if (side) { b(17, 4, 8, 2, dk(c, .2)); b(17, 4, 8, 1, lt(c, .1)); } else if (!back) { b(4, 4, 16, 2, dk(c, .24)); b(5, 4, 14, 1, c); } }
    if (p.hat) { const c = p.hat; r(6, -5, 12, 7, 3, c); b(6, 0, 12, 2, '#a5483e'); r(-1, 2, 26, 4, 1, c); b(1, 2, 18, 1, lt(c, .35)); b(2, 5, 20, 1, dk(c, .3)); }
    if (p.band) b(4, 4, 16, 2, p.band);
  }

  /* face */
  // the flower pin, near the ear
  if (p.pin) { const x = side ? 8 : back ? 3 : 17, y = 2, c = p.pin; b(x + 1, y - 1, 2, 6, dk(c, .3)); b(x - 1, y + 1, 6, 2, dk(c, .3)); b(x + 1, y, 2, 4, c); b(x, y + 1, 4, 2, c); b(x + 1, y + 1, 2, 2, c === '#ffc21c' ? '#8a4a1c' : '#ffd23e'); }
  const F = p.face || {}, bcol = F.beardCol || H || '#2b1d28';
  const dark = '#2a1826', iris = p.eyes || '#6b3f2a', brow = p.brow || (H ? dk(H, .1) : '#4a3228'), blush = mix(S, '#ee5f62', .42), eye = (x, lens) => {
    if (blink || p.mug === 'wink' && x > 11) { b(x, 10, 2, 1, dark); return; }
    if (p.mug === 'laugh' && !lens) { b(x - 1, 10, 1, 1, dark); b(x, 9, 2, 1, dark); b(x + 2, 10, 1, 1, dark); return; }
    if (F.eyes === 'happy' && !lens) { b(x - 1, 10, 1, 1, dark); b(x, 9, 2, 1, dark); b(x + 2, 10, 1, 1, dark); return; }
    if (F.eyes === 'narrow' || F.eyes === 'sleepy' || F.eyes === 'droop') { b(x, 9, 2, 2, dark); b(x, 10, 2, 1, iris); b(x, 9, 1, 1, '#ffffff'); b(x - (x < 11 ? 1 : 0), 8, 3, 1, F.eyes === 'narrow' ? dark : dk(S, .22)); return; }
    if (F.eyes === 'big' && !side) { b(x - (x < 11 ? 1 : 0), 7, 3, 1, dark); }
    b(x, 8, 2, 4, dark); b(x, 10, 2, 1, iris); b(x, 8, 1, 1, '#ffffff'); if (!lens) b(x, 11, 2, 1, mix(iris, dark, .4));
  };
  if (!back) {
    const eyes = side ? [17] : [7, 15];
    for (const x of eyes) {
      if (p.specs) { const round = p.lens === 'round', l = x - 2, q = side ? 5 : 6; r(l, 7, q, 6, round ? 1 : 0, p.specs); b(l + 1, 8, q - 2, 4, mix(S, '#ffffff', .55)); b(l + 1, 8, 1, 1, '#ffffff'); }
      eye(x, p.specs); if (!p.specs) { const bw = F.brow, k = bw === 'thick' || bw === 'bushy' || bw === 'frown' ? 1 : 0, up = bw === 'raised' && x > 10 ? 1 : 0; b(x - (side || k ? 1 : 0), 6 - up, 2 + (side || k ? 1 : 0), 1, brow); if (bw === 'bushy') b(x - 1, 5, 3, 1, brow); }
    }
    if (p.specs) { if (side) b(p.scarf ? 13 : 12, 9, p.scarf ? 2 : 3, 1, p.specs); else b(11, 9, 2, 1, p.specs); }
    if (side) { b(14, 12, 2, 1, blush); b(18, 13, 1, 1, p.lips || '#a0483f'); } else { b(5, 12, 2, 1, blush); b(17, 12, 2, 1, blush); b(11, 13, 2, 1, p.lips || '#a0483f'); b(11, 11, 2, 1, dk(S, .12)); }
    if (F.beard === 'full' || F.beard === 'trim') { if (side) { b(12, 10, 3, 4, bcol); b(13, 12, 7, 3, bcol); if (F.beard === 'full') b(14, 15, 5, 1, bcol); b(17, 13, 2, 1, '#8a3a34'); } else { b(5, 10, 2, 3, bcol); b(17, 10, 2, 3, bcol); b(6, 12, 12, 2, bcol); b(8, 14, 8, F.beard === 'full' ? 2 : 1, bcol); b(8, 12, 3, 1, lt(bcol, .2)); b(10, 13, 4, 1, '#8a3a34'); } }
    if (F.beard === 'goatee' || F.beard === 'wisp') { if (side) b(17, 14, 2, 3, bcol); else b(11, 14, F.beard === 'wisp' ? 1 : 3, 3, bcol); }
    if (F.nose === 'bulb' || F.nose === 'broad') { if (side) b(20, 10, 1, 2, F.nose === 'bulb' ? mix(S, '#e8503e', .34) : dk(S, .16)); else b(10, 10, 4, 2, F.nose === 'bulb' ? mix(S, '#e8503e', .28) : dk(S, .12)); }
    if (F.freckles && !side) for (const x of [5, 8, 15, 18]) b(x, 12, 1, 1, dk(S, .22));
    if ((F.mouth === 'grin' || F.mouth === 'gap') && !F.tache && !F.beard) { if (side) b(17, 13, 2, 1, '#ffffff'); else { b(10, 13, 4, 1, '#ffffff'); b(10, 14, 4, 1, p.lips || F.lips || '#8a3a34'); } }
    if (p.bald || p.tache || F.tache) { const H = bcol; if (side) b(17, 12, 3, 1, H); else { b(9, 12, 6, 1, H); b(8, 13, 1, 1, H); b(15, 13, 1, 1, H); } }
    if (p.saree && !side) b(11, 6, 2, 2, '#c8323c');
  }
  /* a photo face */
  if (p.mug && !side && !back) {
    if (p.mug === 'laugh') { b(10, 13, 4, 1, '#ffffff'); b(10, 14, 4, 2, '#8a3a34'); } if (p.mug === 'wow') { b(11, 13, 2, 3, '#6b2a30'); } if (p.mug === 'tongue') { b(10, 13, 4, 1, '#8a3a34'); b(11, 14, 3, 2, '#f0808a'); }
  }
  /* raised arms go over everything, so the hands show */
  if (armsUp) {
    const lift = (sx, hx, hy) => { const n = Math.max(Math.abs(hx - sx), Math.abs(hy - 16)); for (const [w, c] of [[5, dk(top, .36)], [3, p.vest ? S : sleeve]]) for (let i = 0; i <= n; i++) { const x = Math.round(sx + (hx - sx) * i / n), y = Math.round(16 + (hy - 16) * i / n); b(x - (w > 3 ? 1 : 0), y - (w > 3 ? 1 : 0), w, w, c); } b(hx, hy - 1, 3, 3, S); };
    if (p.pose === 'peace') { lift(18, 23, 12); b(23, 8, 1, 3, S); b(25, 8, 1, 3, S); }
    if (p.pose === 'wave') { lift(18, 24, 5); b(23, 1, 5, 4, S); }
    if (p.pose === 'jump') { lift(4, -3, 5); lift(17, 24, 5); }
    if (p.pose === 'heart') { lift(4, 8, 19); lift(17, 13, 19); const c = '#f0407a'; b(8, 14, 3, 2, c); b(13, 14, 3, 2, c); b(8, 16, 8, 2, c); b(9, 18, 6, 1, c); b(11, 19, 2, 1, c); b(9, 14, 1, 1, '#ffb0c8'); }
  }
  return finish(g, .16, .2, .86);
}

const LOOKS = {
  uncle:  { skin: '#e8b78a', hair: '#b9b4bd', top: '#fbf6ea', legs: '#4a6a8a', shoe: '#3e8fb0', bald: 1, vest: 1, towel: 1 },
  makcik: { skin: '#c98a5e', scarf: '#e07a98', fold: '#b85678', top: '#3f9a92', long: '#3f9a92', trim: '#f2c14a', shoe: '#7a4630' },
  pakmat: { skin: '#b87a50', hair: '#6a6470', songkok: '#2e2540', top: '#9accbc', long: '#4f61a0', kurta: 1, trim: '#8a9ad0', shoe: '#7a4630' },
  ahma:   { skin: '#efc49a', hair: '#dcd7e2', bun: 1, top: '#b892d8', legs: '#4f4868', shoe: '#d8433f' },
  devi:   { skin: '#8f5a3a', hair: '#2b1d28', bun: 1, flower: '#fff6ee', top: '#e8772e', long: '#e8772e', trim: '#ffd57a', saree: '#f6c94e', shoe: '#c9a24a' },
  arif:   { skin: '#c98a5e', hair: '#2b1d28', helmet: '#45a862', top: '#45a862', legs: '#3b496a', shoe: '#2b2338', bag: '#2f6f48' },
  mei:    { skin: '#f3caa2', hair: '#43283a', tails: '#f2c14a', top: '#74b6e6', legs: '#50508a', shoe: '#ffffff', bag: '#f08a9a' },
  danial: { skin: '#b87a50', hair: '#2b1d28', small: 1, top: '#f6c94e', stripe: '#33283f', legs: '#33283f', shoe: '#ffffff' },
  farid:  { skin: '#a86c46', hair: '#2b1d28', band: '#f2f2f2', top: '#5a6fd0', logo: '#ffffff', legs: '#33283f', shoe: '#ff8a5a', tache: 1 },
  lina:   { skin: '#d99a6c', scarf: '#6fa8b8', fold: '#4d8494', top: '#f3dfc0', long: '#c98a9a', kurta: 1, trim: '#f3dfc0', shoe: '#7a4630' },
  pakdin: { skin: '#a5683f', hair: '#cfc9d4', hat: '#e3bf78', top: '#5a8fb0', legs: '#7a6a58', shoe: '#5a4636', tache: 1 },
  pakabu: { skin: '#a86c46', hair: '#8a8490', specs: '#33283f', top: '#e8dcc0', stripe: '#8a9ac0', legs: '#5a5470', shoe: '#5a4636', tache: 1 },
  aina:   { skin: '#d9a078', scarf: '#e0a840', fold: '#b8822a', specs: '#33283f', top: '#4f8a7a', long: '#6a5a8a', kurta: 1, trim: '#e0a840', shoe: '#5a4636' },
  neksom: { skin: '#c4895e', scarf: '#f6efe4', fold: '#d8ccc0', top: '#8a5aa0', long: '#8a5aa0', trim: '#f2c14a', shoe: '#7a4630' },
  // people inside the shops
  lim:    { skin: '#eec49c', hair: '#b4b0bc', specs: '#4a4a66', top: '#7fb4a0', legs: '#5a5470', shoe: '#5a4636' },
  muthu:  { skin: '#7a4a30', hair: '#d8d4dc', tache: 1, top: '#fbf6ea', legs: '#6a7a9a', shoe: '#5a4636' },
  hana:   { skin: '#e0a880', scarf: '#a88ad0', fold: '#8468ac', top: '#f6e4c4', long: '#6a78a8', kurta: 1, trim: '#f6e4c4', shoe: '#7a4630' },
  sofea:  { skin: '#cf9468', scarf: '#f0a890', fold: '#cc8068', specs: '#5a3a4a', top: '#6fb0a8', legs: '#f0ece4', shoe: '#7a4630' },
  razak:  { skin: '#c08a60', hair: '#2b1d28', specs: '#2b2338', top: '#a8c4e8', legs: '#3b3a56', shoe: '#2b2338' },
  faiz:   { skin: '#b87a50', hair: '#2b1d28', cap: '#d8433f', top: '#fbf3e4', apron: '#4f8a7a', legs: '#3b496a', shoe: '#2b2338' },
  irfan:  { skin: '#d9a078', hair: '#3a2a30', small: 1, specs: '#d8433f', top: '#5ab0d0', legs: '#5a5470', shoe: '#ffffff' },
  zati:   { skin: '#d9a078', scarf: '#4f6fae', fold: '#38548c', top: '#f0b8c4', long: '#f0b8c4', trim: '#ffffff', shoe: '#7a4630' },
  johan:  { skin: '#b87a50', hair: '#2b1d28', small: 1, cap: '#3f9a5c', top: '#e8705a', legs: '#3b496a', shoe: '#ffffff' },
  melur:  { skin: '#e0a880', scarf: '#f4c4d0', fold: '#d898ac', top: '#7fae7a', apron: '#fbf3e4', long: '#5f8f6a', trim: '#f4c4d0', shoe: '#7a4630' },
  syafiq: { skin: '#c98a5e', hair: '#2b1d28', specs: '#2b2338', top: '#7aa8d8', legs: '#3b3a56', shoe: '#5a4636' },
  alya:   { skin: '#d9a078', hair: '#3a2a30', tails: '#e88ab0', small: 1, top: '#f6d06a', legs: '#7a62b4', shoe: '#ffffff' },
  zul:    { skin: '#c8905e', hair: '#2b1d28', specs: '#c8303c', lens: 'round', top: '#8a6ab8', apron: '#fbf3e4', legs: '#3b3a56', shoe: '#5a4636' },
  amir:   { skin: '#b87a50', hair: '#33232e', top: '#ff9a5a', legs: '#3b496a', shoe: '#ffffff' },
  zaki:   { skin: '#c98a5e', hair: '#2b1d28', cap: '#3f6ab8', top: '#5a6a80', legs: '#33384e', shoe: '#c8803e', tache: 1 },
  kavin:  { skin: '#8f5a3a', hair: '#2b1d28', small: 1, top: '#ffd23e', legs: '#4a6fa8', shoe: '#e0404a' },
  xinyi:  { skin: '#f3caa2', hair: '#2b1d28', tails: '#6fc8e0', small: 1, top: '#ff8ab0', legs: '#f8f4ec', shoe: '#7a62b4' },
  farah:  { skin: '#e6ad84', hair: '#3a2430', scarf: '#2f4a7a', fold: '#1f3458', top: '#3f6ab8', legs: '#2a3458', shoe: '#2a1826' },
  yuki:   { skin: '#fbd4b0', hair: '#2b1d28', style: 'bob', top: '#f0a8b8', skirt: 1, legs: '#4a4a66', shoe: '#8a3a44' },
  kenji:  { skin: '#f3caa2', hair: '#2b1d28', top: '#3f5a8a', legs: '#3a3650', shoe: '#33283f' },
  sora:   { skin: '#fbd4b0', hair: '#5a3626', small: 1, top: '#f2bd3e', legs: '#3b496a', shoe: '#ffffff' },
  arthur: { skin: '#f3caa8', hair: '#d8d4dc', cap: '#6a6458', top: '#5a7a5a', legs: '#5a4a48', shoe: '#4a3030' },
  tom:    { skin: '#e8b890', hair: '#8a5a34', cap: '#8a7a4a', top: '#4a6a9a', legs: '#6a5a48', shoe: '#4a3a30' },
  isla:   { skin: '#fbd8c0', hair: '#d8642c', style: 'bob', top: '#2f7a6a', skirt: 1, legs: '#3a3a56', shoe: '#7a3a34' },
  nour:   { skin: '#d9a078', scarf: '#2f8a94', fold: '#226a74', specs: '#33283f', top: '#f2dcb0', long: '#8a5a3c', kurta: 1, trim: '#d8704a', shoe: '#5a4636' },
  hassan: { skin: '#a86c46', hair: '#4a4048', cap: '#ffffff', top: '#8ab4d4', long: '#8ab4d4', trim: '#ffffff', shoe: '#7a4630', tache: 1 },
  mariam: { skin: '#c98a5e', scarf: '#c8402c', fold: '#982c24', top: '#e8a84a', long: '#e8a84a', trim: '#c8402c', shoe: '#7a4630' },
  salem:  { skin: '#a86c46', hair: '#3a2a30', scarf: '#f6efe4', fold: '#d8433f', top: '#e4d2ac', long: '#e4d2ac', trim: '#8a5a3c', shoe: '#7a4630', tache: 1 },
  omar:   { skin: '#c08a60', hair: '#2b1d28', small: 1, top: '#5fae8c', legs: '#8a7a5a', shoe: '#c8803e' },
  wanjiru: { skin: '#8a5638', hair: '#2b1d28', hat: '#c8ac6c', top: '#a49a5e', legs: '#6c6440', shoe: '#5a4636' },
  kamau:  { skin: '#74482f', hair: '#2b1d28', cap: '#d8c48c', top: '#e8dcb4', legs: '#8a7a5a', shoe: '#5a4636', tache: 1 },
  naserian: { skin: '#7d4e33', hair: '#2b1d28', band: '#f2c14a', top: '#d8333c', long: '#c02c36', stripe: '#2f62b0', trim: '#2f62b0', shoe: '#7a4630' },
  amina:  { skin: '#8f5a3a', scarf: '#f2a03a', fold: '#c87a24', top: '#2f8a94', long: '#2f8a94', trim: '#ffd75a', shoe: '#7a4630' },
  otieno: { skin: '#6e4430', hair: '#2b1d28', top: '#5fae6c', apron: '#fbf3e4', legs: '#4a5a7a', shoe: '#3a3444' },
  jia:    { skin: '#f3caa2', hair: '#b8305e', top: '#f6e07a', legs: '#4a4a66', shoe: '#33283f' },
  haikal: { skin: '#a86c46', hair: '#3a2430', small: 1, top: '#5fae6c', legs: '#3b496a', shoe: '#ffffff' },
  raju:   { skin: '#7d4e33', hair: '#2b1d28', cap: '#ffffff', top: '#fdf3e6', apron: '#f08aa8', legs: '#4a6a8a', shoe: '#2b2338', tache: 1 },
};

// Sitting on a chair, seen from the side. sip: 1 while they lift a cup
function seated(p, sip) {
  const g = sheet(42, 50), low = sheet(42, 50), legs = p.long || p.legs, o = p.small ? 4 : 0;
  pill(low, 11, 33, 15, 6, 2, legs); box(low, 11, 33, 14, 1, lt(legs, .25)); box(low, 21, 37, 5, 6, p.shorts || p.skirt ? p.skin : dk(legs, .12)); pill(low, 21, 42, 8, 4, 1, p.shoe); box(low, 21, 45, 8, 1, dk(p.shoe, .4));
  g.drawImage(finish(low, .16, .2, .86), 0, 0); g.drawImage(person('r', 0, { ...p, still: 1 }), 0, 0, PW, 32, -1, 3, PW, 32);
  const a = sheet(42, 50), arm = p.vest ? p.skin : p.jacket || p.top;
  if (sip) { pill(a, 15, 26 + o, 9, 4, 1, arm); box(a, 20, 25 + o, 4, 3, arm); box(a, 21, 23 + o, 4, 4, p.skin); pill(a, 23, 21 + o, 7, 6, 1, '#ffffff'); box(a, 24, 21 + o, 5, 1, '#6b3a20'); }
  else { pill(a, 15, 27 + o, 9, 4, 1, arm); box(a, 23, 27 + o, 4, 4, p.skin); }
  g.drawImage(finish(a, .16, .2, .86), 0, 0);
  return g.canvas;
}

/* ---------- Dressing up ---------- */

const SKINS = ['#fde4cc', '#fbd4b0', '#f3caa2', '#e6ad84', '#d89a68', '#c0824f', '#a5683f', '#87502f', '#6b3d26', '#4f2c1e'];
const CLOTH = ['#d9343c', '#ee7fa0', '#e8772e', '#f2bd3e', '#8a9446', '#4a9a5c', '#3f9a92', '#4a86c8', '#7a62b4', '#fbf3e4', '#a5764e', '#3a3650'];
const HAIRS = ['#2b1d28', '#5a3626', '#a5683a', '#e0a850', '#c8503a', '#8a8490', '#5f9a72', '#e88ab0', '#5a86c8'];
const BODIES = { woman: 'Woman', man: 'Man', girl: 'Girl', boy: 'Boy' };
const HEADS = { bawal: 'Bawal', shawl: 'Shawl', sport: 'Sporty', bob: 'Bob', long: 'Long', pony: 'Ponytail', bun: 'Bun', curly: 'Long curls', short: 'Short', quiff: 'Quiff', spiky: 'Spiky', curls: 'Curls', shaved: 'Shaved', songkok: 'Songkok', kopiah: 'Kopiah', cap: 'Cap' };
const isScarf = h => h === 'bawal' || h === 'shawl' || h === 'sport', isHat = h => h === 'songkok' || h === 'kopiah' || h === 'cap', isMan = b => b === 'man' || b === 'boy';
const EYES = { round: 'Round', big: 'Big', almond: 'Soft', happy: 'Happy', sleepy: 'Sleepy' }, BROWS = { flat: 'Straight', arch: 'Curved', thin: 'Thin', thick: 'Thick', raised: 'Curious' }, NOSES = { small: 'Small', button: 'Button', broad: 'Wide', long: 'Long' };
const MOUTHS = { smile: 'Smile', soft: 'Calm', grin: 'Grin', smirk: 'Smirk', tongue: 'Cheeky', gap: 'Gap' }, BEARDS = { none: 'None', stubble: 'Stubble', tache: 'Moustache', goatee: 'Goatee', trim: 'Short beard', full: 'Full beard' }, MARKS = { none: 'None', freckles: 'Freckles', mole: 'Mole', dimples: 'Dimples' };
// Everything you can change, tab by tab. A row is either pictures to choose from (styles) or colours (list).
const WARDROBE = [
  { name: 'You', rows: () => [{ key: 'body', title: 'I am a', styles: BODIES }] },
  { name: 'Hair', rows: a => [{ key: 'head', styles: HEADS }, isScarf(a.head) ? { key: 'scarf', title: 'Scarf colour', list: CLOTH } : { key: 'hair', title: 'Hair colour', list: HAIRS }, ...isHat(a.head) && a.head !== 'kopiah' ? [{ key: 'hat', title: 'Hat colour', list: ['#2e2540', ...CLOTH] }] : []] },
  { name: 'Face', rows: a => [{ key: 'skin', title: 'Skin', list: SKINS }, { key: 'eyes', title: 'Eyes', styles: EYES }, { key: 'iris', title: 'Eye colour', list: ['#5a3424', '#2f1c18', '#8a5a2a', '#5f7a3a', '#4a7ab0', '#7a7f96'] }, { key: 'brow', title: 'Eyebrows', styles: BROWS }, { key: 'nose', title: 'Nose', styles: NOSES }, { key: 'mouth', title: 'Mouth', styles: MOUTHS }, { key: 'beard', title: 'Facial hair', styles: BEARDS }, { key: 'mark', title: 'Little details', styles: MARKS }, { key: 'specs', title: 'Specs', styles: { none: 'No specs', round: 'Round', square: 'Square' } }, ...a.specs === 'none' ? [] : [{ key: 'specsCol', title: 'Specs colour', list: ['#7a3a2a', '#2b2338', '#d8433f', '#c9963a', '#4a86c8', '#ee7fa0'] }]] },
  { name: 'Top', rows: () => [{ key: 'top', styles: { plain: 'Shirt', tee: 'T-shirt', stripe: 'Stripes', heart: 'Heart', jacket: 'Jacket', bib: 'Overalls', kurung: 'Kurung' } }, { key: 'topCol', title: 'Top colour', list: CLOTH }] },
  { name: 'Bottom', rows: () => [{ key: 'bottom', styles: { pants: 'Pants', wide: 'Wide', kain: 'Maxi', skirt: 'Skirt', shorts: 'Shorts' } }, { key: 'bottomCol', title: 'Bottom colour', list: ['#f8f4ec', '#33364f', '#4a6fa8', '#8fb8dc', '#3a2c38', '#a5764e', '#6f8a4a', '#d9343c', '#ee7fa0', '#7a62b4', '#3f9a92', '#f2bd3e'] }] },
  { name: 'Bag', rows: a => [{ key: 'bag', styles: { none: 'No bag', cross: 'Crossbody', back: 'Backpack', tote: 'Tote' } }, ...a.bag === 'none' ? [] : [{ key: 'bagCol', title: 'Bag colour', list: CLOTH }]] },
  { name: 'Extras', rows: () => [{ key: 'shoe', title: 'Shoes', list: ['#6b4636', '#ffffff', '#2b2338', '#d9343c', '#f2bd3e', '#4a86c8', '#ee7fa0', '#5fae6c'] }, { key: 'brolly', title: 'Umbrella', list: ['#f6bc3a', '#d9343c', '#ee7fa0', '#4a86c8', '#4a9a5c', '#7a62b4', '#fbf3e4', '#3a3650'] }, { key: 'pin', title: 'Flower pin from Kak Melur', list: ['', '#ffffff', '#f27a9c', '#cf2338', '#ffc21c', '#9a72d8', '#6fb4e8'], gift: 1 }] },
  { name: 'Pet', rows: a => [{ key: 'pet', title: 'Adopt a pet', styles: { '': 'No pet', cat: 'Cat', dog: 'Dog' } }, ...!a.pet ? [] : [{ key: 'petOut', title: 'Bring it along?', styles: { yes: 'Come with me', no: 'Stay home' } }], ...a.pet !== 'dog' ? [] : [{ key: 'dogCol', title: 'Fur colour', list: ['#ecac54', '#f8dca4', '#c87840', '#8a5638', '#4a3f4e', '#fbf6ee'] }, { key: 'dogCoat', title: 'Coat', styles: { plain: 'Plain', patches: 'Patches', socks: 'White paws' } }, { key: 'dogTag', title: 'Collar', list: ['#d8433f', '#2f8a94', '#3f6ab8', '#ffd23e', '#ee7fa0', '#3f9a5a'] }], ...a.pet !== 'cat' ? [] : [{ key: 'petCol', title: 'Fur colour', list: ['#f0a04a', '#fbf6ee', '#8a8490', '#4a3f4e', '#a5683a', '#e8c48a'] }, { key: 'petCoat', title: 'Coat', styles: { plain: 'Plain', stripes: 'Stripes', patches: 'Patches', socks: 'Socks' } }, { key: 'petEye', title: 'Eye colour', list: ['#5fbe4e', '#e8c04a', '#4a9ad8', '#c8762a'] }]] },
];
// Your pet stays yours when the rest of the look changes
const PET_KEYS = ['pet', 'petOut', 'petCol', 'petCoat', 'petEye', 'dogCol', 'dogCoat', 'dogTag'], petLook = a => Object.fromEntries(PET_KEYS.map(k => [k, a[k]]));
const FIRST_LOOK = { body: 'woman', head: 'shawl', scarf: '#8a9446', hair: '#2b1d28', hat: '#2e2540', skin: '#e6ad84', eyes: 'round', iris: '#5a3424', brow: 'arch', nose: 'small', mouth: 'smile', beard: 'none', mark: 'none', specs: 'square', specsCol: '#7a3a2a', top: 'plain', topCol: '#d9343c', bottom: 'pants', bottomCol: '#f8f4ec', bag: 'none', bagCol: '#4a9a5c', shoe: '#6b4636', brolly: '#f6bc3a', pin: '', charm: '', pet: '', petOut: 'yes', petCol: '#f0a04a', petCoat: 'stripes', petEye: '#5fbe4e', dogCol: '#ecac54', dogCoat: 'plain', dogTag: '#d8433f' };
// What changes when you first pick a body. After that it remembers what you wore.
const STARTERS = {
  woman: {}, girl: { head: 'pony', hair: '#5a3626', eyes: 'big', mouth: 'grin', specs: 'none', top: 'heart', topCol: '#ee7fa0', bottom: 'skirt', bottomCol: '#7a62b4', shoe: '#ffffff', brolly: '#ee7fa0' },
  man: { head: 'short', brow: 'thick', nose: 'broad', beard: 'none', specs: 'none', topCol: '#4a86c8', top: 'tee', bottomCol: '#33364f', shoe: '#2b2338', brolly: '#4a86c8' }, boy: { head: 'spiky', brow: 'thick', nose: 'button', mouth: 'gap', specs: 'none', top: 'stripe', topCol: '#f2bd3e', bottom: 'shorts', bottomCol: '#4a6fa8', shoe: '#d9343c', brolly: '#4a9a5c' },
};
// Whole outfits to start from
const READY = {
  Raya: a => isMan(a.body) ? { head: 'songkok', hat: '#2e2540', top: 'kurung', topCol: '#4a9a5c', bottom: 'pants', bottomCol: '#6f8a4a', bag: 'none', shoe: '#6b4636' } : { top: 'kurung', topCol: '#4a9a5c', bottom: 'kain', bottomCol: '#f2bd3e', bag: 'none', shoe: '#f2bd3e', ...isScarf(a.head) ? { scarf: '#f2bd3e' } : {} },
  Office: a => ({ top: 'jacket', topCol: '#3a3650', bottom: 'pants', bottomCol: '#33364f', bag: 'tote', bagCol: '#a5764e', shoe: '#2b2338', specs: 'square', specsCol: '#2b2338', ...isScarf(a.head) ? { scarf: '#fbf3e4' } : isMan(a.body) ? { head: 'quiff' } : { head: 'bun' } }),
  Student: a => ({ top: 'plain', topCol: '#fbf3e4', bottom: isMan(a.body) ? 'pants' : 'kain', bottomCol: '#4a6fa8', bag: 'back', bagCol: '#d9343c', shoe: '#ffffff', ...isScarf(a.head) ? { scarf: '#fbf3e4' } : {} }),
  Sporty: a => ({ top: 'stripe', topCol: '#e8772e', bottom: 'pants', bottomCol: '#33364f', bag: 'none', shoe: '#ffffff', ...isScarf(a.head) ? { head: 'sport', scarf: '#3a3650' } : isMan(a.body) ? { head: 'cap', hat: '#e8772e' } : { head: 'pony' } }),
  Weekend: a => ({ top: 'bib', topCol: '#4a86c8', bottom: 'pants', bottomCol: '#4a6fa8', bag: 'cross', bagCol: '#f2bd3e', shoe: '#5fae6c', ...isScarf(a.head) ? { scarf: '#ee7fa0' } : {} }),
};
// Turns those choices into an entry like the ones in LOOKS
function wear(a) {
  const p = { skin: a.skin, shoe: a.shoe, top: a.topCol, legs: a.bottomCol }, man = isMan(a.body), kid = a.body === 'girl' || a.body === 'boy';
  if (kid) p.small = 1; if (man) p.lips = dk(mix(a.skin, '#b0403a', .3), .2);
  if (isScarf(a.head)) Object.assign(p, { scarf: a.scarf, fold: dk(a.scarf, .3), wrap: a.head }); else Object.assign(p, { hair: a.hair, style: isHat(a.head) ? 'short' : a.head, tie: a.topCol });
  if (a.head === 'songkok') p.songkok = a.hat; if (a.head === 'kopiah') p.songkok = '#f4efe4'; if (a.head === 'cap') p.cap = a.hat;
  if (a.specs !== 'none') Object.assign(p, { specs: a.specsCol, lens: a.specs });
  const cream = '#fbf3e4', contrast = a.topCol === cream ? '#d9343c' : cream;
  if (a.top === 'tee') p.tee = 1; if (a.top === 'stripe') p.stripe = contrast; if (a.top === 'heart') Object.assign(p, { tee: 1, heart: contrast });
  if (a.top === 'jacket') Object.assign(p, { jacket: a.topCol, top: a.topCol === cream ? '#8fb8dc' : cream }); if (a.top === 'bib') Object.assign(p, { bib: a.topCol, top: a.topCol === cream ? '#d9343c' : cream }); if (a.top === 'kurung') p.tunic = 1;
  if (a.bottom === 'wide') p.wide = 1; if (a.bottom === 'shorts') p.shorts = 1; if (a.bottom === 'skirt') Object.assign(p, { skirt: 1, skirtCol: a.bottomCol }); if (a.bottom === 'kain') Object.assign(p, { long: a.bottomCol, trim: a.top === 'kurung' ? lt(a.bottomCol, .5) : dk(a.bottomCol, .2) });
  if (a.pin) p.pin = a.pin; if (a.charm) p.charm = a.charm;
  if (a.bag === 'cross') p.cross = a.bagCol; if (a.bag === 'back') p.bag = a.bagCol; if (a.bag === 'tote') p.tote = a.bagCol;
  // the face, for the big portrait and the tiny one
  const B = a.beard, bearded = B !== 'none' && B !== 'stubble';
  p.face = { shape: kid ? 'kid' : man ? 'square' : 'oval', eyes: a.eyes, iris: a.iris, brow: a.brow, nose: a.nose, mouth: a.mouth, style: { short: man || isHat(a.head) ? 'crop' : 'short', songkok: 'crop', kopiah: 'crop', cap: 'crop', curls: 'curly' }[a.head] || a.head, wide: kid ? 0 : man ? 57 : 0, lens: a.specs, jacket: p.jacket };
  if (!man) Object.assign(p.face, { lips: dk(mix(a.skin, '#d8405e', .56), .04), lash: 1 }); if (bearded) p.face.beardCol = isScarf(a.head) ? '#3a2830' : a.hair;
  if (B === 'stubble') p.face.beard = 'chin'; if (B === 'tache') p.face.tache = 'chevron'; if (B === 'goatee') p.face.beard = 'goatee'; if (B === 'trim' || B === 'full') Object.assign(p.face, { beard: B, tache: 'chevron' });
  if (a.mark === 'freckles') p.face.freckles = 1; if (a.mark === 'mole') p.face.mole = [15, 73]; if (a.mark === 'dimples') p.face.dimples = 1;
  return p;
}
const anyOf = list => list[Math.random() * list.length | 0];
// A look from somewhere else, such as a friend's: anything that isn't one of the choices goes back to the first look
function safeLook(a) {
  const out = { ...FIRST_LOOK }; if (!a || typeof a !== 'object') return out; const ok = k => typeof a[k] === 'string';
  if (ok('body') && BODIES[a.body]) out.body = a.body; if (ok('charm') && ARKED.charmOf(a.charm)) out.charm = a.charm;
  for (let i = 0; i < 2; i++) for (const t of WARDROBE) for (const w of t.rows(out)) if (ok(w.key) && (w.styles ? Object.hasOwn(w.styles, a[w.key]) : w.list.includes(a[w.key]))) out[w.key] = a[w.key];
  return out;
}
function surprise(now) {
  const a = { ...now }, man = isMan(now.body);
  for (let i = 0; i < 2; i++) for (const t of WARDROBE) for (const w of t.name === 'Pet' ? [] : t.rows(a)) if (w.key !== 'body' && (!w.gift || saved.pinned)) a[w.key] = anyOf(w.styles ? Object.keys(w.styles).filter(k => w.key === 'beard' ? man && now.body !== 'boy' || k === 'none' : w.key === 'head' ? man ? !isScarf(k) && !['bun', 'pony', 'bob'].includes(k) : k !== 'songkok' && k !== 'kopiah' : man && w.key === 'bottom' ? k !== 'skirt' && k !== 'kain' : true) : w.list);
  return a;
}
const FACE_KEYS = ['skin', 'eyes', 'iris', 'brow', 'nose', 'mouth', 'beard', 'mark', 'specs', 'specsCol'];
// New clothes for the same person: the face stays, and so does the pet
function surpriseOutfit(now) { const a = surprise(now); for (const k of FACE_KEYS) a[k] = now[k]; return a; }
// A new coat for the pet, if you have one
function surprisePet(now) { const a = { ...now }; if (a.pet) for (const w of WARDROBE.find(t => t.name === 'Pet').rows(a)) if (!['pet', 'petOut'].includes(w.key)) a[w.key] = anyOf(w.styles ? Object.keys(w.styles) : w.list); return a; }
LOOKS.you = wear(FIRST_LOOK);
