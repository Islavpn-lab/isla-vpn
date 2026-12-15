import { myColors } from './colors';
import type { ThemeColorNames } from './types';

// Helper to enforce exact keys (TS 4.9+ recommended)
const defineTheme = <T extends ThemeColorNames>(t: T) => t;

// -- isla --
// Neutral dark base (#101010 / #1F1F1F / #2A2A2A / #383838) with white primary text (#FFFFFF),
// muted secondary text (#AFB2C2), and brand violet (#8A93C9 / #7D96F8) reserved strictly for accents.
export const islaThemeColors = defineTheme({
  background: myColors.isla.ink,
  surface: myColors.isla.surface,
  'on-background': myColors.isla.white,
  'colored-bg-light': myColors.isla.ink,
  'colored-bg-dark': myColors.isla.ink,
  'app-bg': myColors.isla.ink,
  'rate-icon': myColors.isla.accent,
  'rate-dialog-border': myColors.isla.divider,
  'rate-dialog-thanks': myColors.isla.accentBright,

  'app-bar': myColors.isla.ink,
  'on-app-bar': myColors.isla.white,
  'skeleton-loader': myColors.isla.raised,

  'navigation-drawer': myColors.isla.surface,
  'navigation-drawer-header': myColors.isla.surface,
  'navigation-drawer-version': myColors.isla.text2,

  'home-app-bar': myColors.isla.white,

  'home-bg-grad-1': myColors.isla.ink,
  'home-bg-grad-2': myColors.isla.ink,

  'connect-btn-disconnected-grad-1': myColors.isla.btnFill,
  'connect-btn-disconnected-grad-2': myColors.isla.btnFill,
  'connect-btn-connected': myColors.isla.raised,
  'on-connect-btn-disconnected': myColors.isla.white,
  'on-connect-btn-connected': myColors.isla.white,

  'count-down-normal': myColors.isla.accentBright,
  'count-down-alert': myColors.isla.accent,
  'count-down-warning': myColors.red['100'],

  'go-premium-btn': myColors.isla.raised,
  'on-go-premium-btn': myColors.isla.white,

  'promote-premium-border': myColors.isla.divider,
  'promote-premium-color-premium': myColors.isla.accentBright,
  'on-promote-premium-color-premium': myColors.isla.ink,
  'promote-premium-color-free': myColors.isla.accent,
  'on-promote-premium-color-free': myColors.isla.ink,
  'premium-features-icon': myColors.isla.accent,
  'premium-code-btn': myColors.isla.btnFill,
  'purchase-subscription-btn': myColors.isla.btnFill,
  'on-purchase-subscription-btn': myColors.isla.white,
  'activate-code-btn': myColors.isla.btnFill,
  'on-activate-code-btn': myColors.isla.white,

  'suppress-snackbar': myColors.isla.raised,
  'on-suppress-snackbar': myColors.isla.white,

  'update-snackbar-alert': myColors.isla.surface,
  'update-snackbar-warning': myColors.isla.raised,
  'btn-on-update-snackbar': myColors.isla.accentBright,

  'connection-speed': myColors.isla.white,
  'total-bandwidth': myColors.isla.text2,

  'expire-date-alert': myColors.isla.text2,
  'expire-date-warning': myColors.red['100'],

  'config-btn-bg': myColors.isla.surface,
  'on-config-btn-bg': myColors.isla.white,

  'active-server': myColors.isla.accentBright,
  'fastest-server': myColors.isla.accent,
  'active-server-chip': myColors.isla.btnFill,
  'on-active-server-chip': myColors.isla.white,

  'expansion-panels-collapsed': myColors.isla.surface,
  'active-profile-radio': myColors.isla.accentBright,
  'inactive-profile-radio': myColors.isla.text2,

  'config-card-bg': myColors.isla.surface,
  'zebra-on-config-card-bg': myColors.isla.raised,
  'config-card-on-expansion-panel': myColors.isla.surface,

  'dialog-light': myColors.isla.surface,
  'on-dialog-light': myColors.isla.white,
  'dialog-light-text': myColors.isla.white,

  'dialog-dark': myColors.isla.surface,
  'on-dialog-dark': myColors.isla.white,
  'dialog-dark-text': myColors.isla.text2,

  'grad-bg-container-bg': myColors.isla.ink,
  'tonal-icon-btn': myColors.isla.accent,
  'card-on-grad-bg': myColors.isla.surface,
  'on-card-on-grad-bg': myColors.isla.white,

  'general-dialog': myColors.isla.surface,
  'on-general-dialog': myColors.isla.white,
  'general-dialog-text': myColors.isla.text2,

  'dialog-alert': myColors.isla.surface,
  'on-dialog-alert': myColors.isla.white,
  'dialog-alert-text': myColors.isla.text2,
  'dialog-alert-btn': myColors.isla.accentBright,

  'sample-ip-filter-bg': myColors.isla.raised,
  'sample-ip-filter-text': myColors.isla.text2,

  'btn-style-1': myColors.isla.btnFill,
  'on-btn-style-1': myColors.isla.white,

  'btn-style-2': myColors.isla.raised,
  'on-btn-style-2': myColors.isla.white,

  'btn-style-3': myColors.isla.btnFill,
  'on-btn-style-3': myColors.isla.white,

  'btn-style-4': myColors.isla.accent,

  'btn-style-5': myColors.isla.raised,
  'on-btn-style-5': myColors.isla.white,

  'btn-style-6': myColors.isla.btnFill,
  'on-btn-style-6': myColors.isla.white,

  'btn-style-7': myColors.isla.white,

  'switch-btn': myColors.isla.accentBright,
  'connection-circle-border': myColors.isla.accentBright,
  'connection-circle-shine': myColors.isla.accentBright,

  active: myColors.isla.accentBright,
  'on-active': myColors.isla.ink,
  highlight: myColors.isla.accentBright,
  'enable-premium': myColors.isla.accentBright,
  'disable-premium': myColors.isla.text2,
  'good': myColors.isla.accentBright,
  'very-poor': myColors.yellow['200'],
  'learn-more': myColors.isla.surface,

  'disconnect-warning': myColors.isla.raised,
  'on-disconnect-warning': myColors.yellow['200'],

  'version-on-home-debug': myColors.isla.raised,
  'on-version-on-home-debug': myColors.isla.accentBright,

  info: myColors.isla.raised,
  'on-info': myColors.isla.text2,
  note: myColors.isla.raised,
  'on-note': myColors.isla.accent,
  'note-chip': myColors.isla.raised,
  error: myColors.red['50'],
  warning: myColors.isla.raised,
  'on-warning': myColors.orange['100'],

  'scroll-track': myColors.isla.ink,
  'scroll-thumb': myColors.isla.divider,
  'scroll-thumb-hover': myColors.isla.accent,
} as const satisfies ThemeColorNames);

