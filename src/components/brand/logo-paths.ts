/**
 * BlAZE. The capitals come from Anybody Black (SIL Open Font Licence); the
 * lowercase "l" is a flame drawn for this logo. The baseline is y = 0.
 */
export const LOGO = {
  viewBox: "-6 -986 3675 998",
  letters: [
    "M51 0H570Q732 0 776 -54Q821 -107 821 -191Q821 -267 772 -308Q724 -350 659 -353Q725 -356 761 -400Q796 -444 796 -509Q796 -576 750 -625Q703 -675 543 -675H51ZM301 -165V-279H514Q553 -279 562 -266Q571 -252 571 -221Q571 -190 562 -177Q553 -165 514 -165ZM301 -420V-511H493Q525 -511 534 -501Q543 -490 543 -468Q543 -445 534 -432Q525 -420 493 -420Z",
    "M1034 -974C1041 -810 1207 -665 1207 -386C1207 -145 1135 0 1048 0C947 0 889 -135 889 -289C889 -453 978 -521 970 -685C1012 -665 1024 -733 1034 -974ZM1055 -415C1059 -328 1113 -280 1113 -183C1113 -106 1087 -68 1049 -68C1007 -68 985 -111 985 -169C985 -241 1043 -289 1055 -415Z",
    "M1257 0H1516L1563 -139H1831L1878 0H2137L1867 -676H1527ZM1615 -297 1697 -540H1699L1781 -297Z",
    "M2200 0H2882V-165H2488L2876 -510V-675H2208V-511H2588L2200 -171Z",
    "M2974 0H3626V-165H3224V-261H3590V-417H3224V-510H3626V-675H2974Z"
  ],
  flame: 1,
} as const;

/** The same shapes as a CSS mask, so real fire can burn inside the letters. */
export const logoMask = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.viewBox}" fill-rule="evenodd">${LOGO.letters.map((d) => `<path d="${d}"/>`).join("")}</svg>`,
)}")`;
