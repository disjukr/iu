import { createSignal } from 'solid-js';
import { DataGrid } from 'iu';
export default function Example() {
  const columns = [
    { key: 'name', label: 'Recording', width: 188 },
    { key: 'owner', label: 'Owner', width: 108 },
    { key: 'length', label: 'Duration', width: 108, numeric: true, editable: false },
  ] as const;
  const rows = Array.from({ length: 1000 }, (_, i) => ({
    name: ['Market', 'Station', 'Library', 'Harbor'][i % 4] + ' ' + String(i + 1).padStart(4, '0'),
    length: '0' + ((i % 8) + 1) + ':' + String((i * 7) % 60).padStart(2, '0'),
    owner: i % 2 ? 'Mina' : 'Sam',
  }));
  const [records, save] = createSignal(rows);
  return (
    <DataGrid
      label="Recordings"
      rows={records()}
      columns={columns}
      height={266}
      onEdit={(index, key, value) =>
        save((old) => old.map((r, i) => (i === index ? { ...r, [key]: value } : r)))
      }
    />
  );
}
