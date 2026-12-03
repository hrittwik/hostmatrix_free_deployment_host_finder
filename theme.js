'use strict';

const preferredTheme = matchMedia('(prefers-color-scheme: dark)');
let savedTheme;
try { savedTheme = localStorage.getItem('hm-theme'); } catch {}

function applyTheme() {
  const theme = savedTheme || (preferredTheme.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  const button = document.getElementById('theme');
  if (!button) return;
  const next = theme === 'dark' ? 'light' : 'dark';
  button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  button.textContent = theme === 'dark' ? '☀' : '☾';
}

document.documentElement.dataset.theme = savedTheme || (preferredTheme.matches ? 'dark' : 'light');
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  document.getElementById('theme')?.addEventListener('click', () => {
    savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hm-theme', savedTheme); } catch {}
    applyTheme();
  });
});
preferredTheme.addEventListener('change', applyTheme);
