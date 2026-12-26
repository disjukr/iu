import { For, createMemo } from 'solid-js';
import { safeUrl } from './safeUrl.js';
import { Lexer, type Token, type Tokens } from 'marked';
import type { JSX } from '@solidjs/web';
import { Code } from './Code.js';
import { CodeBlock, type CodeBlockLanguage } from './CodeBlock.js';
import { Link, Quote } from './Content.js';
import { Heading } from './Heading.js';
import { Prose } from './Prose.js';
import { Table } from './Data.js';
import type { Box } from './state.js';

export type MarkdownProps = Omit<Box, 'children'> & {
  source: string;
  components?: {
    link?: (href: string, content: JSX.Element) => JSX.Element;
    code?: (text: string, language?: string) => JSX.Element;
    heading?: (level: number, content: JSX.Element) => JSX.Element;
  };
};
const languages = new Map<string, CodeBlockLanguage>([
  ['tsx', 'tsx'],
  ['ts', 'typescript'],
  ['typescript', 'typescript'],
  ['js', 'javascript'],
  ['javascript', 'javascript'],
  ['json', 'json'],
  ['css', 'css'],
  ['html', 'html'],
  ['sh', 'shellscript'],
  ['shell', 'shellscript'],
  ['bash', 'shellscript'],
  ['shellscript', 'shellscript'],
]);
export function Markdown(p: MarkdownProps) {
  function render(tokens: Token[], depth = 0): JSX.Element {
    if (depth > 50) return tokens.map((t) => t.raw).join('');
    const nested = (items: Token[] = []) => render(items, depth + 1);
    return tokens.map((token): JSX.Element => {
      switch (token.type) {
        case 'space':
          return null;
        case 'br':
          return <br />;
        case 'hr':
          return <hr />;
        case 'html':
          return token.raw;
        case 'escape':
          return token.text;
        case 'text':
          return token.tokens ? nested(token.tokens) : token.text;
        case 'paragraph':
          return <p>{nested(token.tokens)}</p>;
        case 'strong':
          return <strong>{nested(token.tokens)}</strong>;
        case 'em':
          return <em>{nested(token.tokens)}</em>;
        case 'del':
          return <del>{nested(token.tokens)}</del>;
        case 'codespan':
          return <Code>{token.text}</Code>;
        case 'code':
          return p.components?.code ? (
            p.components.code(token.text, token.lang)
          ) : (
            <CodeBlock
              language={languages.get((token.lang ?? '').split(/\s/)[0].toLowerCase()) ?? 'text'}
              code={token.text}
            />
          );
        case 'link': {
          const body = nested(token.tokens);
          if (!safeUrl(token.href)) return body;
          return p.components?.link ? (
            p.components.link(token.href, body)
          ) : (
            <Link href={token.href}>{body}</Link>
          );
        }
        case 'image':
          return token.text;
        case 'blockquote':
          return <Quote>{nested(token.tokens)}</Quote>;
        case 'heading': {
          const level = token.depth,
            body = nested(token.tokens);
          return p.components?.heading ? (
            p.components.heading(level, body)
          ) : (
            <Heading
              size={level === 1 ? 'lg' : level === 2 ? 'md' : level === 3 ? 'sm' : 'xs'}
              as={(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const)[level - 1]}
            >
              {body}
            </Heading>
          );
        }
        case 'list': {
          const list = token as Tokens.List;
          const items = list.items.map((i) => (
            <li>
              {i.task && <input type="checkbox" disabled checked={i.checked} />}
              {nested(i.tokens)}
            </li>
          ));
          return list.ordered ? <ol start={Number(list.start) || 1}>{items}</ol> : <ul>{items}</ul>;
        }
        case 'table': {
          const table = token as Tokens.Table;
          return (
            <Table>
              <thead>
                <tr>
                  {table.header.map((c) => (
                    <th scope="col" style={{ 'text-align': c.align ?? undefined }}>
                      {nested(c.tokens)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr>
                    {row.map((c) => (
                      <td style={{ 'text-align': c.align ?? undefined }}>{nested(c.tokens)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          );
        }
        default:
          return token.raw;
      }
    });
  }
  function parse(text: string): Token[] {
    try {
      return new Lexer({ gfm: true }).lex(text);
    } catch {
      return [{ type: 'text', raw: text, text }];
    }
  }
  // Keep completed blocks mounted while the next one streams. A reference
  // definition may change previously parsed links without changing their raw text.
  const blocks = createMemo<Token[]>((previous) =>
    parse(p.source).map((token, index) => {
      const old = previous?.[index];
      return old && old.raw === token.raw && JSON.stringify(old) === JSON.stringify(token) ? old : token;
    }),
  );
  return (
    <Prose class={p.class} id={p.id} dir={p.dir}>
      <For each={blocks()}>{(token) => render([token])}</For>
    </Prose>
  );
}
