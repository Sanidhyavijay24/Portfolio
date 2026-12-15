/**
 * @file sectionHeader.ts
 * @description Builds the shared "[ 0N // NAME ]" section header row (styles in main.css).
 * @module frontend/scripts
 */

export function createSectionHeader(label: string, trailing?: HTMLElement): HTMLElement {
  const row = document.createElement('div');
  row.className = 'section-header-row';

  const tag = document.createElement('span');
  tag.className = 'section-header-tag';
  tag.textContent = `[ ${label} ]`;
  row.appendChild(tag);

  const line = document.createElement('div');
  line.className = 'section-header-line';
  row.appendChild(line);

  if (trailing) row.appendChild(trailing);
  return row;
}
