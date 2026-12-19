/** Only explicit web and mail schemes or local relative navigation. Never embed remote content. */
export function safeUrl(url: string) {
  if (!url || /[\u0000-\u0020\u007f\\]/.test(url) || url.startsWith('//')) return false;
  try {
    return ['http:', 'https:', 'mailto:'].includes(new URL(url, 'https://iu.invalid/').protocol);
  } catch {
    return false;
  }
}
