import { For, createSignal, untrack } from 'solid-js';
import {
  Button,
  Toolbar,
  Checkbox,
  Dialog,
  Presence,
  type PresenceBindings,
  NumberField,
  Select,
  Spinner,
  StatusDot,
} from 'iu';
import { scenes } from '../pages/examples/scenes';
import { startPlace, type PanelProps } from './workspace';
import { Bar, Glyph, IconButton, More, action } from './ui';

const displays = [
  { label: 'Portrait', size: '1080 × 1920', scene: 4, ratio: '9 / 16' },
  { label: 'Studio display', size: '2560 × 1440', scene: 2, ratio: '16 / 9' },
];
type Settings = { automatic: boolean; scale: string; fps: number; bitrate: number };

function Quality(p: {
  value: Settings;
  bindings: PresenceBindings;
  close: () => void;
  apply: (value: Settings) => void;
}) {
  const start = untrack(() => p.value);
  const [auto, toggle] = createSignal(start.automatic),
    [resolution, choose] = createSignal(start.scale);
  const [fps, rate] = createSignal<number | null>(start.fps),
    [bitrate, limit] = createSignal<number | null>(start.bitrate);
  const valid = () =>
    auto() ||
    (Number.isInteger(fps()) &&
      fps()! >= 1 &&
      fps()! <= 120 &&
      Number.isInteger(bitrate()) &&
      bitrate()! >= 1 &&
      bitrate()! <= 100);
  return (
    <Dialog
      title="Stream settings"
      {...p.bindings}
      onOpenChange={p.close}
      actions={() => (
        <>
          <Button variant="ghost" onClick={p.close}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!valid()}
            onClick={() =>
              p.apply({
                automatic: auto(),
                scale: resolution(),
                fps: valid() && !auto() ? fps()! : start.fps,
                bitrate: valid() && !auto() ? bitrate()! : start.bitrate,
              })
            }
          >
            Apply
          </Button>
        </>
      )}
    >
      <div class="r-stack">
        <Checkbox
          label="Automatic quality"
          checked={auto()}
          onChange={(e) => toggle(e.currentTarget.checked)}
        />
        <Select
          label="Resolution"
          value={resolution()}
          disabled={auto()}
          onValueChange={(value) => choose(String(value))}
          options={['Native', '1920 × 1080', '1600 × 900', '1280 × 720'].map((value) => ({
            value,
            label: value,
          }))}
        />
        <NumberField
          label="Frames per second"
          min={1}
          max={120}
          steppers
          value={fps()}
          disabled={auto()}
          onValueChange={rate}
        />
        <NumberField
          label="Bitrate (Mbps)"
          min={1}
          max={100}
          steppers
          value={bitrate()}
          disabled={auto()}
          onValueChange={limit}
        />
        {!valid() && (
          <p class="r-error" role="alert">
            Use 1–120 frames per second and 1–100 Mbps.
          </p>
        )}
      </div>
    </Dialog>
  );
}

