import { makeColors } from './make-colors.js'

const lightGit = { added: '#8fd6a6', removed: '#f5a08e', modified: '#ecc96f', merged: '#c9bbf2', closed: '#f5a08e', conflicting: '#f0b07a', draft: '#c0d0d2' }
const darkGit = { added: '#1b5a30', removed: '#8f1f16', modified: '#6b4506', merged: '#50357c', closed: '#8f1f16', conflicting: '#7a350a' }

export const pondNight = makeColors({
  label: 'Koi pond night',
  only: 'dark',
  roles: { accent: '#e0a552', danger: '#ee7f68', success: '#7fc99a', warning: '#e8c25a', pro: '#b7a5ea' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a202b',
        'surface-1': '#0e2733',
        'surface-2': '#112b38',
        'surface-3': '#15303d',
        'text-primary': '#f3f0e4',
        'text-secondary': '#dbe2dc',
        'text-muted': '#b0c4c6',
      },
    },
    git: lightGit,
  },
})

export const pondSpring = makeColors({
  label: 'Koi pond spring',
  only: 'light',
  // The app paints side panels in the code theme's color, so name one that has none.
  codeTheme: { light: 'claude-light' },
  roles: { accent: '#a63a60', danger: '#b3261e', success: '#2f7a4a', warning: '#a0660f', pro: '#5b4b9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f1e2e5',
        'surface-1': '#fbf1f2',
        'surface-2': '#fbf1f2',
        'text-primary': '#3a1b29',
        'text-secondary': '#4a2636',
        'text-muted': '#65434f',
      },
    },
    git: { ...darkGit, draft: '#65434f' },
  },
})

export const pondAutumn = makeColors({
  label: 'Koi pond autumn',
  only: 'light',
  // The app paints side panels in the code theme's color, so name one that has none.
  codeTheme: { light: 'claude-light' },
  roles: { accent: '#9c3515', danger: '#a3201a', success: '#3f6b2a', warning: '#8a5208', pro: '#5b4391' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f3dfbc',
        'surface-1': '#faecd3',
        'surface-2': '#faecd3',
        'text-primary': '#2f170a',
        'text-secondary': '#3d2010',
        'text-muted': '#55351f',
      },
    },
    git: { ...darkGit, added: '#17502a', removed: '#851a12', closed: '#851a12', modified: '#5f3c04', conflicting: '#6e2f08', draft: '#55351f' },
  },
})

export const pondRain = makeColors({
  label: 'Koi pond rain',
  only: 'dark',
  roles: { accent: '#7fc4cf', danger: '#f0917c', success: '#94d3a2', warning: '#e8c766', pro: '#c0b2ee' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#11282f',
        'surface-1': '#152d35',
        'surface-2': '#19323a',
        'surface-3': '#1d3841',
        'text-primary': '#f5faf8',
        'text-secondary': '#e2ecec',
        'text-muted': '#c6d6d8',
      },
    },
    git: lightGit,
  },
})

export const pondWinter = makeColors({
  label: 'Koi pond winter',
  only: 'light',
  // The app paints side panels in the code theme's color, so name one that has none.
  codeTheme: { light: 'claude-light' },
  roles: { accent: '#1f6a96', danger: '#b3261e', success: '#2f7a4a', warning: '#9a620f', pro: '#5b4b9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#d9e8f1',
        'surface-1': '#eaf3f9',
        'surface-2': '#eaf3f9',
        'text-primary': '#122a3f',
        'text-secondary': '#1c3a52',
        'text-muted': '#36566d',
      },
    },
    git: { ...darkGit, draft: '#36566d' },
  },
})
