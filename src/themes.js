import "@fontsource/lora/latin-700.css";
import "@fontsource/lora/vietnamese-700.css";
import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import { picture } from "./art";
import "./themes.css";
const layouts = ["a", "b", "c", "d"];
const query = new URLSearchParams(location.search);
const theme = layouts.includes(query.get("ui")) ? query.get("ui") : "a";
document.body.classList.add(theme);
export function illustrate() {
  const $ = (s) => document.querySelector(s);
  for (const el of document.querySelectorAll("nav button,#pins button")) {
    const name = el.textContent;
    el.innerHTML =
      (theme === "b"
        ? el.querySelector("svg").outerHTML
        : picture(el.dataset.go || el.id)) +
      "<span>" +
      name +
      "</span>";
  }
  $("#title").innerHTML =
    "<b>Làng An Bình</b><small>ĐỒNG BẰNG SÔNG CỬU LONG</small>";
  if (theme === "b" || theme === "c") $("#right").prepend($("#title"));
  if (theme === "d") $("#title").insertAdjacentHTML("afterbegin", "<i>❖</i>");
}
