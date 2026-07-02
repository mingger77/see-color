import { getGroupedColors } from './grouping.js';
import { rgbToHsl } from './colors.js';

/* --- State --- */
let selectedColor = null;
let groupedData = [];
let collapsedGroups = new Set();

/* --- DOM refs --- */
const colorListEl = document.getElementById('colorList');
const colorSquare = document.getElementById('colorSquare');
const colorName = document.getElementById('colorName');
const hexValue = document.getElementById('hexValue');
const rgbValue = document.getElementById('rgbValue');
const hslValue = document.getElementById('hslValue');
const copyBtn = document.getElementById('copyBtn');
const searchInput = document.getElementById('searchInput');

let copyTimeout = null;

/* --- Render --- */
function renderColorList(data) {
  groupedData = data;
  colorListEl.innerHTML = '';

  for (const group of data) {
    const groupEl = document.createElement('div');
    groupEl.className = 'color-group';
    groupEl.dataset.groupName = group.groupName;

    /* header */
    const header = document.createElement('div');
    header.className = 'group-header';
    const isCollapsed = collapsedGroups.has(group.groupName);
    header.innerHTML = `
      <span class="toggle-icon ${isCollapsed ? 'collapsed' : ''}">▼</span>
      ${group.groupName}
      <span class="group-count">${group.colors.length}</span>
    `;
    header.addEventListener('click', () => toggleGroup(group.groupName));

    /* items container */
    const itemsContainer = document.createElement('div');
    itemsContainer.className = 'group-items';
    itemsContainer.style.display = isCollapsed ? 'none' : '';

    for (const color of group.colors) {
      const item = document.createElement('div');
      item.className = 'color-item';
      item.dataset.colorName = color.name;

      item.innerHTML = `
        <span class="color-swatch" style="background:${color.hex}"></span>
        <span class="color-item-name">${color.name}</span>
        <span class="color-item-hex">${color.hex}</span>
      `;

      item.addEventListener('click', () => selectColor(color));
      itemsContainer.appendChild(item);
    }

    groupEl.appendChild(header);
    groupEl.appendChild(itemsContainer);
    colorListEl.appendChild(groupEl);
  }
}

function toggleGroup(groupName) {
  if (collapsedGroups.has(groupName)) {
    collapsedGroups.delete(groupName);
  } else {
    collapsedGroups.add(groupName);
  }

  const el = colorListEl.querySelector(`[data-group-name="${groupName}"]`);
  if (!el) return;

  const header = el.querySelector('.group-header');
  const toggleIcon = header.querySelector('.toggle-icon');
  const items = el.querySelector('.group-items');

  const isCollapsed = collapsedGroups.has(groupName);
  items.style.display = isCollapsed ? 'none' : '';
  toggleIcon.classList.toggle('collapsed', isCollapsed);
}

/* --- Select --- */
function selectColor(color) {
  selectedColor = color;

  /* update right panel */
  colorSquare.style.backgroundColor = color.hex;
  colorSquare.innerHTML = '';
  colorName.textContent = color.name;
  hexValue.textContent = color.hex;
  rgbValue.textContent = `${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}`;
  hslValue.textContent = `${color.hsl.h}°, ${color.hsl.s}%, ${color.hsl.l}%`;

  /* update selection highlight */
  document.querySelectorAll('.color-item.selected').forEach((el) => {
    el.classList.remove('selected');
  });

  const item = colorListEl.querySelector(`[data-color-name="${color.name}"]`);
  if (item) {
    item.classList.add('selected');
    item.scrollIntoView({ block: 'nearest' });
  }
}

/* --- Filter / Search --- */
function filterColors(query) {
  const q = query.toLowerCase().trim();

  for (const groupEl of colorListEl.querySelectorAll('.color-group')) {
    const groupName = groupEl.dataset.groupName;
    const group = groupedData.find((g) => g.groupName === groupName);
    if (!group) continue;

    const items = groupEl.querySelectorAll('.color-item');
    let visibleCount = 0;

    for (const item of items) {
      const name = item.dataset.colorName;
      const color = group.colors.find((c) => c.name === name);
      if (!color) continue;

      const match = !q ||
        color.name.toLowerCase().includes(q) ||
        color.hex.toLowerCase().includes(q);

      item.style.display = match ? '' : 'none';
      if (match) visibleCount++;
    }

    /* hide empty groups when searching */
    const allHidden = q !== '' && visibleCount === 0;
    groupEl.style.display = allHidden ? 'none' : '';
  }
}

/* --- Copy --- */
function copyHex() {
  if (!selectedColor) return;

  navigator.clipboard.writeText(selectedColor.hex).then(() => {
    copyBtn.textContent = '已复制';
    copyBtn.classList.add('copied');
    clearTimeout(copyTimeout);
    copyTimeout = setTimeout(() => {
      copyBtn.textContent = '复制';
      copyBtn.classList.remove('copied');
    }, 1500);
  }).catch(() => {
    /* clipboard not available, ignore */
  });
}

