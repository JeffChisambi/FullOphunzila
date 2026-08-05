/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#1d222b',
    tint: '#16a064',

    // Core surfaces
    background: '#fbfaf7',
    foreground: '#1d222b',

    // Cards / elevated surfaces
    card: '#ffffff',
    cardForeground: '#1d222b',

    // Primary action color (buttons, links, active states)
    primary: '#16a064',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#e8f6ef',
    secondaryForeground: '#1d222b',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#f2f5f2',
    mutedForeground: '#66706a',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#b8e7ce',
    accentForeground: '#0d6644',

    // Destructive actions (delete, error states)
    destructive: '#ef4444',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#dce7df',
    input: '#dce7df',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 12,
};

export default colors;
