import type { ReactNode } from 'react';

interface PanelProps {
  title?: string;
  tag?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Render children without the default padded body wrapper. */
  flush?: boolean;
}

/** Instrument-style bezelled panel with an optional header and tag. */
export function Panel({ title, tag, children, className, bodyClassName, flush }: PanelProps) {
  return (
    <section className={`panel${className ? ` ${className}` : ''}`}>
      {(title || tag) && (
        <div className="panel-head">
          {title && <h2 className="panel-title">{title}</h2>}
          {tag && <span className="panel-tag">{tag}</span>}
        </div>
      )}
      {flush ? children : <div className={`panel-body${bodyClassName ? ` ${bodyClassName}` : ''}`}>{children}</div>}
    </section>
  );
}
