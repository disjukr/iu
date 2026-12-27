import file from '@iconify-icons/material-symbols/description-outline';
import { createSignal, For } from 'solid-js';
import { Icon, Table } from 'iu';

const files = [
  { name: 'Exhibition.md', kb: 1 },
  { name: 'Print guide.pdf', kb: 4915 },
  { name: 'Production.txt', kb: 5 },
  { name: 'Swatches.bin', kb: 384 },
];

export default function Example() {
  const [selected, select] = createSignal('Print guide.pdf');
  const [ascending, setAscending] = createSignal(true);
  return (
    <Table interactive caption="Field notes">
      <colgroup>
        <col />
        <col style={{ width: '7em' }} />
      </colgroup>
      <thead>
        <tr>
          <th scope="col" aria-sort={ascending() ? 'ascending' : 'descending'}>
            <button type="button" onClick={() => setAscending(!ascending())}>
              Name <span aria-hidden="true">{ascending() ? '↑' : '↓'}</span>
            </button>
          </th>
          <th scope="col" data-numeric>Size</th>
        </tr>
      </thead>
      <tbody>
        <For each={ascending() ? files : [...files].reverse()}>
          {(entry) => (
            <tr data-selected={selected() === entry.name || undefined} onClick={() => select(entry.name)}>
              <td>
                <button type="button" aria-pressed={selected() === entry.name ? 'true' : 'false'}>
                  <Icon icon={file} size="1.36em" />
                  <span>{entry.name}</span>
                </button>
              </td>
              <td data-numeric>{entry.kb} KB</td>
            </tr>
          )}
        </For>
      </tbody>
    </Table>
  );
}
