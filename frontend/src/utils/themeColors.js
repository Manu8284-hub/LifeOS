export function getThemeColor(token) {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}
