import { createSignal } from 'solid-js';
import { PowerSearch, Stack, Text, type FilterToken } from 'iu';
export default function Example() {
  const [filters, update] = createSignal<readonly FilterToken[]>([
    { field: 'owner', operator: 'is', value: 'Mina' },
    { field: 'status', operator: 'is', value: 'Open' },
  ]);
  const tickets = [
    { owner: 'Mina', status: 'Open' },
    { owner: 'Mina', status: 'Closed' },
    { owner: 'Ben', status: 'Open' },
  ];
  const count = () =>
    tickets.filter((ticket) =>
      filters().every((token) => {
        const value = token.field === 'owner' ? ticket.owner : ticket.status;
        return (value.toLowerCase() === token.value.toLowerCase()) === (token.operator === 'is');
      }),
    ).length;
  return (
    <Stack>
      <PowerSearch
        fields={[
          { label: 'Owner', value: 'owner', operators: ['is', 'is not'], suggestions: ['Mina', 'Ben'] },
          { label: 'Status', value: 'status', operators: ['is', 'is not'], suggestions: ['Open', 'Closed'] },
        ]}
        value={filters()}
        onValueChange={update}
      />
      <output>
        <Text size="sm">
          {count()} matching {count() === 1 ? 'ticket' : 'tickets'}
        </Text>
      </output>
    </Stack>
  );
}
