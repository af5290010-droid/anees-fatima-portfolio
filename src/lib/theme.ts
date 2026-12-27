/**
 * Accent theme definitions for the dynamic portfolio re-colouring switcher.
 */
import type { AccentTheme } from '../types/portfolio';

export interface AccentMeta {
  id: AccentTheme;
  label: string;
  hex: string;
  secondaryHex: string;
  tertiaryHex: string;
}

export const ACCENT_THEMES: AccentMeta[] = [
  { id: 'cyan', label: 'Cyan', hex: '#22D3EE', secondaryHex: '#8B5CF6', tertiaryHex: '#EC4899' },
  { id: 'violet', label: 'Violet', hex: '#8B5CF6', secondaryHex: '#EC4899', tertiaryHex: '#22D3EE' },
  { id: 'magenta', label: 'Magenta', hex: '#EC4899', secondaryHex: '#F59E0B', tertiaryHex: '#8B5CF6' },
  { id: 'emerald', label: 'Emerald', hex: '#10B981', secondaryHex: '#22D3EE', tertiaryHex: '#F59E0B' },
];

export function isValidAccent(value: string): value is AccentTheme {
  return ACCENT_THEMES.some((theme) => theme.id === value);
}

export function getAccentMeta(accent: AccentTheme): AccentMeta {
  return ACCENT_THEMES.find((t) => t.id === accent) ?? ACCENT_THEMES[0];
}
