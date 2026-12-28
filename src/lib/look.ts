/** How the site looks: always light, always dark, or whatever the device is set to. */
export type Look = "system" | "light" | "dark";

export const LOOKS: { id: Look; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

const KEY = "zwyp-look";
const EVENT = "zwyp-look";

/**
 * Runs in <head> before anything shows, so a page never flashes the wrong
 * theme, and stays for the visit: it follows the device's own setting, the
 * choice below, and a choice made in another tab. The two colours are --color-card.
 */
export const LOOK_SCRIPT = `(function(){
var root=document.documentElement,dark=matchMedia("(prefers-color-scheme: dark)"),picked;
function wear(event){
if(event&&event.type==="${EVENT}")picked=event.detail;
var look=picked;
try{look=localStorage.getItem("${KEY}")||picked}catch(e){}
var on=look==="dark"||(look!=="light"&&dark.matches);
root.setAttribute("data-theme",on?"dark":"light");
var bar=document.querySelector('meta[name="theme-color"]');
if(bar)bar.setAttribute("content",on?"#211a30":"#ffffff");
}
wear();
if(dark.addEventListener)dark.addEventListener("change",wear);
addEventListener("storage",wear);
addEventListener("${EVENT}",wear);
})()`;

/** Kept for this visit when the browser won't store anything. */
let unsaved: Look = "system";

export function readLook(): Look {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  return unsaved;
}

export function chooseLook(look: Look) {
  unsaved = look;
  try {
    if (look === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, look);
    unsaved = "system";
  } catch {
    // See readLook.
  }
  dispatchEvent(new CustomEvent(EVENT, { detail: look }));
}

export function onLookChange(changed: () => void) {
  addEventListener(EVENT, changed);
  addEventListener("storage", changed);
  return () => {
    removeEventListener(EVENT, changed);
    removeEventListener("storage", changed);
  };
}
