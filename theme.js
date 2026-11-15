// Shared theme setup. Load synchronously right after the Tailwind CDN script so the
// palette is configured and the theme class is set before first paint (no flash).
(function () {
    const STORAGE_KEY = 'hm-theme';
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    function storedTheme() {
        try { return localStorage.getItem(STORAGE_KEY); } catch (err) { return null; }
    }

    function apply(theme) {
        root.classList.toggle('dark', theme === 'dark');
        root.classList.toggle('light', theme !== 'dark');
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = theme === 'dark' ? '#0d0b1e' : '#f6f5fc';
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            btn.setAttribute('aria-pressed', String(theme === 'dark'));
            btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
            btn.title = btn.getAttribute('aria-label');
        });
    }

    function current() {
        return storedTheme() || (media.matches ? 'dark' : 'light');
    }

    apply(current());

    // Follow the OS setting until the visitor picks a theme explicitly.
    media.addEventListener('change', () => { if (!storedTheme()) apply(current()); });
    document.addEventListener('DOMContentLoaded', () => apply(current()));

    window.toggleTheme = function () {
        const next = root.classList.contains('dark') ? 'light' : 'dark';
        try { localStorage.setItem(STORAGE_KEY, next); } catch (err) { /* private mode */ }
        root.classList.add('theme-transition');
        apply(next);
        setTimeout(() => root.classList.remove('theme-transition'), 350);
    };

    // Neutral and accent shades read from CSS variables (theme.css) so every existing
    // utility class (text-slate-300, bg-slate-950/80, text-emerald-400 ...) adapts per theme.
    const v = name => `rgb(var(--${name}) / <alpha-value>)`;
    const shades = (color, list) => Object.fromEntries(list.map(s => [s, v(`${color}-${s}`)]));

    tailwind.config = {
        darkMode: 'class',
        theme: {
            extend: {
                colors: {
                    white: v('white'),
                    ink: '#0d0b1e',
                    onaccent: '#ffffff',
                    slate: shades('slate', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
                    brand: shades('brand', [300, 400, 500]),
                    accent: shades('accent', [300, 400, 500]),
                    emerald: shades('emerald', [300, 400]),
                    teal: shades('teal', [300, 400]),
                    cyan: shades('cyan', [300, 400]),
                    amber: shades('amber', [300, 400]),
                    violet: shades('violet', [300, 400]),
                    purple: shades('purple', [400]),
                    indigo: shades('indigo', [400]),
                    blue: shades('blue', [400]),
                    red: shades('red', [300, 400])
                }
            }
        }
    };
})();
