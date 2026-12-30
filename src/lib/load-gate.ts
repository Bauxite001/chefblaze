/** Before first paint, on every load and reload: show the burning logo, unless less motion was asked for. */
export const loadGate = `(function(){var d=document.documentElement;try{
var skip=location.pathname.indexOf("/admin")===0||matchMedia("(prefers-reduced-motion: reduce)").matches;
d.dataset.load=skip?"done":"on";
if(!skip&&!location.hash&&"scrollRestoration" in history)history.scrollRestoration="manual";
}catch(e){d.dataset.load="done"}})();`;