export function Screen(p: PanelProps) {
  const { ws, tab } = p,
    start = startPlace(tab);
  const [monitor, select] = createSignal<number | undefined>(
    !start.page || start.page === 'displays' ? undefined : 1,
  );
  const [settings, update] = createSignal({ automatic: false, scale: '1920 × 1080', fps: 60, bitrate: 20 });
  const [quality, tune] = createSignal(start.page === 'quality');
  const [control, enable] = createSignal(false),
    [loading, load] = createSignal(false);
  const [cursor, place] = createSignal({ x: 44, y: 52 });
  const [source, choose] = createSignal('ABC');
  let surface: HTMLDivElement;
  const display = () => displays[monitor() ?? 1];
  const scene = () => scenes[display().scene];
  const dimensions = () => {
    const value = settings();
    if (value.automatic || value.scale === 'Native') return display().size;
    return monitor() === 0 ? value.scale.split(' × ').reverse().join(' × ') : value.scale;
  };
  function pick(i?: number) {
    select(i);
    enable(false);
    tab.place.value = { page: i == null ? 'displays' : 'screen' };
  }
  function toggle() {
    if (!control()) surface?.focus({ preventScroll: true });
    enable(!control());
  }
  function move(e: PointerEvent) {
    if (!control()) return;
    const rect = surface.getBoundingClientRect();
    place({
      x: ((e.clientX - rect.left) * 100) / rect.width,
      y: ((e.clientY - rect.top) * 100) / rect.height,
    });
  }
  function reconnect() {
    enable(false);
    load(true);
    ws.later(() => {
      load(false);
      ws.notify('Display reconnected');
    }, 680);
  }
  return (
    <>
      {monitor() === undefined ? (
        <>
          <Bar title="Displays">
            <span class="r-note">Choose a display</span>
          </Bar>
          <div class="r-monitor-map">
            <div class="r-monitor-set">
              <For each={displays}>
                {(display, index) => (
                  <button type="button" class="r-display-tile" onClick={() => pick(index())}>
                    <img
                      width={960}
                      height={600}
                      style={{ 'aspect-ratio': display.ratio }}
                      src={scenes[display.scene].src}
                      alt=""
                    />
                    <span>
                      <strong>{display.label}</strong>
                      <small>{display.size}</small>
                    </span>
                  </button>
                )}
              </For>
            </div>
          </div>
        </>
      ) : (
        <>
          <Toolbar label="Display controls" class="r-bar r-screen-bar">
            <IconButton label="All displays" icon="back" onClick={() => pick()} />
            <Button variant={control() ? 'primary' : 'secondary'} onClick={toggle} disabled={loading()}>
              <Glyph name={control() ? 'unlock' : 'cursor'} />
              {control() ? 'Release control' : 'Control screen'}
            </Button>
            <span class="r-space" />
            <span class="r-quality-label">
              {settings().automatic ? 'Auto' : dimensions() + ' · ' + settings().fps + ' fps'}
            </span>
            <More
              icon="keyboard"
              label="Input source"
              actions={['ABC', '두벌식', 'Unicode'].map((name) =>
                action(name, name === source() ? 'check' : 'keyboard', () => {
                  choose(name);
                  ws.notify('Input · ' + name);
                }),
              )}
            />
            <IconButton label="Stream settings" icon="tune" onClick={() => tune(true)} />
            <IconButton label="Reconnect display" icon="refresh" onClick={reconnect} disabled={loading()} />
          </Toolbar>
          <div class="r-display-bg">
            <div
              class="r-screen-image"
              data-control={control() || undefined}
              data-portrait={monitor() === 0 || undefined}
              ref={(el) => {
                surface = el;
              }}
              tabindex={0}
              role="region"
              aria-label="Example remote display"
              onPointerDown={move}
              onPointerMove={move}
              onKeyDown={(e) => {
                if (e.key === 'Escape') enable(false);
                if (!control() || !e.key.startsWith('Arrow')) return;
                e.preventDefault();
                const clamp = (n: number) => Math.min(98, Math.max(0, n));
                place({
                  x: clamp(cursor().x + (e.key === 'ArrowLeft' ? -2 : e.key === 'ArrowRight' ? 2 : 0)),
                  y: clamp(cursor().y + (e.key === 'ArrowUp' ? -2 : e.key === 'ArrowDown' ? 2 : 0)),
                });
              }}
            >
              <img src={scene().src} alt={scene().alt} draggable={false} width={960} height={600} />
              <div class="r-screen-top">
                <b>{tab.host.profile.value.name}</b>
                <span>{source()} &nbsp; 18:42</span>
              </div>
              {control() && (
                <span class="r-cursor" style={{ left: cursor().x + '%', top: cursor().y + '%' }}>
                  <Glyph name="cursor" size="1.6em" />
                </span>
              )}
              {loading() && (
                <div class="r-screen-loading">
                  <Spinner label="Reconnecting display" />
                </div>
              )}
            </div>
          </div>
          <footer class="r-status">
            <StatusDot
              tone={loading() ? 'warning' : 'success'}
              label={display().label}
              showLabel
              pulse={loading()}
            />
            <span>
              {control() ? 'Esc to release' : settings().automatic ? 'Auto' : settings().bitrate + ' Mbps'}
            </span>
          </footer>
        </>
      )}
      <Presence when={quality()}>
        {(_, bindings) => (
          <Quality
            bindings={bindings}
            value={settings()}
            close={() => tune(false)}
            apply={(value) => {
              update(value);
              tune(false);
              ws.notify('Stream settings applied');
            }}
          />
        )}
      </Presence>
    </>
  );
}
