const drawings = {
  info: '<circle cx="12" cy="12" r="9.25"/><path d="M12 11v5m0-9v.35"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 4a1.6 1.6 0 0 1 2.5-1.35L21 10.7a1.54 1.54 0 0 1 0 2.6l-13.5 8A1.6 1.6 0 0 1 5 20Z"/>',
  network:
    '<path d="m6 7 5 4m6-6-3.5 5M5 17l5-3m8 4-4-4"/><circle cx="5" cy="6" r="2.3"/><circle cx="18" cy="4.5" r="2.3"/><circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="18" r="2.3"/><circle cx="18.5" cy="19" r="2.3"/>',
  ruler:
    '<path d="m3 15 12-12a1.5 1.5 0 0 1 2 0l4 4a1.5 1.5 0 0 1 0 2L9 21a1.5 1.5 0 0 1-2 0l-4-4a1.5 1.5 0 0 1 0-2ZM6 12l2.4 2.4M9 9l1.4 1.4M12 6l2.4 2.4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
  fit: '<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  mute: '<path d="M11 4 5.5 9H2.8v6h2.7l5.5 5zm5 5.5 5 5m0-5-5 5"/>',
  playing: '<path d="M11 4 5.5 9H2.8v6h2.7l5.5 5zm4.5 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  hand: '<path d="M8 11V5a1.5 1.5 0 1 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7c0 4-2 7-7 7-3 0-4.5-1-6-3l-4.5-7C1.6 10 4 8.6 5.4 10L8 13Z"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  pointer: '<path d="M4 3 21 11l-7 2-3 7Z"/>',
}
export const icon = (i) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  drawings[i] +
  '</svg>'
document.querySelectorAll('i[data-i]').forEach((el) => (el.outerHTML = icon(el.dataset.i)))
