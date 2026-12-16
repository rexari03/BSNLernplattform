import {
  Chapter,
  ExerciseItem,
  Flashcard,
  GlossaryEntry,
  LearningPath,
  Lesson,
  QuizQuestion,
} from '../types/course';
import { ch1EinfuehrungShell } from './chapters/ch1-einfuehrung-shell';
import { ch2Prozesse } from './chapters/ch2-prozesse';
import { ch3Hauptspeicher } from './chapters/ch3-hauptspeicher';
import { ch4Dateisysteme } from './chapters/ch4-dateisysteme';
import { ch5Netze } from './chapters/ch5-netze';
import {
  part1Exercises,
  part1Flashcards,
  part1Glossary,
} from './extras/part1-extras';
import {
  learningPaths as part2LearningPaths,
  part2Exercises,
  part2Flashcards,
  part2Glossary,
} from './extras/part2-extras';

export const chapters: Chapter[] = [
  ch1EinfuehrungShell,
  ch2Prozesse,
  ch3Hauptspeicher,
  ch4Dateisysteme,
  ch5Netze,
];

export const learningPaths: LearningPath[] = [...part2LearningPaths];
export const allExercises: ExerciseItem[] = [...part1Exercises, ...part2Exercises];
export const allFlashcards: Flashcard[] = [...part1Flashcards, ...part2Flashcards];
export const allGlossaryEntries: GlossaryEntry[] = [...part1Glossary, ...part2Glossary];

export const allLessons: Lesson[] = chapters.flatMap((c) => c.lessons);

export const allQuizQuestions: QuizQuestion[] = allLessons.flatMap((l) => l.quiz);

export function getChapterById(chapterId: string): Chapter | undefined {
  return chapters.find((c) => c.id === chapterId);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return allLessons.find((l) => l.id === lessonId);
}

export function getAdjacentLessons(lessonId: string): { prev?: Lesson; next?: Lesson } {
  const idx = allLessons.findIndex((l) => l.id === lessonId);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? allLessons[idx - 1] : undefined,
    next: idx < allLessons.length - 1 ? allLessons[idx + 1] : undefined,
  };
}
