import { omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { paragraph, paragraphSpacing, textSizes, typographyElement } from './typography.css.js';

export type ParagraphProps = Omit<JSX.IntrinsicElements['p'], 'class'> & {
  size?: keyof typeof textSizes;
  class?: JSX.ClassValue;
};

export function Paragraph(props: ParagraphProps) {
  return (
    <p
      {...omit(props, 'size', 'class')}
      class={[typographyElement, paragraph, paragraphSpacing, textSizes[props.size ?? 'md'], props.class]}
    />
  );
}
