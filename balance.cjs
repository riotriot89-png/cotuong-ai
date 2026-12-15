// Run with node balance.cjs. No network, saves or player data.
const D = require("./rules");
let seed = 719;
const rng = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (const [lv, level] of [
  [0, 0],
  [6, 10],
  [10, 30],
]) {
  const players = D.paths.map((_, path) => ({
    ...D.fresh("Test", path, 0),
    lv,
    gear: Array(4).fill(level),
  }));
  const s = D.info(players[0]);
  console.log(
    D.realms[lv],
    level,
    s.hourly / 20,
    "stones/h",
    Math.ceil(s.need / D.hunt(players[0], D.gates.indexOf(lv), 0).xp),
    "wins at daily bonus rate",
    s.chance,
    "% base",
  );
  for (const p of players) {
    console.log(
      D.paths[p.path],
      players.map((q) => {
        let wins = 0;
        for (let i = 0; i < 10000; i++) wins += D.fight(p, q, rng).win;
        return (wins / 100).toFixed(1);
      }),
    );
  }
}
for (const kind of ["frame", "title", "mount", "pet", "aura", "skin"]) {
  const costs = D.goods.filter((g) => g[4] === kind).map((g) => g[2]);
  console.log(kind, costs.length, Math.min(...costs), Math.max(...costs));
}
