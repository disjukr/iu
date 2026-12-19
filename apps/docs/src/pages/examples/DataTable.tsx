import { DataTable } from 'iu';
export default function Example() {
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'owner', label: 'Owner' },
  ] as const;
  const rows = Array.from({ length: 5 }, (_, i) => ({
    name: 'Project ' + (i + 1),
    owner: i % 2 ? 'Mina' : 'Sam',
  }));
  return <DataTable label="Projects" rows={rows} columns={columns} rowKey={(row) => row.name} selectable />;
}
