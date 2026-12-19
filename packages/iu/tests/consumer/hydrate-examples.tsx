import { hydrate } from '@solidjs/web';
import { AllExamples } from './AllExamples';
import 'iu/styles.css';
const app = document.getElementById('app')!;
const serverNodes = Array.from(app.querySelectorAll('section[data-example] > :first-child'));
hydrate(() => <AllExamples />, app);
document.documentElement.dataset.reused = String(
  serverNodes.length > 0 && serverNodes.every((el) => el.isConnected),
);
