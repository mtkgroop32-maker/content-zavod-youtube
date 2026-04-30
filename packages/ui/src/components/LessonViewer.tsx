import { Component, useState, useEffect } from 'react';
import type { ReactNode, ErrorInfo, ComponentType } from 'react';
import { MDXProvider } from '@mdx-js/react';
import { useLesson } from '../stores/lessonStore.js';
import { mdxComponents } from './mdx-components.js';

// ---------------------------------------------------------------------------
// Error boundary for MDX render failures
// ---------------------------------------------------------------------------

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class MDXErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unknown render error',
    };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('[LessonViewer] MDX render error:', error, info.componentStack);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: 24,
            border: '1px solid #fca5a5',
            borderRadius: 8,
            backgroundColor: '#fff1f2',
            color: '#991b1b',
          }}
        >
          <p style={{ margin: '0 0 8px 0', fontWeight: 600 }}>This lesson failed to render.</p>
          <p style={{ margin: '0 0 16px 0', fontSize: 13 }}>{this.state.message}</p>
          <button
            onClick={() => this.setState({ hasError: false, message: '' })}
            style={{
              padding: '6px 14px',
              border: '1px solid #fca5a5',
              borderRadius: 4,
              background: 'white',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Minimal CSS for rehype-pretty-code output
// ---------------------------------------------------------------------------

const PRETTY_CODE_STYLES = `
  [data-rehype-pretty-code-figure] pre {
    margin: 0;
    padding: 16px;
    overflow-x: auto;
    border-radius: 6px;
    font-size: 13px;
    line-height: 1.6;
    background: #0d1117 !important;
  }
  [data-rehype-pretty-code-figure] code {
    font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
    counter-reset: none;
  }
  [data-rehype-pretty-code-figure] {
    margin: 20px 0;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid #30363d;
  }
`;

// ---------------------------------------------------------------------------
// useMDXModule — dynamically imports the compiled MDX component for a lesson
// ---------------------------------------------------------------------------

// Vite glob import — resolves all .mdx files in the lessons directory at build time.
const MDX_MODULES = import.meta.glob<{ default: ComponentType }>('../lessons/**/*.mdx');

function useMDXModule(lessonId: string): ComponentType | null {
  const [LessonComponent, setLessonComponent] = useState<ComponentType | null>(null);

  useEffect(() => {
    const key = `../lessons/${lessonId}/lesson.mdx`;
    const loader = MDX_MODULES[key];
    if (!loader) {
      console.warn(`[LessonViewer] No MDX module found for key: ${key}`);
      return;
    }
    let cancelled = false;
    loader()
      .then((mod) => {
        if (!cancelled) setLessonComponent(() => mod.default);
      })
      .catch((err: unknown) => {
        console.error(`[LessonViewer] Failed to load MDX for ${lessonId}:`, err);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  return LessonComponent;
}

// ---------------------------------------------------------------------------
// LessonViewer
// ---------------------------------------------------------------------------

interface LessonViewerProps {
  lessonId: string;
}

export function LessonViewer({ lessonId }: LessonViewerProps) {
  const { data, isLoading, isError } = useLesson(lessonId);

  if (isLoading) {
    return <p style={{ color: '#6b7280', padding: '24px 0' }}>Loading lesson...</p>;
  }

  if (isError || data === null) {
    return (
      <div style={{ padding: '24px 0', color: '#dc2626' }}>
        <p style={{ margin: 0 }}>
          <strong>Lesson not found.</strong> The lesson "{lessonId}" does not exist or the bridge
          is not running.
        </p>
      </div>
    );
  }

  const { manifest, progress } = data;

  if (progress.status === 'locked') {
    return (
      <div
        style={{
          padding: 32,
          border: '2px dashed #d1d5db',
          borderRadius: 8,
          textAlign: 'center',
          color: '#6b7280',
          marginTop: 24,
        }}
      >
        <p style={{ fontSize: 32, margin: '0 0 12px 0' }}>🔒</p>
        <p style={{ fontWeight: 600, fontSize: 18, margin: '0 0 8px 0', color: '#374151' }}>
          Lesson Locked
        </p>
        <p style={{ margin: '0 0 16px 0', fontSize: 14 }}>{manifest.unlockDescription}</p>
      </div>
    );
  }

  // Dynamic import of the compiled MDX component
  const LessonContent = useMDXModule(lessonId);

  return (
    <article style={{ maxWidth: 720 }}>
      <style>{PRETTY_CODE_STYLES}</style>
      <header style={{ marginBottom: 32 }}>
        <p
          style={{
            margin: '0 0 6px 0',
            fontSize: 12,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#6b7280',
            fontWeight: 600,
          }}
        >
          {manifest.track.toUpperCase()} — {manifest.estimatedMinutes} min
        </p>
        <h1 style={{ margin: '0 0 8px 0', fontSize: 28, fontWeight: 700, color: '#111827' }}>
          {manifest.title}
        </h1>
        <p style={{ margin: 0, color: '#4b5563', fontSize: 15 }}>{manifest.description}</p>
      </header>

      <MDXErrorBoundary>
        {LessonContent === null ? (
          <p style={{ color: '#9ca3af' }}>Rendering lesson content...</p>
        ) : (
          <MDXProvider components={mdxComponents}>
            <LessonContent />
          </MDXProvider>
        )}
      </MDXErrorBoundary>
    </article>
  );
}
