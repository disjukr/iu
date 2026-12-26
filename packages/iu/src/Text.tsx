import { omit } from 'solid-js';
import { dynamic } from '@solidjs/web';
import type { JSX } from '@solidjs/web';
import { textSizes, typographyElement, numbers, subtle } from './typography.css.js';

export type TextProps = Omit<JSX.IntrinsicElements['p'], 'class'> & {
  as?: 'p' | 'span' | 'div';
  muted?: boolean;
  numeric?: boolean;
  size?: keyof typeof textSizes;
  class?: JSX.ClassValue;
};

export function Text(props: TextProps) {
  const Tag = dynamic(() => props.as ?? 'span');
  const rest = omit(props, 'as', 'size', 'class', 'muted', 'numeric');
  return (
    <Tag
      {...rest}
      class={[
        typographyElement,
        textSizes[props.size ?? 'md'],
        props.muted && subtle,
        props.numeric && numbers,
        props.class,
      ]}
    />
  );
}
