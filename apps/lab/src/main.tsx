import { render } from '@solidjs/web';
import { root } from 'iu';
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource-variable/noto-sans';
import 'iu/styles.css';
import './styles.css';
import { Experiment } from './Experiment';

render(() => <main class={[root, 'lab']}>
  <header class="lab-header">
    <h1>iu <span>lab</span></h1>
    <code>src/Experiment.tsx</code>
  </header>
  <Experiment />
</main>, document.getElementById('app')!);
