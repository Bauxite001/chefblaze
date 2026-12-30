/**
 * What gets thrown out of the pan. x and y are where each piece hangs in the air,
 * as a share of the stage from the centre of the pan; depth sets size order and
 * how strongly it follows the mouse.
 */
export const TOSS = [
  { name: "tatashe", x: -0.3, y: -0.46, size: 0.17, depth: 0.7, rot: -16 },
  { name: "tomato-calyx", x: 0.26, y: -0.4, size: 0.16, depth: 0.8, rot: 14 },
  { name: "ata-rodo-yellow", x: -0.13, y: -0.62, size: 0.085, depth: 0.4, rot: 22 },
  { name: "onion", x: 0.09, y: -0.55, size: 0.14, depth: 0.55, rot: -20 },
  { name: "ata-rodo-red", x: 0.42, y: -0.55, size: 0.095, depth: 0.5, rot: 30 },
  { name: "tatashe-long", x: -0.46, y: -0.3, size: 0.21, depth: 0.9, rot: 48 },
  { name: "garlic", x: -0.03, y: -0.36, size: 0.095, depth: 0.6, rot: 12 },
  { name: "tomato-heart", x: -0.19, y: -0.27, size: 0.13, depth: 1, rot: -8 },
  { name: "ata-rodo-yellow", x: 0.4, y: -0.24, size: 0.09, depth: 1, rot: -30 },
] as const;
