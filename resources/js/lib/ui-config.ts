export const theme = {
  colors: {
    primary: '#6330d4',
    primaryHover: '#5424c3',
    primaryLight: '#f2edfb',
    primaryLighter: '#f8f7fb',
    surface: '#fcfbfe',
    white: '#ffffff',
    border: '#eae7ef',
    borderLight: '#f0eef4',
    text: '#211b34',
    textSecondary: '#777286',
    textMuted: '#888395',
    textLabel: '#7148bf',
    textSubtle: '#9993a4',
    danger: '#dc2626',
    dangerHover: '#b91c1c',
    dangerLight: '#fef2f2',
    success: '#16a34a',
    successLight: '#f0fdf4',
  },
} as const;

export type Theme = typeof theme;
