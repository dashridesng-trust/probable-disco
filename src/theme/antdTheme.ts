import type { ThemeConfig } from 'antd';
import { theme } from 'antd';
import { ROUTIC_COLORS } from './colors';

const DISPLAY_FONT = "'Fraunces', Georgia, serif";
const BODY_FONT = "'Plus Jakarta Sans', sans-serif";

/**
 * Routic Light Theme (Default)
 * Warm parchment (#F5F4ED / #F4F1EA) & charcoal ink (#141413) with Routic accents.
 */
export const routicLightTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    // Brand & Intent
    colorPrimary: ROUTIC_COLORS.BRIGHT_ORANGE,
    colorSuccess: ROUTIC_COLORS.ROYAL_NAVY,
    colorWarning: ROUTIC_COLORS.GOLDEN_AMBER,
    colorError: ROUTIC_COLORS.BRIGHT_ORANGE,
    colorInfo: ROUTIC_COLORS.ROYAL_NAVY,

    // Typography (font.md — Fraunces + Plus Jakarta Sans, no banned fonts)
    fontFamily: BODY_FONT,
    colorTextBase: ROUTIC_COLORS.CHARCOAL_INK,
    colorText: ROUTIC_COLORS.CHARCOAL_INK,
    colorTextSecondary: ROUTIC_COLORS.SLATE_GRAY,
    colorTextTertiary: ROUTIC_COLORS.MUTED_BLUE_GRAY,
    colorTextQuaternary: ROUTIC_COLORS.COOL_GRAY,

    // Surfaces & Backgrounds (Warm Parchment & Cream)
    colorBgBase: ROUTIC_COLORS.WARM_PARCHMENT,
    colorBgContainer: ROUTIC_COLORS.WARM_IVORY,
    colorBgElevated: ROUTIC_COLORS.CREAM_SURFACE,
    colorBgLayout: ROUTIC_COLORS.WARM_PARCHMENT,

    // Borders & Lines
    colorBorder: ROUTIC_COLORS.SAND_RULE,
    colorBorderSecondary: ROUTIC_COLORS.WARM_STONE,

    // Control & Form
    controlItemBgHover: ROUTIC_COLORS.CREAM_SURFACE,
    controlItemBgActive: ROUTIC_COLORS.PALE_LAVENDER,
    borderRadius: 10,
    borderRadiusLG: 14,
  },
  components: {
    Typography: {
      fontFamilyCode: 'ui-monospace, Menlo, Consolas, monospace',
      titleMarginBottom: '0.4em',
    },
    Layout: {
      headerBg: ROUTIC_COLORS.CREAM_SURFACE,
      bodyBg: ROUTIC_COLORS.WARM_PARCHMENT,
      siderBg: ROUTIC_COLORS.DEEP_NAVY,
      triggerBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      triggerColor: ROUTIC_COLORS.WARM_PARCHMENT,
    },
    Menu: {
      darkItemBg: ROUTIC_COLORS.DEEP_NAVY,
      darkSubMenuItemBg: ROUTIC_COLORS.DARK_NAVY,
      darkItemSelectedBg: ROUTIC_COLORS.ROYAL_NAVY,
      darkItemSelectedColor: ROUTIC_COLORS.WARM_PARCHMENT,
      darkItemColor: ROUTIC_COLORS.PALE_LAVENDER,
      darkItemHoverBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      darkItemHoverColor: ROUTIC_COLORS.WARM_PARCHMENT,
    },
    Table: {
      headerBg: ROUTIC_COLORS.CREAM_SURFACE,
      headerColor: ROUTIC_COLORS.CHARCOAL_INK,
      rowHoverBg: ROUTIC_COLORS.WARM_PARCHMENT,
      borderColor: ROUTIC_COLORS.WARM_STONE,
      headerBorderRadius: 10,
    },
    Card: {
      colorBgContainer: ROUTIC_COLORS.WARM_IVORY,
      colorBorderSecondary: ROUTIC_COLORS.WARM_STONE,
    },
    Button: {
      primaryColor: ROUTIC_COLORS.WARM_PARCHMENT,
      defaultBg: ROUTIC_COLORS.WARM_IVORY,
      defaultBorderColor: ROUTIC_COLORS.SAND_RULE,
      defaultColor: ROUTIC_COLORS.CHARCOAL_INK,
      fontWeight: 500,
    },
    Tag: {
      defaultBg: ROUTIC_COLORS.CREAM_SURFACE,
      defaultColor: ROUTIC_COLORS.CHARCOAL_INK,
    },
    Modal: {
      headerBg: ROUTIC_COLORS.WARM_IVORY,
      contentBg: ROUTIC_COLORS.WARM_IVORY,
      titleFontSize: 20,
    },
    Drawer: {
      colorBgElevated: ROUTIC_COLORS.WARM_IVORY,
    },
    Descriptions: {
      labelBg: ROUTIC_COLORS.CREAM_SURFACE,
      titleColor: ROUTIC_COLORS.CHARCOAL_INK,
    },
  },
};

