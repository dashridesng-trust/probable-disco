/**
 * Routic Admin Portal — Editorial Palette Tokens.
 *
 * Combines docs/font.md warm parchment/cream surfaces & deep charcoal ink
 * with Routic's signature brand accents (#FF5B1A, #F5A623, #07153F),
 * deliberately avoiding pure #FFFFFF and #000000.
 */

export const ROUTIC_COLORS = {
  // Routic Signature Brand Accents
  BRIGHT_ORANGE: '#FF5B1A',
  GOLDEN_AMBER: '#F5A623',
  DEEP_NAVY: '#07153F',
  DARK_NAVY: '#0C1636',
  MIDNIGHT_BLUE: '#0B1C50',
  ROYAL_NAVY: '#172B66',

  // Editorial Parchment & Charcoal Ink (font.md)
  WARM_PARCHMENT: '#F5F4ED',
  CREAM_SURFACE: '#F4F1EA',
  WARM_IVORY: '#FAF9F5',
  CHARCOAL_INK: '#141413',
  WARM_STONE: '#E6E2D6',
  SAND_RULE: '#D8D3C4',

  // Supporting Neutral & Lavender Tokens
  SLATE_GRAY: '#687189',
  MUTED_BLUE_GRAY: '#8B91A3',
  COOL_GRAY: '#9097A9',
  MEDIUM_GRAY: '#949AAB',
  SILVER_GRAY: '#9AA0AF',
  MUTED_LAVENDER: '#AEB7D5',
  PALE_LAVENDER: '#CBD2E7',
  LIGHT_BLUE_GRAY: '#CDD3E0',
  LIGHT_GRAY: '#DFE2E9',
  COOL_LIGHT_GRAY: '#E2E5EB',
  PALE_GRAY: '#E8EAF0',
  FRAME_BACKGROUND_GRAY: '#F5F4ED',
  OFF_WHITE_GRAY: '#F4F1EA',
  SOFT_OFF_WHITE: '#F5F4ED',
  WHITE: '#FAF9F5',
} as const;

export type RouticColorName = keyof typeof ROUTIC_COLORS;
export type RouticColorHex = (typeof ROUTIC_COLORS)[RouticColorName];
