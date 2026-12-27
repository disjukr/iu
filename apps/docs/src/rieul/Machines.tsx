import { For, createEffect, createSignal, untrack } from 'solid-js';
import {
  AlertDialog,
  Button,
  CopyButton,
  DataList,
  Dialog,
  PinInput,
  Presence,
  type PresenceBindings,
  QRCode,
  TextField,
} from 'iu';
import { ConnectionStatus, Glyph, MachineImage } from './ui';
import { Logo } from './Rail';
import type { MachineAction, Workspace } from './workspace';
import type { Machine } from './data';

type Props = { bindings: PresenceBindings; ws: Workspace; host: Machine; close: () => void };

function Settings(p: Props & { add: boolean }) {
  const { ws, host } = p;
  const [name, rename] = createSignal(untrack(() => (p.add ? '' : host.profile.value.name)));
  const [url, address] = createSignal(untrack(() => (p.add ? '' : host.profile.value.url)));
  const [error, fail] = createSignal('');
  function save() {
    const label = name().trim(),
      value = url().trim();
    if (!label) return fail('Enter a machine name.');
    if (!URL.canParse(value) || !['https:', 'http:'].includes(new URL(value).protocol))
      return fail('Enter an HTTP or HTTPS address.');
    if (ws.machines.value.some((m) => (p.add || m !== host) && m.profile.value.url === value))
      return fail('This address is already registered.');
    if (p.add) {
      ws.add(label, value);
      return;
    }
    const changed = host.profile.value.url !== value;
    host.profile.value = { ...host.profile.value, name: label, url: value };
    p.close();
    if (changed) ws.reconnect(host);
    ws.notify('Machine settings saved');
  }
  return (
    <Dialog
      title={p.add ? 'Add machine' : 'Machine settings'}
      {...p.bindings}
      onOpenChange={p.close}
      actions={() => (
        <>
          {!p.add && (
            <Button
              variant="ghost"
              onClick={() => {
                ws.dialog.value = { type: 'remove', host };
              }}
            >
              <Glyph name="trash" />
              Remove
            </Button>
          )}
          <div class="r-space" />
          <Button variant="ghost" onClick={p.close}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            {p.add ? 'Continue' : 'Save'}
          </Button>
        </>
      )}
    >
      <form
        class="r-stack"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <TextField
          label="Name"
          placeholder="Office Mac"
          maxlength={42}
          value={name()}
          onValueChange={rename}
        />
        <TextField
          label="URL"
          placeholder="https://office.example.invalid:9012"
          value={url()}
          onValueChange={address}
        />
        {error() && (
          <p role="alert" class="r-error">
            {error()}
          </p>
        )}
        {p.add && <p class="r-note">This example keeps the address in this tab. No connection is made.</p>}
        <button hidden type="submit">
          Save
        </button>
      </form>
    </Dialog>
  );
}