/* --- Help Modal --- */
const helpModal = document.getElementById('helpModal');
const helpBtn = document.getElementById('helpBtn');
const modalClose = document.getElementById('modalClose');

function openHelp() {
  helpModal.classList.add('open');
}

function closeHelp() {
  helpModal.classList.remove('open');
}

/* --- Theme Toggle --- */
const themeBtn = document.getElementById('themeBtn');

function setTheme(isDark) {
  document.body.classList.toggle('dark-mode', isDark);
  themeBtn.textContent = isDark ? '明色' : '暗色';
  localStorage.setItem('see-color-theme', isDark ? 'dark' : 'light');
}

function toggleTheme() {
  const isDark = !document.body.classList.contains('dark-mode');
  setTheme(isDark);
}

/* --- Color Editor --- */
const editorToggle = document.getElementById('editorToggle');
const editorBody = document.getElementById('editorBody');
const hexInput = document.getElementById('hexInput');
const rgbInput = document.getElementById('rgbInput');
const hslInput = document.getElementById('hslInput');

function parseHex(str) {
  const clean = str.replace('#', '').trim();
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function parseRgb(str) {
  const cleaned = str.replace(/rgb\s*\(|\)/gi, '').trim();
  const parts = cleaned.split(',').map(s => parseInt(s.trim(), 10));
  if (parts.length === 3 && parts.every(n => !isNaN(n) && n >= 0 && n <= 255)) {
    return { r: parts[0], g: parts[1], b: parts[2] };
  }
  return null;
}

function parseHsl(str) {
  const cleaned = str.replace(/hsl\s*\(|\)|%/gi, '').trim();
  const parts = cleaned.split(',').map(s => parseInt(s.trim(), 10));
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2]) &&
      parts[0] >= 0 && parts[0] <= 360 && parts[1] >= 0 && parts[1] <= 100 && parts[2] >= 0 && parts[2] <= 100) {
    const hsl = { h: parts[0], s: parts[1], l: parts[2] };
    const rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
    return { ...rgb, hsl };
  }
  return null;
}

function hslToRgb(h, s, l) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  };
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
}

function applyCustomColor(rgb, customHsl) {
  if (!rgb) return;
  const { r, g, b } = rgb;
  const hsl = customHsl || rgbToHsl(r, g, b);
  const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  selectColor({
    name: '自定义颜色',
    hex,
    rgb: { r, g, b },
    hsl,
    group: '',
  });
}

function clearEditorErrors() {
  hexInput.classList.remove('error');
  rgbInput.classList.remove('error');
  hslInput.classList.remove('error');
}

function onEditorInput() {
  clearEditorErrors();
  const hex = parseHex(hexInput.value);
  if (hex) return applyCustomColor(hex);

  const rgb = parseRgb(rgbInput.value);
  if (rgb) return applyCustomColor(rgb);

  const hsl = parseHsl(hslInput.value);
  if (hsl) {
    return applyCustomColor({ r: hsl.r, g: hsl.g, b: hsl.b }, { h: hsl.hsl.h, s: hsl.hsl.s, l: hsl.hsl.l });
  }

  /* mark fields with input but invalid */
  if (hexInput.value.trim()) hexInput.classList.add('error');
  if (rgbInput.value.trim()) rgbInput.classList.add('error');
  if (hslInput.value.trim()) hslInput.classList.add('error');
}

/* --- Init --- */
export function initUI() {
  const data = getGroupedColors();
  renderColorList(data);

  /* select first color */
  if (data.length > 0 && data[0].colors.length > 0) {
    selectColor(data[0].colors[0]);
  }

  /* search */
  searchInput.addEventListener('input', (e) => filterColors(e.target.value));

  /* copy */
  copyBtn.addEventListener('click', copyHex);

  /* help modal */
  helpBtn.addEventListener('click', openHelp);
  modalClose.addEventListener('click', closeHelp);
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) closeHelp();
  });

  /* theme toggle */
  const savedTheme = localStorage.getItem('see-color-theme');
  if (savedTheme === 'dark') setTheme(true);
  themeBtn.addEventListener('click', toggleTheme);

  /* color editor */
  editorToggle.addEventListener('click', () => {
    editorBody.classList.toggle('open');
    editorToggle.textContent = editorBody.classList.contains('open') ? '收起编辑' : 'See more color';
  });
  hexInput.addEventListener('input', onEditorInput);
  rgbInput.addEventListener('input', onEditorInput);
  hslInput.addEventListener('input', onEditorInput);
}