/**
 * Routic Dark Theme (Toggleable)
 * Deep Navy surfaces paired with warm parchment ink (#F5F4ED) & Routic accents.
 */
export const routicDarkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    // Brand & Intent
    colorPrimary: ROUTIC_COLORS.BRIGHT_ORANGE,
    colorSuccess: ROUTIC_COLORS.GOLDEN_AMBER,
    colorWarning: ROUTIC_COLORS.GOLDEN_AMBER,
    colorError: ROUTIC_COLORS.BRIGHT_ORANGE,
    colorInfo: ROUTIC_COLORS.MUTED_LAVENDER,

    // Typography
    fontFamily: BODY_FONT,
    colorTextBase: ROUTIC_COLORS.WARM_PARCHMENT,
    colorText: ROUTIC_COLORS.WARM_PARCHMENT,
    colorTextSecondary: ROUTIC_COLORS.MUTED_LAVENDER,
    colorTextTertiary: ROUTIC_COLORS.MUTED_BLUE_GRAY,
    colorTextQuaternary: ROUTIC_COLORS.SLATE_GRAY,

    // Surfaces & Backgrounds
    colorBgBase: ROUTIC_COLORS.DARK_NAVY,
    colorBgContainer: ROUTIC_COLORS.DEEP_NAVY,
    colorBgElevated: ROUTIC_COLORS.MIDNIGHT_BLUE,
    colorBgLayout: ROUTIC_COLORS.DARK_NAVY,

    // Borders & Lines
    colorBorder: ROUTIC_COLORS.ROYAL_NAVY,
    colorBorderSecondary: ROUTIC_COLORS.MIDNIGHT_BLUE,

    // Control & Form
    controlItemBgHover: ROUTIC_COLORS.MIDNIGHT_BLUE,
    controlItemBgActive: ROUTIC_COLORS.ROYAL_NAVY,
    borderRadius: 10,
    borderRadiusLG: 14,
  },
  components: {
    Typography: {
      fontFamilyCode: 'ui-monospace, Menlo, Consolas, monospace',
      titleMarginBottom: '0.4em',
    },
    Layout: {
      headerBg: ROUTIC_COLORS.DEEP_NAVY,
      bodyBg: ROUTIC_COLORS.DARK_NAVY,
      siderBg: ROUTIC_COLORS.DARK_NAVY,
      triggerBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      triggerColor: ROUTIC_COLORS.WARM_PARCHMENT,
    },
    Menu: {
      darkItemBg: ROUTIC_COLORS.DARK_NAVY,
      darkSubMenuItemBg: ROUTIC_COLORS.DEEP_NAVY,
      darkItemSelectedBg: ROUTIC_COLORS.ROYAL_NAVY,
      darkItemSelectedColor: ROUTIC_COLORS.WARM_PARCHMENT,
      darkItemColor: ROUTIC_COLORS.MUTED_LAVENDER,
      darkItemHoverBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      darkItemHoverColor: ROUTIC_COLORS.WARM_PARCHMENT,
    },
    Table: {
      headerBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      headerColor: ROUTIC_COLORS.WARM_PARCHMENT,
      rowHoverBg: ROUTIC_COLORS.ROYAL_NAVY,
      borderColor: ROUTIC_COLORS.MIDNIGHT_BLUE,
      headerBorderRadius: 10,
    },
    Card: {
      colorBgContainer: ROUTIC_COLORS.DEEP_NAVY,
      colorBorderSecondary: ROUTIC_COLORS.ROYAL_NAVY,
    },
    Button: {
      primaryColor: ROUTIC_COLORS.WARM_PARCHMENT,
      defaultBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      defaultBorderColor: ROUTIC_COLORS.ROYAL_NAVY,
      defaultColor: ROUTIC_COLORS.WARM_PARCHMENT,
      fontWeight: 500,
    },
    Tag: {
      defaultBg: ROUTIC_COLORS.MIDNIGHT_BLUE,
      defaultColor: ROUTIC_COLORS.PALE_LAVENDER,
    },
    Modal: {
      headerBg: ROUTIC_COLORS.DEEP_NAVY,
      contentBg: ROUTIC_COLORS.DEEP_NAVY,
      titleFontSize: 20,
    },
    Drawer: {
      colorBgElevated: ROUTIC_COLORS.DEEP_NAVY,
    },
  },
};

export const ROUTIC_FONTS = {
  DISPLAY: DISPLAY_FONT,
  BODY: BODY_FONT,
} as const;
