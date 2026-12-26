import list from '@iconify-icons/material-symbols/list-alt';
import book from '@iconify-icons/material-symbols/menu-book-outline';
import palette from '@iconify-icons/material-symbols/palette-outline';
import font from '@iconify-icons/material-symbols/text-fields';
import { Icon, Link, Separator, Sidebar } from 'iu';
export default function Example() {
  return (
    <div style={{ 'max-inline-size': '18em' }}>
      <Sidebar label="Library">
        <Link href="#/getting-started">
          <Icon icon={book} />
          Getting started
        </Link>
        <Link href="#/components" aria-current="page">
          <Icon icon={list} />
          Components
        </Link>
        <Separator decorative />
        <Link href="#/colors">
          <Icon icon={palette} />
          Colors
        </Link>
        <Link href="#/typography">
          <Icon icon={font} />
          Typography
        </Link>
      </Sidebar>
    </div>
  );
}
