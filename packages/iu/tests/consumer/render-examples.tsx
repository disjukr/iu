import { generateHydrationScript, renderToString } from '@solidjs/web';
import { AllExamples } from './AllExamples';
export const markup = () =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8">${generateHydrationScript()}</head><body><div id="app">${renderToString(() => <AllExamples />)}</div><script type="module" src="/hydrate-examples.tsx"></script></body></html>`;
