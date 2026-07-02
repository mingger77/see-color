import { colorData, rgbToHsl } from './colors.js';

const hueGroups = [
  { name: 'Reds', range: [0, 10], altRange: [345, 360] },
  { name: 'Oranges', range: [11, 35], altRange: null },
  { name: 'Yellows', range: [36, 65], altRange: null },
  { name: 'Greens', range: [66, 165], altRange: null },
  { name: 'Cyans', range: [166, 200], altRange: null },
  { name: 'Blues', range: [201, 260], altRange: null },
  { name: 'Purples', range: [261, 290], altRange: null },
  { name: 'Magentas', range: [291, 330], altRange: null },
  { name: 'Pinks', range: [331, 344], altRange: null },
];

const CHROMA_THRESHOLD = 0.04;

function isNeutralColor(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  return delta / 255 < CHROMA_THRESHOLD;
}

function getHueGroup(h, s, r, g, b) {
  if (isNeutralColor(r, g, b)) return 'Neutrals';

  for (const group of hueGroups) {
    if (h >= group.range[0] && h <= group.range[1]) return group.name;
    if (group.altRange && h >= group.altRange[0] && h <= group.altRange[1]) return group.name;
  }

  return 'Neutrals';
}

export function getGroupedColors() {
  const enriched = colorData.map((c) => {
    const hsl = rgbToHsl(c.rgb.r, c.rgb.g, c.rgb.b);
    const group = getHueGroup(hsl.h, hsl.s, c.rgb.r, c.rgb.g, c.rgb.b);
    return { ...c, hsl, group };
  });

  const groups = new Map();

  for (const c of enriched) {
    if (!groups.has(c.group)) {
      groups.set(c.group, []);
    }
    groups.get(c.group).push(c);
  }

  for (const [name, colors] of groups) {
    colors.sort((a, b) => a.hsl.l - b.hsl.l);
  }

  const groupOrder = [
    'Reds', 'Oranges', 'Yellows', 'Greens', 'Cyans',
    'Blues', 'Purples', 'Magentas', 'Pinks', 'Neutrals',
  ];

  return groupOrder
    .filter((name) => groups.has(name))
    .map((name) => ({
      groupName: name,
      colors: groups.get(name),
    }));
}
