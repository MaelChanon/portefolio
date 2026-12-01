import { defineConfig } from '@pandacss/dev';

/** A faint paper grain, laid over the light background only. */
const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E" +
  "%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E" +
  "%3CfeColorMatrix values='0 0 0 0 0.29 0 0 0 0 0.23 0 0 0 0 0.16 1 0 0 0 0'/%3E%3C/filter%3E" +
  "%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.09'/%3E%3C/svg%3E\")";

const canvasGradient = 'linear-gradient({colors.canvas.top}, {colors.canvas.bottom})';

export default defineConfig({
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
  preflight: true,
  include: ['./src/**/*.ts'],
  exclude: [],
  outdir: 'styled-system',
  // Only ship the preset tokens and keyframes the site actually uses.
  optimize: {
    removeUnusedTokens: true,
    removeUnusedKeyframes: true,
  },

  // The site is light by default; index.html sets data-theme="dark" when the visitor picked it.
  conditions: {
    extend: {
      dark: '[data-theme="dark"] &',
    },
  },

  theme: {
    extend: {
      // 300px and 1100px; with md (768px) and lg (1024px) the layout switches through the `<name>Down` conditions.
      breakpoints: {
        xs: '18.75rem',
        xl: '68.75rem',
      },
      tokens: {
        fonts: {
          body: { value: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },
        },
        colors: {
          github: { value: '#b663e9' },
          linkedin: { value: '#0e76a8' },
        },
      },
      // Light: linen paper, brown ink, navy accents. Dark: night blue with sand accents.
      semanticTokens: {
        colors: {
          canvas: {
            DEFAULT: { value: { base: '#f4eee4', _dark: '#0b1024' } },
            top: { value: { base: '#f8f3eb', _dark: '#553f3f2e' } },
            bottom: { value: { base: '#e8dcc8', _dark: '#0b1024' } },
          },
          fg: {
            DEFAULT: { value: { base: '#2b2520', _dark: 'rgba(255, 255, 255, 0.87)' } },
            strong: { value: { base: '#1f1a16', _dark: '#ffffff' } },
            muted: { value: { base: '#6b5e50', _dark: '#ffffff' } },
          },
          caret: { value: { base: 'rgba(43, 37, 32, 0.75)', _dark: 'rgba(255, 255, 255, 0.75)' } },
          accent: { value: { base: '#1f3a5f', _dark: '#dcc29a' } },
          highlight: { value: { base: '#bccde4', _dark: '#3f51b5' } },
          surface: {
            DEFAULT: { value: { base: 'rgba(255, 253, 249, 0.9)', _dark: '#36383c59' } },
            border: { value: { base: '#dccfbb', _dark: 'rgba(54, 56, 60, 0.91)' } },
          },
          panel: {
            DEFAULT: { value: { base: 'rgba(31, 58, 95, 0.06)', _dark: 'rgba(163, 126, 185, 0.1)' } },
            border: { value: { base: 'rgba(31, 58, 95, 0.18)', _dark: 'rgba(163, 126, 185, 0.16)' } },
          },
          shade: { value: { base: 'rgba(60, 45, 30, 0.12)', _dark: 'rgba(0, 0, 0, 0.1)' } },
          line: { value: { base: '#cdbfa9', _dark: '#bdbdbd' } },
          loader: { value: { base: '#c9b79c', _dark: '#2b3e59' } },
          // Soft embossed buttons: a gradient face lit from the top left.
          raised: {
            start: { value: { base: '#faf5ed', _dark: '#121010' } },
            end: { value: { base: '#e9dfcf', _dark: '#242424' } },
            shadow: { value: { base: '#d3c6b1', _dark: '#121010' } },
            light: { value: { base: '#ffffff', _dark: '#242424' } },
          },
        },
        shadows: {
          floating: { value: '0 4px 30px {colors.shade}' },
          raised: { value: '2px 2px 4px {colors.raised.shadow}, -2px -2px 4px {colors.raised.light}' },
          pressed: {
            value: 'inset 2px 2px 4px {colors.raised.shadow}, -2px -2px 4px {colors.raised.light}',
          },
        },
      },
      keyframes: {
        blink: {
          '0%': { borderRightColor: '{colors.caret}' },
          '100%': { borderRightColor: 'transparent' },
        },
        slideInLeft: {
          from: { transform: 'translateX(-50px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        slideInTop: {
          from: { transform: 'translateY(-50px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        slideInBottom: {
          from: { transform: 'translateY(50px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },

  globalCss: {
    ':root': {
      colorScheme: 'light',
      color: 'fg',
      backgroundColor: 'canvas',
      fontFamily: 'body',
      lineHeight: '1.5',
      fontWeight: '400',
      fontSynthesis: 'none',
      textRendering: 'optimizeLegibility',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
      scrollBehavior: 'smooth',
    },
    ':root[data-theme="dark"]': {
      colorScheme: 'dark',
    },
    body: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      backgroundImage: `${grain}, ${canvasGradient}`,
      backgroundAttachment: 'scroll, fixed',
    },
    '[data-theme="dark"] body': {
      backgroundImage: canvasGradient,
      backgroundAttachment: 'fixed',
    },
    '#app': {
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
    },
    a: {
      color: 'inherit',
    },
    '@media (prefers-reduced-motion: reduce)': {
      ':root': {
        scrollBehavior: 'auto',
      },
      '*, *::before, *::after': {
        animationDuration: '0.01ms !important',
        animationDelay: '0s !important',
        animationIterationCount: '1 !important',
        transitionDuration: '0.01ms !important',
      },
    },
  },
});
