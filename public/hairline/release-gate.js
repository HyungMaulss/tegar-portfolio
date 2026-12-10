/**
 * Release gate: a parcel on a conveyor belt that passes three inspection
 * gates, one per kind of testing Tegar runs (manual, API, end to end). The
 * pointer's place along the belt, read on the ground plane, is where the
 * parcel goes, on a spring. The gate holding the parcel takes the bright
 * stroke, lifts the parcel and lowers its lintel onto it like a scanner, on the
 * 700ms tween; between gates the parcel itself is bright. Each gate's number is set as dots on its lintel. The slider is
 * the inspection lift, in world units.
 *
 * The pattern: scrub and pick. A spring for the place, a choice read from the
 * spring's target, depth order kept by moving one group, a designed rest with
 * the parcel between the first and second gate.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, seg, unproj, spring, stepS, tween, tset, tval, tdone,
  flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const L = 196, BW = 36, PB = 6, GX = [42, 100, 158], GH = 36, LT = 5, PW = 3, ZONE = 11;
const CW = 22, CY0 = 7, CY1 = 29, CH = 18, X0 = 14, X1 = L - 14, REST = 55;
const NAMES = ["manual", "api", "e2e"];

/** What the read-out says for a parcel whose target is at x. */
function stageOf(x) {
  if (x < GX[0] - ZONE) return "queued";
  for (let k = 0; k < GX.length; k++) {
    if (Math.abs(x - GX[k]) <= ZONE) return NAMES[k];
    if (k < GX.length - 1 && x < GX[k + 1] - ZONE) return NAMES[k] + " ok";
  }
  return "shipped";
}

/** The gate whose zone holds x, or -1. */
const gateAt = (x) => GX.findIndex((g) => Math.abs(x - g) <= ZONE);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let LIFT = value;

  const C = Cam(45, 0.5, 1.64);
  fit(C, [[0, -6, -PB], [L, BW + 6, -PB], [L, -6, -PB], [0, BW + 6, -PB], [GX[0], -6, GH + LT], [GX[2], BW + 6, GH + LT]], 200, 170);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);

  // The belt: an opaque plinth, then its rollers as dim lines across the top.
  const belt = mk("g", {}, g);
  const [br, bi] = rings(0, 0, L, BW, 5, 1.6);
  put(solid(belt), prism(P, front, br, bi, -PB, 0));
  let rollers = "";
  for (let x = 8; x < L - 4; x += 9) rollers += seg(P(x, 2.5, 0), P(x, BW - 2.5, 0));
  mk("path", { d: rollers, class: "nf lo" }, belt);

  // Each gate is three pieces with their own depth: the far post, the lintel, the near post.
  const pieces = [], gates = [];
  GX.forEach((gx, k) => {
    const far = solid(g), lintel = mk("g", {}, g), near = solid(g);
    const [fr, fi] = rings(gx - PW, -6, gx + PW, 1, 1.4, 0.7);
    put(far, prism(P, front, fr, fi, 0, GH));
    const lin = solid(lintel);
    const [lr, li] = rings(gx - PW, -6, gx + PW, BW + 6, 1.4, 0.7);
    // the gate's number as dots along its lintel
    const dots = [];
    for (let d = 0; d <= k; d++) dots.push(flatDot(lintel, C, 0.7, "dot off"));
    const [nr, ni] = rings(gx - PW, BW - 1, gx + PW, BW + 6, 1.4, 0.7);
    put(near, prism(P, front, nr, ni, 0, GH));
    pieces.push({ key: gx - 2.5, el: far.g }, { key: gx + BW / 2 + 6, el: lintel }, { key: gx + BW + 2.5, el: near.g });
    gates.push({ gx, k, lin, lr, li, dots, sils: [far.sil, lin.sil, near.sil], lz: tween(GH), drawn: NaN });
  });

  // The parcel: a solid with a lid crease, and a strap over the lid and down its near face.
  const parcel = mk("g", {}, g), box = solid(parcel), strap = mk("path", { class: "nf" }, parcel);
  const px = spring(REST), pz = tween(0);
  let drawn = "", at = null;

  function drawLintel(gt, now) {
    const z = tval(gt.lz, now);
    if (z === gt.drawn) return;
    gt.drawn = z;
    put(gt.lin, prism(P, front, gt.lr, gt.li, z, z + LT));
    gt.dots.forEach((el, d) => place(el, P(gt.gx, BW / 2 + (d - gt.k / 2) * 4, z + LT)));
  }

  function drawParcel(now) {
    const x = px.x, z = Math.max(0, tval(pz, now)), key = x.toFixed(2) + "," + z.toFixed(2);
    if (key === drawn) return;
    drawn = key;
    const [ring, inner] = rings(x - CW / 2, CY0, x + CW / 2, CY1, 2.2, 1);
    put(box, prism(P, front, ring, inner, z, z + CH));
    strap.setAttribute("d", seg(P(x, CY0, z + CH), P(x, CY1, z + CH)) + seg(P(x, CY1, z + CH), P(x, CY1, z + 1)));
    // depth: the parcel goes after the last piece whose key is below its own
    const mine = x + (CY0 + CY1) / 2;
    let after = belt;
    for (const p of pieces) if (p.key < mine) after = p.el;
    if (at !== after) { at = after; after.after(parcel); }
  }

  let act = -2;
  /** Bright goes to the gate holding the parcel's target, or to the parcel between gates and at rest. */
  function choose(over) {
    const k = over ? gateAt(px.t) : -1, now = performance.now();
    read.textContent = over ? stageOf(px.t) : "rest";
    if (k === act) return;
    act = k;
    tset(pz, k >= 0 ? LIFT : 0, now, 0);
    gates.forEach((gt, i) => {
      tset(gt.lz, i === k ? LIFT + CH + 2 : GH, now, 0);
      gt.sils.forEach((s) => s.classList.toggle("hi", i === k));
      gt.dots.forEach((d) => { d.classList.toggle("off", i !== k); });
    });
    box.sil.classList.toggle("hi", k < 0);
  }

  const B = register(stage, (dt, now) => {
    let moving = stepS(px, dt) || !tdone(pz, now);
    for (const gt of gates) { drawLintel(gt, now); if (!tdone(gt.lz, now)) moving = true; }
    drawParcel(now);
    return moving;
  });
  bag.add(B.unregister);

  function retarget(over) {
    px.t = over ? clamp(over[0], X0, X1) : REST;
    choose(!!over);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => retarget(unproj(C, p[0], p[1], 0)),
    leave: () => retarget(null),
  }));
  bag.add(() => svg.replaceChildren());
  choose(false);
  const t0 = performance.now();
  gates.forEach((gt) => drawLintel(gt, t0));
  drawParcel(t0);

  return {
    set: (v) => {
      LIFT = v;
      if (act >= 0) { const now = performance.now(); tset(pz, LIFT, now, 0); tset(gates[act].lz, LIFT + CH + 2, now, 0); B.wake(); }
    },
    destroy: bag.dispose,
  };
}

hairline({
  name: "release-gate",
  means: "A parcel rides a belt through three test gates: manual, API and end to end. The gate holding it closes on it.",
  rules: [1, 4, 5, 8],
  range: [0, 8, 13],
  tour: [[135, 150], [202, 184], [270, 217], null],
  mount,
});