// -- violet --
// Text keeps 4.5:1 (WCAG AA): dark over purple 200, where white is 3.5:1; and purple 150 for a key
// whose colour is also text over its own tint.
export const vhVioletThemeColors = defineTheme({
  background: myColors.purple['500'],
  surface: myColors.purple['500'],
  'on-background':'#ffffff',
  'colored-bg-light': myColors.purple['500'],
  'colored-bg-dark': myColors.purple['600'],
  'app-bg': myColors.purple['500'],
  'rate-icon': myColors.purple['200'],
  'rate-dialog-border': myColors.purple['200'],
  'rate-dialog-thanks': myColors.green['200'],

  'app-bar': myColors.purple['500'],
  'on-app-bar': '#ffffff',
  'skeleton-loader': myColors.purple['300'],

  'navigation-drawer': myColors.purple['400'],
  'navigation-drawer-header': myColors.purple['500'],
  'navigation-drawer-version': myColors.green['200'],

  'home-app-bar': '#ffffff',

  'home-bg-grad-1': myColors.purple['500'],
  'home-bg-grad-2': myColors.purple['500'],

  'connect-btn-disconnected-grad-1': myColors.cream['100'],
  'connect-btn-disconnected-grad-2': myColors.cream['100'],
  'connect-btn-connected': myColors.purple['200'],
  'on-connect-btn-disconnected': myColors.purple['300'],
  'on-connect-btn-connected': myColors.purple['500'],

  'count-down-normal': myColors.green['200'],
  'count-down-alert': myColors.cream['100'],
  'count-down-warning': myColors.red['100'],

  'go-premium-btn': myColors.cream['100'],
  'on-go-premium-btn': myColors.purple['500'],

  'promote-premium-border': myColors.purple['200'],
  'promote-premium-color-premium': myColors.green['200'],
  'on-promote-premium-color-premium': myColors.purple['600'],
  'promote-premium-color-free': myColors.purple['200'],
  'on-promote-premium-color-free': myColors.purple['500'],
  'premium-features-icon': myColors.purple['200'],
  'premium-code-btn': myColors.purple['200'],
  'purchase-subscription-btn': myColors.green['200'],
  'on-purchase-subscription-btn': myColors.purple['600'],
  'activate-code-btn': myColors.purple['200'],
  'on-activate-code-btn': myColors.purple['500'],

  'suppress-snackbar': myColors.cream['100'],
  'on-suppress-snackbar': myColors.gray['800'],

  'update-snackbar-alert': myColors.purple['200'],
  'update-snackbar-warning': myColors.cream['100'],
  'btn-on-update-snackbar': myColors.purple['500'],

  'connection-speed': myColors.purple['200'],
  'total-bandwidth': myColors.purple['200'],

  'expire-date-alert': myColors.purple['100'],
  'expire-date-warning': myColors.red['100'],

  'config-btn-bg': myColors.purple['500'],
  'on-config-btn-bg': myColors.cream['100'],

  'active-server': myColors.green['200'],
  'fastest-server': myColors.purple['200'],
  'active-server-chip': myColors.green['200'],
  'on-active-server-chip': myColors.purple['500'],

  'expansion-panels-collapsed': myColors.purple['400'],
  'active-profile-radio': myColors.green['300'],
  'inactive-profile-radio': myColors.gray['300'],

  'config-card-bg': myColors.purple['400'],
  'zebra-on-config-card-bg': myColors.purple['500'],
  'config-card-on-expansion-panel': myColors.purple['400'],

  'dialog-light': myColors.green['200'],
  'on-dialog-light': '#ffffff',
  'dialog-light-text': '#ffffff',

  'dialog-dark': myColors.purple['400'],
  'on-dialog-dark': myColors.cream['100'],
  'dialog-dark-text': '#ffffff',

  'grad-bg-container-bg': myColors.purple['600'],
  'tonal-icon-btn': myColors.purple['200'],
  'card-on-grad-bg': myColors.purple['300'],
  'on-card-on-grad-bg': '#ffffff',

  'general-dialog': myColors.purple['500'],
  'on-general-dialog': myColors.purple['200'],
  'general-dialog-text': myColors.gray['300'],

  'dialog-alert': myColors.cream['100'],
  'on-dialog-alert': myColors.purple['500'],
  'dialog-alert-text': myColors.gray['800'],
  'dialog-alert-btn': myColors.purple['500'],

  'sample-ip-filter-bg': myColors.gray['800'],
  'sample-ip-filter-text': myColors.gray['400'],

  'btn-style-1': myColors.green['200'],
  'on-btn-style-1': myColors.purple['500'],

  'btn-style-2': myColors.purple['150'],
  'on-btn-style-2': myColors.purple['500'],

  'btn-style-3': myColors.cream['100'],
  'on-btn-style-3': myColors.purple['500'],

  'btn-style-4': myColors.purple['150'],

  'btn-style-5': myColors.gray['300'],
  'on-btn-style-5': '#ffffff',

  'btn-style-6': '#ffffff',
  'on-btn-style-6': myColors.purple['500'],

  'btn-style-7': '#ffffff',

  'switch-btn': myColors.purple['150'],
  'connection-circle-border': myColors.cream['100'],
  'connection-circle-shine': myColors.green['200'],

  active: myColors.green['200'],
  'on-active': myColors.purple['500'],
  highlight: myColors.purple['150'],
  'enable-premium': myColors.green['200'],
  'disable-premium': myColors.cream['100'],
  'good': myColors.green['300'],
  'very-poor': myColors.yellow['200'],
  'learn-more': myColors.blue['280'],

  'disconnect-warning': myColors.purple['100'],
  'on-disconnect-warning': myColors.purple['600'],

  'version-on-home-debug': myColors.cream['100'],
  'on-version-on-home-debug': myColors.purple['600'],

  info: myColors.purple['400'],
  'on-info': myColors.gray['400'],
  note: myColors.purple['400'],
  'on-note': myColors.purple['100'],
  'note-chip': myColors.purple['100'],
  error: myColors.red['100'],
  warning: myColors.orange['100'],
  'on-warning': myColors.orange['300'],

  'scroll-track': myColors.purple['500'],
  'scroll-thumb': myColors.purple['300'],
  'scroll-thumb-hover': myColors.purple['200'],
} as const satisfies ThemeColorNames);

