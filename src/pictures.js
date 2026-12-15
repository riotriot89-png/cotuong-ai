import { goods } from "../shared/trade";
import { crops } from "../shared/rice";
const paths = {
  market: "hud/market",
  exchange: "cart",
  dock: "boat",
  kitchen: "kitchen",
  pen: "cow",
  fishing: "goods/fish",
  home: "hud/home",
  field: "hud/field",
  enter: "hud/home",
  village: "hud/market",
  brush: "hud/field",
  feed: "hud/feed",
  wait: "hud/field",
};
export const img = (id) =>
  `<img draggable="false" alt="" src="/${paths[id] || (goods[id] || id === "seed" || id === "coins" ? "goods/" : "hud/") + id}.webp">`;
export function pictureButton(key, command, id, label) {
  return `<button data-${key}="${command}" title="${label}" aria-label="${label}">${img(id)}</button>`;
}
export function seedTray(p, multi = false) {
  return (
    '<div class="seedtray">' +
    Object.entries(crops)
      .map(([k, c]) => {
        const seed = k === "paddy";
        const missing = seed ? !p.items.seed : p.money < c.cost;
        const action = multi
          ? 'data-plan="task-' + k + '"'
          : 'data-act="sow:' + k + '"';
        return `<button ${action} ${missing ? "disabled" : ""} title="${c.name} · ${c.ms / 1000}s · ${c.yield} kg">${img(k)}<b>${c.name}</b><span>${seed ? img("seed") + "×1" : img("coins") + c.cost.toLocaleString("vi-VN")}</span><small>◷ ${c.ms / 1000}s · ${c.yield}kg</small></button>`;
      })
      .join("") +
    "</div>"
  );
}
export function recipe(inputs, output, n, seconds, p) {
  return `<div class="recipe">${Object.entries(inputs)
    .map(
      ([k, v]) =>
        `<span class="${(p.items[k] || 0) < v ? "short" : ""}" title="${goods[k][0]}">${img(k)}${p.items[k] || 0}/${v}</span>`,
    )
    .join(
      "+",
    )}${Object.keys(inputs).length ? "➜" : ""}<span>${img(output)}×${n}</span><b>◷ ${seconds}s</b></div>`;
}
