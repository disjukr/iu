import { For, createSignal, createEffect } from 'solid-js';
import { Button, Icon, MenuButton, StatusDot, type Action, type JSX } from 'iu';
import type { Connection, Machine } from './data';
import * as icons from './icons';

export type SymbolName = keyof typeof icons;
export function Glyph(p: { name: SymbolName; size?: string }) {
  return <Icon icon={icons[p.name]} size={p.size ?? '1.2em'} />;
}
export function IconButton(p: {
  label: string;
  icon: SymbolName;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      class="r-icon-button"
      padding="fit"
      title={p.label}
      aria-label={p.label}
      aria-pressed={p.pressed === undefined ? undefined : p.pressed ? 'true' : 'false'}
      disabled={p.disabled}
      onClick={p.onClick}
    >
      <Glyph name={p.icon} />
    </Button>
  );
}
export function More(p: { label: string; icon?: SymbolName; actions: readonly Action[] }) {
  return <MenuButton label={p.label} icon={<Glyph name={p.icon ?? 'more'} />} actions={p.actions} />;
}
export function action(label: string, icon: SymbolName, onSelect: () => void, danger?: boolean): Action {
  return { label, icon: <Glyph name={icon} />, onSelect, danger };
}
export function MachineImage(p: { host: Machine; large?: boolean }) {
  const profile = () => p.host.profile.value;
  return (
    <span class="r-machine-icon" data-device={profile().device} data-large={p.large || undefined}>
      {profile().photo ? <img src={profile().photo} alt="" /> : <Glyph name={profile().device} size="1em" />}
    </span>
  );
}
const statuses = {
  online: ['Connected', 'success'],
  offline: ['Offline', 'neutral'],
  unpaired: ['Pairing required', 'warning'],
  connecting: ['Connecting', 'info'],
  removed: ['Removed', 'danger'],
} as const;
export function ConnectionStatus(p: { status: Connection; text?: boolean }) {
  return (
    <StatusDot
      showLabel={p.text}
      label={statuses[p.status][0]}
      tone={statuses[p.status][1]}
      pulse={p.status === 'connecting'}
    />
  );
}
export function Bar(p: { title: string; back?: () => void; parent?: string; children?: JSX.Element }) {
  return (
    <div class="r-bar">
      {p.back && <IconButton label={'Back to ' + (p.parent ?? 'overview')} icon="back" onClick={p.back} />}
      {p.parent && (
        <span class="r-trail">
          <span>{p.parent}</span>
          <Glyph name="right" size="1.1em" />
        </span>
      )}
      <h2 class="r-cut">{p.title}</h2>
      <div class="r-space" />
      {p.children}
    </div>
  );
}
export function Row(p: {
  icon?: SymbolName;
  title: string;
  detail?: string;
  end?: JSX.Element;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      class="r-row"
      data-danger={p.danger || undefined}
      onClick={p.onClick}
      disabled={!p.onClick}
    >
      {p.icon && <Glyph name={p.icon} size="1.35em" />}
      <span class="r-row-copy">
        <strong class="r-cut">{p.title}</strong>
        {p.detail && <small class="r-cut">{p.detail}</small>}
      </span>
      {p.end}
      {p.onClick && <Glyph name="right" />}
    </button>
  );
}

export function Section(p: { title: string; children: JSX.Element; actions?: JSX.Element }) {
  return (
    <section class="r-section">
      <div class="r-line">
        <h3>{p.title}</h3>
        {p.actions}
      </div>
      {p.children}
    </section>
  );
}

export function Facts(p: { rows: readonly (readonly [string, JSX.Element])[] }) {
  return (
    <dl class="r-facts">
      <For each={p.rows} keyed={(row) => row[0]}>
        {(row) => (
          <div>
            <dt>{row()[0]}</dt>
            <dd>{row()[1]}</dd>
          </div>
        )}
      </For>
    </dl>
  );
}
export function Blank(p: { icon: SymbolName; title: string; detail?: string; children?: JSX.Element }) {
  return (
    <div class="r-blank">
      <Glyph name={p.icon} size="2.5em" />
      <h2>{p.title}</h2>
      {p.detail && <p>{p.detail}</p>}
      {p.children}
    </div>
  );
}
export function useWidth() {
  const [el, ref] = createSignal<HTMLElement>();
  const [width, set] = createSignal(0);
  createEffect(el, (node) => {
    if (!node) return;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth) set(node.clientWidth);
    });
    observer.observe(node);
    set(node.clientWidth);
    return () => observer.disconnect();
  });
  return { ref, width };
}
