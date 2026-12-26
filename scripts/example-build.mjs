export const exampleBuild = {
  license: { fileName: 'licenses.md' },
  assetsInlineLimit(file) {
    // Both apps use Latin text on every page. Keep it in the first stylesheet
    // and let the browser fetch the other subsets as their characters appear.
    if (file.endsWith('/inter-latin-wght-normal.woff2')) return true;
  },
};
