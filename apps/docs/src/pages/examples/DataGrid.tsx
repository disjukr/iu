import { createSignal } from 'solid-js';
import { DataGrid } from 'iu';
export default function Example() {
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'owner', label: 'Owner' },
  ] as const;
  const rows = Array.from({ length: 1000 }, (_, i) => ({
    name: 'Project ' + (i + 1),
    owner: i % 2 ? 'Mina' : 'Sam',
  }));
  const [records, save] = createSignal(rows);
  return (
    <DataGrid
      label="Projects"
      rows={records()}
      columns={columns}
      height={220}
      onEdit={(index, key, value) =>
        save((old) => old.map((r, i) => (i === index ? { ...r, [key]: value } : r)))
      }
    />
  );
}
