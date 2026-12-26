import assert from 'node:assert/strict';

// Check faces used by real English and Korean content. fonts.check() alone can
// succeed when the browser has silently fallen back to an installed font.
export async function assertExampleFonts(page) {
  const { loaded, failed, fallback, latinRequests } = await page.evaluate(async () => {
    await document.fonts.ready;
    const faces = [...document.fonts];
    return {
      loaded: faces.filter(face => face.status === 'loaded').map(face => face.family),
      failed: faces.filter(face => face.status === 'error').map(face => face.family),
      fallback: faces.some(face => face.family === 'Noto Sans Variable'),
      latinRequests: performance.getEntriesByType('resource').map(entry => entry.name)
        .filter(url => url.includes('/inter-latin-wght-normal')),
    };
  });
  assert.deepEqual(failed, []);
  assert.ok(loaded.includes('Inter Variable'));
  assert.ok(loaded.includes('Noto Sans KR Variable'));
  assert.ok(fallback);
  assert.deepEqual(latinRequests, [], 'The initial stylesheet should include Inter Latin');
}
