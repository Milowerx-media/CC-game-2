// Sharper copies of the smaller drawings, twice the size: assets/hi/<name>.webp (made by tools/make_hires.py, run with Real-ESRGAN).
// Computers use them. Phones keep the smaller ones: the difference can't be seen on a phone, and they save memory and data.
import { HI_ART, HI_3 } from "./hiart.js?v=549";
const phone = typeof window === "undefined" || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700);
export function hiSrc(src) { const [path, v] = src.split("?"); return !phone && HI_ART.has(path) ? `${path.replace(/^assets\//, "assets/hi/").replace(/\.\w+$/, ".webp")}?${v || ""}` : src; }
// A picture that swaps in its own sharper copy. img.q = how many times bigger than the numbers in the code it really is.
export function hiPic(src) { const i = new Image(), big = hiSrc(src); if (big !== src) { i.q = HI_3.has(src.split("?")[0]) ? 3 : 2; i.onerror = () => { i.onerror = null; i.q = 1; i.src = src; }; } i.src = big; return i; }
// One cell of a sheet, in the picture's real pixels
export const hiCell = (img, x, y, w, h) => { const q = img.q || 1; return [x * q, y * q, w * q, h * q]; };