// -- blue, the default --
// Text keeps 4.5:1 (WCAG AA): dark over blue 100, where white is 2.7:1; blue 50 for a key whose
// colour is also text over its own tint or on the home's config buttons; and the note chip light,
// where on-note is dark for the light note card.
export const vhBlueThemeColors = defineTheme({
  background: myColors.blue['330'],
  surface: myColors.blue['330'],
  'on-background': '#ffffff',
  'colored-bg-light': myColors.blue['330'],
  'colored-bg-dark': myColors.blue['500'],
  'app-bg': myColors.blue['400'],
  'app-bar': myColors.blue['330'],
  'on-app-bar': '#ffffff',
  'skeleton-loader': myColors.blue['300'],
  'rate-icon': myColors.blue['100'],
  'rate-dialog-border': myColors.blue['100'],
  'rate-dialog-thanks': myColors.green['200'],

  'navigation-drawer': myColors.blue['290'],
  'navigation-drawer-header': myColors.blue['330'],
  'navigation-drawer-version': myColors.green['200'],

  'home-app-bar': '#ffffff',

  'home-bg-grad-1': myColors.blue['200'],
  'home-bg-grad-2': myColors.blue['300'],

  'connect-btn-disconnected-grad-1': myColors.blue['100'],
  'connect-btn-disconnected-grad-2': myColors.green['100'],
  'connect-btn-connected': myColors.blue['100'],
  'on-connect-btn-disconnected': myColors.blue['400'],
  'on-connect-btn-connected': myColors.blue['400'],

  'count-down-normal': myColors.green['200'],
  'count-down-alert': myColors.yellow['200'],
  'count-down-warning': myColors.red['100'],

  'go-premium-btn': myColors.green['200'],
  'on-go-premium-btn': myColors.blue['200'],

  'promote-premium-border': myColors.blue['100'],
  'promote-premium-color-premium': myColors.green['200'],
  'on-promote-premium-color-premium': myColors.blue['500'],
  'promote-premium-color-free': myColors.blue['100'],
  'on-promote-premium-color-free': myColors.blue['400'],
  'premium-features-icon': myColors.blue['100'],
  'premium-code-btn': myColors.blue['100'],
  'purchase-subscription-btn': myColors.green['200'],
  'on-purchase-subscription-btn': myColors.blue['500'],
  'activate-code-btn': myColors.blue['200'],
  'on-activate-code-btn': '#ffffff',

  'suppress-snackbar': myColors.purple['200'],
  'on-suppress-snackbar': myColors.purple['500'],

  'update-snackbar-alert': myColors.blue['20'],
  'update-snackbar-warning': myColors.green['200'],
  'btn-on-update-snackbar': myColors.blue['400'],

  'connection-speed': myColors.blue['100'],
  'total-bandwidth': myColors.blue['100'],

  'expire-date-alert': myColors.purple['100'],
  'expire-date-warning': myColors.red['100'],

  'config-btn-bg': myColors.blue['300'],
  'on-config-btn-bg': myColors.blue['50'],

  'active-server': myColors.green['200'],
  'fastest-server': myColors.blue['100'],
  'active-server-chip': myColors.green['200'],
  'on-active-server-chip': myColors.blue['500'],

  'expansion-panels-collapsed': myColors.blue['280'],
  'active-profile-radio': myColors.green['200'],
  'inactive-profile-radio': myColors.gray['300'],

  'config-card-bg': myColors.blue['290'],
  'zebra-on-config-card-bg': myColors.blue['400'],
  'config-card-on-expansion-panel': myColors.blue['290'],

  'dialog-light': myColors.green['200'],
  'on-dialog-light': '#ffffff',
  'dialog-light-text': '#ffffff',

  'dialog-dark': myColors.purple['400'],
  'on-dialog-dark': myColors.cream['100'],
  'dialog-dark-text': '#ffffff',

  'grad-bg-container-bg': myColors.blue['500'],
  'tonal-icon-btn': myColors.blue['100'],
  'card-on-grad-bg': myColors.blue['330'],
  'on-card-on-grad-bg': '#ffffff',

  'general-dialog': myColors.blue['330'],
  'on-general-dialog': myColors.blue['100'],
  'general-dialog-text': myColors.gray['200'],

  'dialog-alert': '#ffffff',
  'on-dialog-alert': myColors.blue['400'],
  'dialog-alert-text': myColors.gray['800'],
  'dialog-alert-btn': myColors.blue['400'],

  'sample-ip-filter-bg': myColors.gray['800'],
  'sample-ip-filter-text': myColors.gray['400'],

  'btn-style-1': myColors.green['200'],
  'on-btn-style-1': myColors.blue['500'],

  'btn-style-2': myColors.blue['50'],
  'on-btn-style-2': myColors.blue['400'],

  'btn-style-3': myColors.cream['100'],
  'on-btn-style-3': myColors.purple['500'],

  'btn-style-4': myColors.blue['50'],

  'btn-style-5': myColors.gray['300'],
  'on-btn-style-5': '#ffffff',

  'btn-style-6': myColors.blue['100'],
  'on-btn-style-6': myColors.blue['400'],

  'btn-style-7': '#000000',

  'switch-btn': myColors.blue['50'],
  'connection-circle-border': myColors.blue['100'],
  'connection-circle-shine': myColors.green['50'],

  active: myColors.green['200'],
  'on-active': myColors.blue['400'],
  highlight: myColors.blue['50'],
  'enable-premium': myColors.green['200'],
  'disable-premium': myColors.yellow['200'],
  'good': myColors.green['300'],
  'very-poor': myColors.yellow['200'],
  'learn-more': myColors.blue['280'],

  'disconnect-warning': myColors.yellow['50'],
  'on-disconnect-warning': myColors.yellow['300'],

  'version-on-home-debug': myColors.yellow['200'],
  'on-version-on-home-debug': myColors.blue['400'],

  info: myColors.green['20'],
  'on-info': myColors.green['500'],
  note: myColors.purple['20'],
  'on-note': myColors.purple['300'],
  'note-chip': myColors.purple['20'],
  error: myColors.red['50'],
  warning: myColors.orange['100'],
  'on-warning': myColors.orange['300'],

  'scroll-track': myColors.blue['330'],
  'scroll-thumb': myColors.blue['200'],
  'scroll-thumb-hover': myColors.blue['100'],
} as const satisfies ThemeColorNames);
