import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import { img } from "./pictures";
import "./themes.css";
export function illustrate() {
  for (const el of document.querySelectorAll("nav button,#pins button")) {
    el.title ||= el.textContent;
    el.setAttribute("aria-label", el.textContent);
    el.innerHTML = img(el.dataset.go || el.id);
  }
  document.querySelector("#right").prepend(document.querySelector("#title"));
}
