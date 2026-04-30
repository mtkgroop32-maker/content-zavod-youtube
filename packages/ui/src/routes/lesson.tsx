import { useParams } from '@tanstack/react-router';
import { LessonViewer } from '../components/LessonViewer.js';

export function LessonRoute() {
  const { lessonId } = useParams({ from: '/lesson/$lessonId' });
  return <LessonViewer lessonId={lessonId} />;
}
