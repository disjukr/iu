// Each entry is a fresh workspace. The documentation and the in-app picker
// share these links so even exceptional states are directly reviewable.
export const screens = [
  ['files', 'File browser', 'Workspace', 'Folder navigation, sorting and the selection inspector'],
  ['split', 'Two machines', 'Workspace', 'Files beside a live session on another machine'],
  ['studio', 'Print workspace', 'Workspace', 'Nested panes with a picture, a draft and a terminal'],
  ['floating', 'Floating window', 'Workspace', 'Detach, resize and dock a pane above the file browser'],
  ['empty', 'First machine', 'Machines', 'Register a name and address'],
  ['machine', 'Machine settings', 'Machines', 'Change the local label and address or remove a machine'],
  ['pair', 'Pair a machine', 'Machines', 'Match the two numbers, then enter the six digits'],
  ['native', 'Daemon window', 'Machines', 'Host information, QR code and pairing requests'],
  ['expired', 'Expired pairing', 'Machines', 'Restart a pairing request'],
  ['offline', 'Connection lost', 'Machines', 'Reconnect a saved machine'],
  ['missing', 'Removed machine', 'Machines', 'Recover an orphaned tab'],
  ['legacy', 'Retired agent', 'Machines', 'Handle tabs restored from an older client'],
  ['daemon', 'Daemon overview', 'Daemon', 'Instance, clients, cluster, management and supported features'],
  ['appearance', 'Shared appearance', 'Daemon', 'Name, device icon and photo'],
  ['updates', 'Software update', 'Daemon', 'Check, install and restart'],
  ['old-version', 'Older daemon', 'Daemon', 'A version without update management'],
  ['cluster', 'Cluster', 'Daemon', 'Linked machines, roles, transfer and leave'],
  ['join', 'Join a cluster', 'Daemon', 'Choose an existing primary or create a cluster'],
  ['clients', 'Paired clients', 'Daemon', 'Direct and cluster approvals'],
  ['client', 'Client access', 'Daemon', 'Sessions, permissions and revocation'],
  ['rpc', 'RPC support', 'Daemon', 'Coverage by capability and missing methods'],
  ['displays', 'Choose a display', 'Screen', 'Monitor placement and display selection'],
  ['screen', 'Shared display', 'Screen', 'Control, input source and picture quality'],
  ['quality', 'Stream settings', 'Screen', 'Resolution, frame rate and compression'],
  ['trash', 'Trash', 'Files', 'Original locations and deletion dates'],
  ['rename', 'Rename a file', 'Files', 'Edit a file name and validate duplicates'],
  ['image', 'Image viewer', 'Files', 'Zoom, pan and fit an illustration'],
  ['markdown', 'Markdown preview', 'Files', 'Read and edit the same document'],
  ['editor', 'Unsaved changes', 'Files', 'Save a draft or confirm closing'],
  ['pdf', 'PDF preview', 'Files', 'Page navigation and zoom'],
  ['hex', 'Hex viewer', 'Files', 'Offset, byte and ASCII columns'],
  ['large', 'Large file', 'Files', 'Confirm before opening a large document'],
  ['apps', 'App catalog', 'Applications', 'Find system tools and custom apps'],
  ['add-app', 'Add an app', 'Applications', 'Paths, file extensions and arguments'],
  ['execute', 'Launch preview', 'Applications', 'Select a file and preview a launch'],
  ['terminal', 'Terminal session', 'Sessions', 'Shell selection, history, detach and reconnect'],
  ['processes', 'Processes', 'Management', 'Filter a process list and follow related entries'],
  ['process', 'Process details', 'Management', 'Children, resources, sockets and modules'],
  ['windows', 'Windows', 'Management', 'Focus, visibility and owning process'],
  ['window', 'Window details', 'Management', 'Position, dimensions and process link'],
] as const;

export type Screen = typeof screens[number][0];
export const groups = [...new Set(screens.map(([, , group]) => group))];
export const readScreen = (hash: string): Screen =>
  screens.find(([id]) => hash === '#/' + id)?.[0] ?? 'files';
