import { Link } from '@tanstack/react-router';
import { useLessons } from '../stores/lessonStore.js';
import type { LessonListItem } from '../api/lessons.js';

function LockedIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function UnlockedIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 9.9-1" />
    </svg>
  );
}

function CompletedIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

interface LessonRowProps {
  lesson: LessonListItem;
}

function LessonRow({ lesson }: LessonRowProps) {
  const isLocked = lesson.status === 'locked';
  const isCompleted = lesson.status === 'completed';

  const iconColor = isLocked ? '#9ca3af' : isCompleted ? '#16a34a' : '#3b82f6';
  const textColor = isLocked ? '#9ca3af' : isCompleted ? '#15803d' : '#111827';

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '6px 8px',
    borderRadius: 4,
    cursor: isLocked ? 'not-allowed' : 'pointer',
    textDecoration: 'none',
    color: textColor,
    fontSize: 14,
    lineHeight: 1.4,
    transition: 'background-color 0.1s',
  };

  const icon = isLocked ? (
    <span style={{ color: iconColor, flexShrink: 0 }}>
      <LockedIcon />
    </span>
  ) : isCompleted ? (
    <span style={{ color: iconColor, flexShrink: 0 }}>
      <CompletedIcon />
    </span>
  ) : (
    <span style={{ color: iconColor, flexShrink: 0 }}>
      <UnlockedIcon />
    </span>
  );

  const label = (
    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
      {lesson.title}
    </span>
  );

  if (isLocked) {
    return (
      <div
        style={rowStyle}
        role="listitem"
        aria-disabled="true"
        title={`Locked: ${lesson.unlockDescription}`}
      >
        {icon}
        {label}
      </div>
    );
  }

  return (
    <Link
      to="/lesson/$lessonId"
      params={{ lessonId: lesson.id }}
      style={rowStyle}
      activeProps={{ style: { ...rowStyle, backgroundColor: '#eff6ff', fontWeight: 600 } }}
      role="listitem"
    >
      {icon}
      {label}
    </Link>
  );
}

export function CourseTree() {
  const { lessons, isLoading, isError } = useLessons();

  if (isLoading) {
    return (
      <nav
        aria-label="Course navigation"
        style={{ padding: '16px 12px', color: '#9ca3af', fontSize: 13 }}
      >
        Loading lessons...
      </nav>
    );
  }

  if (isError) {
    return (
      <nav
        aria-label="Course navigation"
        style={{ padding: '16px 12px', color: '#ef4444', fontSize: 13 }}
      >
        Could not load lessons.
      </nav>
    );
  }

  return (
    <nav aria-label="Course navigation" style={{ padding: '8px 0' }}>
      <p
        style={{
          margin: '0 0 8px 0',
          padding: '0 8px',
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#6b7280',
        }}
      >
        Lessons
      </p>
      <div role="list">
        {lessons.map((lesson) => (
          <LessonRow key={lesson.id} lesson={lesson} />
        ))}
      </div>
    </nav>
  );
}
