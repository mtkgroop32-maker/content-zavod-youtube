import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';

interface PracticeTaskProps {
  children: ReactNode;
}

function PracticeTask({ children }: PracticeTaskProps) {
  return (
    <div
      style={{
        border: '2px solid #3b82f6',
        borderRadius: 8,
        padding: '16px 20px',
        margin: '24px 0',
        backgroundColor: '#eff6ff',
      }}
    >
      <p
        style={{
          margin: '0 0 8px 0',
          fontWeight: 700,
          fontSize: 13,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#1d4ed8',
        }}
      >
        GSD Practice Task
      </p>
      <div style={{ margin: 0, color: '#1e3a5f' }}>{children}</div>
    </div>
  );
}

interface GSDNoteProps {
  children: ReactNode;
}

function GSDNote({ children }: GSDNoteProps) {
  return (
    <div
      style={{
        border: '1px solid #f59e0b',
        borderLeft: '4px solid #f59e0b',
        borderRadius: 4,
        padding: '12px 16px',
        margin: '16px 0',
        backgroundColor: '#fffbeb',
      }}
    >
      <p
        style={{
          margin: '0 0 6px 0',
          fontWeight: 600,
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#92400e',
        }}
      >
        GSD Note
      </p>
      <div style={{ margin: 0, color: '#451a03' }}>{children}</div>
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  PracticeTask,
  GSDNote,
};
