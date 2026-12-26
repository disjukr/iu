import { omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import tsx from 'shiki/langs/tsx.mjs';
import shell from 'shiki/langs/shellscript.mjs';
import javascript from 'shiki/langs/javascript.mjs';
import typescript from 'shiki/langs/typescript.mjs';
import json from 'shiki/langs/json.mjs';
import css from 'shiki/langs/css.mjs';
import html from 'shiki/langs/html.mjs';
import githubLight from 'shiki/themes/github-light-high-contrast.mjs';
import githubDark from 'shiki/themes/github-dark-high-contrast.mjs';
import { CopyButton } from './CopyButton.js';
import * as styles from './codeBlock.css.js';

export type CodeBlockLanguage =
  | 'text'
  | 'tsx'
  | 'shellscript'
  | 'javascript'
  | 'typescript'
  | 'json'
  | 'css'
  | 'html';
export type CodeBlockProps = Omit<JSX.IntrinsicElements['pre'], 'children' | 'class'> & {
  code: string;
  copyable?: boolean;
  /** Show a file title above the source. */
  filename?: string;
  /** Soft-wrap long lines without modifying the source. */
  wrap?: boolean;
  language?: CodeBlockLanguage;
  theme?: 'auto' | 'light' | 'dark';
  padding?: 'fit' | 'normal' | 'custom';
  class?: JSX.ClassValue;
};

// Initialize only when a CodeBlock is rendered, keeping other iu consumers free
// of highlighter setup work. Bundlers can remove this module when it is unused.
let highlighter: ReturnType<typeof createHighlighterCoreSync> | undefined;
function getHighlighter() {
  return (highlighter ??= createHighlighterCoreSync({
    themes: [githubLight, githubDark],
    langs: [tsx, shell, javascript, typescript, json, css, html],
    engine: createJavaScriptRegexEngine(),
  }));
}

export function CodeBlock(props: CodeBlockProps) {
  const rest = omit(
    props,
    'code',
    'copyable',
    'filename',
    'wrap',
    'language',
    'theme',
    'padding',
    'class',
    'tabindex',
    'aria-label',
  );
  const highlighted = () =>
    getHighlighter().codeToTokens(props.code, {
      lang: props.language ?? 'tsx',
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: 'light-dark()',
    });
  const framed = () => Boolean(props.filename || props.copyable);
  const header = () => Boolean(props.filename || (props.copyable && props.code.includes('\n')));
  const block = () => (
    <pre
      {...rest}
      class={[
        styles.block,
        styles.paddings[props.padding ?? 'normal'],
        styles.themes[props.theme ?? 'auto'],
        'shiki',
        framed() && styles.embedded,
        header() && styles.withHeader,
        header() && (props.padding ?? 'normal') === 'normal' && styles.sourcePadding,
        framed() && !header() && props.padding !== 'custom' && styles.singleCopy,
        props.wrap && styles.wrapped,
        props.class,
      ]}
      tabindex={props.tabindex ?? 0}
      aria-label={props['aria-label'] ?? props.filename ?? `${props.language ?? 'tsx'} code example`}
    >
      <code class={styles.code}>
        {highlighted().tokens.map((line, index) => (
          <>
            {index > 0 && '\n'}
            <span class="line">
              {line.map((token) => (
                <span
                  style={{
                    ...token.htmlStyle,
                    color: token.color ?? 'light-dark(var(--shiki-light), var(--shiki-dark))',
                    'font-style': token.fontStyle && token.fontStyle & 1 ? 'italic' : undefined,
                    'font-weight': token.fontStyle && token.fontStyle & 2 ? 'bold' : undefined,
                    'text-decoration': token.fontStyle && token.fontStyle & 4 ? 'underline' : undefined,
                  }}
                >
                  {token.content}
                </span>
              ))}
            </span>
          </>
        ))}
      </code>
    </pre>
  );

  return framed() ? (
    <div class={[styles.copyRow, styles.themes[props.theme ?? 'auto']]}>
      {header() && (
        <span class={styles.caption} dir="auto" title={props.filename}>
          {props.filename ?? (props.language ?? 'tsx').toUpperCase()}
        </span>
      )}
      {props.copyable && (
        <CopyButton
          text={props.code}
          aria-label="Copy code"
          padding="fit"
          variant="ghost"
          class={[styles.copyButton, !header() && props.padding === 'fit' && styles.compactCopyButton]}
        />
      )}
      {block()}
    </div>
  ) : (
    block()
  );
}
