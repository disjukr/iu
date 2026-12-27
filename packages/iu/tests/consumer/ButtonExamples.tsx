import { createSignal } from 'solid-js';
import { Button, ButtonGroup, Toolbar, root } from 'iu';

export function ButtonExamples() {
  const linkProps = { href: '#button-sizing', target: '_self' };
  const [vertical, setVertical] = createSignal(false);
  const [active, setActive] = createSignal(false);
  const [disabled, setDisabled] = createSignal(true);
  const [submits, setSubmits] = createSignal(0);
  const [customColor, setCustomColor] = createSignal<string | undefined>();
  return <div class={root}>
    <Button {...linkProps} id="button-link" variant="primary"
      ref={el => {
        const anchor: HTMLAnchorElement = el;
        anchor.dataset.ref = anchor.tagName;
      }}
      onClick={event => { event.currentTarget.dataset.clicked = event.currentTarget.hash; }}>
      Go to sizes
    </Button>
    <Button id="reactive-button" variant={active() ? 'primary' : 'ghost'} padding={active() ? 'normal' : 'fit'}
      class={{ custom: active() }} style={{ 'padding-left': '23px' }}
      ref={el => { el.dataset.ref = 'ready'; }} onClick={() => setActive(value => !value)}>
      {active() ? 'Active' : 'Inactive'}
    </Button>
    <Button id="disabled-button" disabled={disabled()} onClick={() => setActive(true)}>Disabled action</Button>
    <Button id="toggle-disabled" onClick={() => setDisabled(value => !value)}>Toggle disabled</Button>
    <div id="button-sizing">
      <Button padding="fit">Fit</Button><Button padding="normal">Normal</Button><Button padding="custom" class="custom-size">Custom</Button>
    </div>
    <Toolbar id="compact-sizing" label="Toolbar sizing" density="compact">
      <Button padding="fit">Fit</Button>
      <Button>Normal</Button>
      <Button padding="custom" class="custom-size">Custom</Button>
    </Toolbar>
    <div id="inline-buttons" style={{ "line-height": 1.5 }}>
      <p id="inline-reference">Text before a button after.</p>
      <p class="inline-sample" lang="ko">Profile에서 <Button padding="fit">설정 변경</Button>을 선택하세요.</p>
      <p class="inline-sample">Text before <Button padding="fit" variant="primary">a button</Button> after.</p>
      <p class="inline-sample">Text before <Button padding="fit">a button</Button> after.</p>
      <p class="inline-sample">Text before <Button padding="fit" variant="ghost">a button</Button> after.</p>
      <p class="inline-sample">Text before <Button padding="fit" variant="warning">a button</Button> after.</p>
      <p class="inline-sample">Text before <Button padding="fit" variant="danger">a button</Button> after.</p>
    </div>
    <div id="custom-buttons" style={{ '--brand': '#00ff00' }}>
      <Button id="custom-color" variant="primary" color={customColor()} style="padding-left:19px">Custom color</Button>
      <Button id="custom-object" color={customColor()} style={{ 'padding-right': '21px' }}>Custom object style</Button>
      <Button id="custom-variable" variant="primary" color="var(--brand)">CSS variable color</Button>
      <Button id="set-color" onClick={() => setCustomColor('#ff00ff')}>Set color</Button>
      <Button id="clear-color" onClick={() => setCustomColor(undefined)}>Clear color</Button>
    </div>
    <ButtonGroup id="button-group" aria-label="Grouped actions" orientation={vertical() ? 'vertical' : 'horizontal'}>
      <Button onClick={() => setVertical(value => !value)}>First</Button>
      <Button disabled>Unavailable</Button>
      <Button>Last</Button>
    </ButtonGroup>
    <ButtonGroup id="rtl-group" dir="rtl" aria-label="RTL actions"><Button>First</Button><Button>Last</Button></ButtonGroup>
    <ButtonGroup id="single-group" aria-label="Single action"><Button>Only</Button></ButtonGroup>
    <form onSubmit={event => { event.preventDefault(); setSubmits(value => value + 1); }}>
      <Button id="default-action">Default action</Button>
      <Button id="submit-action" type="submit" name="action" value="save">Submit action</Button>
      <output id="submits">{submits()}</output>
    </form>
  </div>;
}
