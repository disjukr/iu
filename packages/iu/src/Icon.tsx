type IconData = { body: string; width?: number; height?: number; left?: number; top?: number };

export type IconProps = { icon: IconData; size?: string | number };

/** Decorative SVG for trusted icon data imported from icon packages. */
export function Icon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`${props.icon.left ?? 0} ${props.icon.top ?? 0} ${props.icon.width ?? 24} ${props.icon.height ?? 24}`}
      width={props.size ?? '1em'}
      height={props.size ?? '1em'}
      aria-hidden="true"
      style={{ display: 'inline-block', 'vertical-align': '-0.125em', 'flex-shrink': 0 }}
      innerHTML={props.icon.body}
    />
  );
}
