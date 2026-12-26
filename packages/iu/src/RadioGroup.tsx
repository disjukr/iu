import { createContext, createUniqueId, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { group } from './selection.css.js';

export const RadioGroupName = createContext<() => string>();

export type RadioGroupProps = JSX.IntrinsicElements['fieldset'] & {
  legend?: JSX.Element;
  name?: string;
};

export function RadioGroup(props: RadioGroupProps) {
  const id = `iu-radio-${createUniqueId()}`;
  const name = () => props.name ?? id;
  return <RadioGroupName value={name}>
    <fieldset {...omit(props, 'children', 'legend', 'name', 'class')} class={[group, props.class]}>
      {props.legend != null && <legend>{props.legend}</legend>}
      {props.children}
    </fieldset>
  </RadioGroupName>;
}
