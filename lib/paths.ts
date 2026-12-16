export const origin = 'https://hormonepanel.com'

// Keep existing public destinations usable while their replacements await review.
export function sitePath(path: string) {
  return path === '/' ||
    path.startsWith('#') ||
    path.startsWith('/understand/') ||
    /^\/(panels|tests|cost|quiz|compare)([/#]|$)/.test(path)
    ? path
    : new URL(path, origin).href
}
