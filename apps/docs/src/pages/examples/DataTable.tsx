import { createSignal } from 'solid-js';
import { Button, DataTable } from 'iu';
export default function Example() {
  const [selected, select] = createSignal<readonly string[]>([]);
  const [projects, setProjects] = createSignal([
    { name: 'Field notes', owner: 'Jun' },
    { name: 'City guide', owner: 'Mina' },
    { name: 'Interviews', owner: 'Noah' },
    { name: 'Seoul walks', owner: 'Mina' },
    { name: 'Sound map', owner: 'Jun' },
    { name: 'Night train', owner: 'Eli' },
    { name: 'Oral history', owner: 'Jae' },
    { name: 'Observatory', owner: 'Jun' },
  ]);
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'owner', label: 'Owner' },
  ] as const;
  return (
    <DataTable
      label="Projects"
      rows={projects()}
      columns={columns}
      rowKey={(row) => row.name}
      pageSize={5}
      selectable
      value={selected()}
      onValueChange={select}
      selectionActions={(keys) => (
        <Button
          padding="fit"
          onClick={() => {
            setProjects((old) => old.filter((row) => !keys.includes(row.name)));
            select([]);
          }}
        >
          Archive
        </Button>
      )}
    />
  );
}
