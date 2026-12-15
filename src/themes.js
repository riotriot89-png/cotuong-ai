import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import { picture } from "./art";
import "./themes.css";
export function illustrate() {
  for (const el of document.querySelectorAll("nav button,#pins button")) {
    el.innerHTML =
      picture(el.dataset.go || el.id) + "<span>" + el.textContent + "</span>";
  }
  document.querySelector("#right").prepend(document.querySelector("#title"));
}
