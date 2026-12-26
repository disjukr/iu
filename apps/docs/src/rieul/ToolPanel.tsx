import { Button, Spinner } from 'iu';
import { Blank } from './ui';
import type { PanelProps } from './workspace';
import { Files } from './Files';
import { Daemon } from './Daemon';
import { Screen } from './Screen';
import { Terminal, Apps, Execute } from './Applications';
import { Processes, Windows } from './System';

function Content(p: PanelProps) {
  switch (p.tab.tool) {
    case 'files':
      return <Files {...p} />;
    case 'daemon':
      return <Daemon {...p} />;
    case 'screen':
      return <Screen {...p} />;
    case 'apps':
      return <Apps {...p} />;
    case 'execute':
      return <Execute {...p} />;
    case 'terminal':
      return <Terminal {...p} />;
    case 'processes':
      return <Processes {...p} />;
    case 'windows':
      return <Windows {...p} />;
    case 'legacy':
      return (
        <Blank icon="legacy" title="Agent is no longer available">
          <Button onClick={() => p.ws.requestClose([p.tab.id])}>Close tab</Button>
        </Blank>
      );
  }
}

export function ToolPanel(p: PanelProps) {
  const { ws, tab } = p;
  const host = tab.host;
  const offline = () => host.status.value !== 'online';
  const title = () =>
    ({
      online: '',
      offline: 'Connection lost',
      connecting: 'Connecting',
      unpaired: 'Pairing required',
      removed: 'Machine removed',
    })[host.status.value];
  return (
    <>
      <div class="r-panel" data-tool={tab.tool} hidden={offline()} inert={offline()}>
        <Content {...p} />
      </div>
      {offline() && (
        <Blank
          icon={host.status.value === 'unpaired' ? 'lock' : 'wifi'}
          title={title()}
          detail={host.profile.value.name}
        >
          {host.status.value === 'removed' ? (
            <Button onClick={() => ws.close([tab])}>Close tab</Button>
          ) : host.status.value === 'connecting' ? (
            <Spinner label="Reconnecting" />
          ) : (
            <Button onClick={() => ws.reconnect(host)}>
              {host.status.value === 'unpaired' ? 'Pair' : 'Reconnect'}
            </Button>
          )}
        </Blank>
      )}
    </>
  );
}