function Pairing(p: Props & { native: boolean; expired: boolean }) {
  const { host, ws } = p;
  const [phase, go] = createSignal<'info' | 'match' | 'choose' | 'code' | 'done'>(
    p.native ? 'info' : 'match',
  );
  const [seconds, setSeconds] = createSignal(p.expired ? 0 : 120);
  const [attempt, next] = createSignal(0),
    [pin, input] = createSignal(''),
    [error, fail] = createSignal('');
  const match = () => (attempt() % 2 ? '83' : '52');
  const sample = () => (attempt() % 2 ? '283147' : '406219');
  const choice = () => (attempt() % 2 ? ['39', '68', '83'] : ['52', '74', '28']);
  const profile = () => host.profile.value;
  createEffect(
    () => p.bindings.open && phase() !== 'info' && phase() !== 'done',
    (counting) => {
      if (!counting) return;
      const tick = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
      return () => clearInterval(tick);
    },
  );
  function restart() {
    next(attempt() + 1);
    input('');
    fail('');
    setSeconds(120);
    go(p.native ? 'choose' : 'match');
  }
  function verify() {
    if (!seconds()) return;
    if (pin() !== sample()) return fail('That code does not match. Try the sample code again.');
    host.status.value = 'online';
    ws.notify(profile().name + ' paired');
    ws.open(host, 'daemon');
    p.close();
  }
  const clock = () => Math.floor(seconds() / 60) + ':' + String(seconds() % 60).padStart(2, '0');
  const countdown = () => phase() !== 'info' && phase() !== 'done';
  return (
    <Dialog
      title={p.native ? 'Rieul daemon' : 'Pair machine'}
      class={p.native ? 'r-native' : 'r-pair'}
      {...p.bindings}
      onOpenChange={p.close}
      actions={() => (
        <>
          {!p.native && (
            <Button variant="ghost" onClick={p.close}>
              Skip
            </Button>
          )}
          <div class="r-space" />
          {phase() === 'info' ? (
            <Button onClick={restart}>
              <Glyph name="pair" />
              Pair a client
            </Button>
          ) : phase() === 'done' ? (
            <Button onClick={() => go('info')}>Done</Button>
          ) : (
            <>
              <Button variant={seconds() ? 'ghost' : 'primary'} onClick={restart}>
                Restart pairing
              </Button>
              {!!seconds() && phase() === 'match' && (
                <Button variant="primary" onClick={() => go('choose')}>
                  View daemon
                </Button>
              )}
              {!!seconds() &&
                phase() === 'code' &&
                (p.native ? (
                  <Button variant="primary" onClick={() => go('done')}>
                    Finish pairing
                  </Button>
                ) : (
                  <Button variant="primary" disabled={pin().length !== 6} onClick={verify}>
                    Pair
                  </Button>
                ))}
            </>
          )}
        </>
      )}
    >
      {phase() === 'info' ? (
        <div class="r-host-info">
          <div class="r-stack">
            <div class="r-brand">
              <Logo />
              {profile().shared}
            </div>
            <ConnectionStatus text status={host.status.value} />
            <DataList
              items={[
                { label: 'Version', value: host.version.value },
                { label: 'System', value: host.os },
                {
                  label: 'URL',
                  value: (
                    <span class="r-host-url">
                      {profile().url}
                      <CopyButton text={profile().url} variant="ghost" aria-label="Copy daemon URL" />
                    </span>
                  ),
                },
              ]}
            />
          </div>
          <QRCode value={profile().url} label="Example machine address" size={156} />
        </div>
      ) : (
        <div class="r-stack">
          <div class="r-line">
            <div class="r-buttons">
              <MachineImage host={host} />
              <strong>{profile().name}</strong>
            </div>
            {countdown() && <span class="r-note">{clock()} remaining</span>}
          </div>
          <div class="r-code-area">
            {!seconds() ? (
              <>
                <Glyph name="clock" size="2em" />
                <h3>Pairing expired</h3>
                <p>Restart to get a new confirmation code.</p>
              </>
            ) : phase() === 'match' ? (
              <>
                <p>Confirmation code</p>
                <strong>{match()}</strong>
                <p>Choose this number in the daemon window.</p>
              </>
            ) : phase() === 'choose' ? (
              <>
                <h3>Pair with Studio laptop?</h3>
                <p>Choose the number shown on the client.</p>
                <div class="r-digits">
                  <For each={choice()}>
                    {(value) => (
                      <Button
                        onClick={() => {
                          if (value === match()) {
                            fail('');
                            go('code');
                          } else fail('Numbers do not match. Check the client.');
                        }}
                      >
                        {value}
                      </Button>
                    )}
                  </For>
                </div>
                <small>Example client shows {match()}</small>
              </>
            ) : phase() === 'done' ? (
              <>
                <Glyph name="check" size="2em" />
                <h3>Client paired</h3>
              </>
            ) : p.native ? (
              <>
                <p>Enter on the client</p>
                <strong>{sample()}</strong>
              </>
            ) : (
              <>
                <PinInput
                  label="Pairing code"
                  value={pin()}
                  onValueChange={(v) => {
                    input(v);
                    fail('');
                  }}
                />
                <small>Example daemon code · {sample()}</small>
              </>
            )}
            {error() && (
              <p role="alert" class="r-error">
                {error()}
              </p>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}

function MachineDialog(p: { ws: Workspace; request: MachineAction; bindings: PresenceBindings }) {
  const { ws, request } = p;
  const { host, type } = request;
  const close = () => {
    ws.dialog.value = undefined;
  };
  if (type === 'add' || type === 'edit')
    return <Settings bindings={p.bindings} ws={ws} host={host} add={type === 'add'} close={close} />;
  if (type === 'remove') {
    const count = () => ws.tabs.value.filter((t) => t.host === host).length;
    return (
      <AlertDialog
        title={'Remove ' + host.profile.value.name + '?'}
        {...p.bindings}
        onOpenChange={close}
        onConfirm={() => ws.remove(host)}
        confirmLabel="Remove machine"
      >
        {count()
          ? 'This closes ' +
            count() +
            ' open ' +
            (count() === 1 ? 'tab' : 'tabs') +
            ' and discards unsaved changes.'
          : 'This machine will be removed from your list.'}
      </AlertDialog>
    );
  }
  return (
    <Pairing
      bindings={p.bindings}
      ws={ws}
      host={host}
      close={close}
      native={type === 'native'}
      expired={type === 'pair' && !!request.expired}
    />
  );
}

export function MachineDialogs(p: { ws: Workspace }) {
  return (
    <Presence when={p.ws.dialog.value}>
      {(request, bindings) => <MachineDialog ws={p.ws} request={request} bindings={bindings} />}
    </Presence>
  );
}
