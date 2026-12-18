import { requireOptionalNativeModule } from 'expo';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import type { LiveActivity } from 'expo-widgets';

import type { WorkoutActivityProps } from '@/live-activity/workout-activity';
import { parseDecimal, type LiveExercise, type LiveSet } from '@/utils/session';
import { formatNumber } from '@/utils/format';

type Target = 'reps-minus' | 'reps-plus' | 'set-done';

// In Expo Go fehlt das native Modul; dann läuft das Training einfach ohne Live Activity.
const available = Platform.OS === 'ios' && requireOptionalNativeModule('ExpoWidgets') !== null;

function loadModules() {
  if (!available) return null;
  /* eslint-disable @typescript-eslint/no-require-imports */
  const activity = require('@/live-activity/workout-activity') as typeof import('@/live-activity/workout-activity');
  const widgets = require('expo-widgets') as typeof import('expo-widgets');
  /* eslint-enable @typescript-eslint/no-require-imports */
  return { factory: activity.default, addUserInteractionListener: widgets.addUserInteractionListener };
}

export interface CurrentSet {
  exercise: LiveExercise;
  set: LiveSet;
  index: number;
}

export function findCurrentSet(exercises: LiveExercise[]): CurrentSet | undefined {
  for (const exercise of exercises) {
    const index = exercise.sets.findIndex((s) => !s.done);
    if (index >= 0) return { exercise, set: exercise.sets[index], index };
  }
  return undefined;
}

function buildProps(workoutName: string, startedAt: Date, exercises: LiveExercise[]): WorkoutActivityProps {
  const all = exercises.flatMap((e) => e.sets);
  const current = findCurrentSet(exercises);
  const weight = current ? parseDecimal(current.set.weightKg) : undefined;
  return {
    workoutName,
    startedAt: startedAt.getTime(),
    exerciseName: current?.exercise.name ?? '',
    setLabel: current ? `Satz ${current.index + 1} von ${current.exercise.sets.length}` : '',
    reps: current ? Math.round(parseDecimal(current.set.reps) ?? 0) : 0,
    weight: weight ? `${formatNumber(weight)} kg` : '',
    done: all.filter((s) => s.done).length,
    total: all.length,
  };
}

/**
 * Spiegelt das laufende Training in eine Live Activity (Dynamic Island / Sperrbildschirm)
 * und leitet die Buttons dort an `onAction` weiter.
 */
export function useWorkoutLiveActivity(options: {
  workoutName: string;
  startedAt: Date;
  exercises: LiveExercise[];
  onAction: (target: Target, current: CurrentSet) => void;
}) {
  const { workoutName, startedAt, exercises, onAction } = options;
  const instanceRef = useRef<LiveActivity<WorkoutActivityProps> | null>(null);
  const latest = useRef({ exercises, onAction });
  useEffect(() => {
    latest.current = { exercises, onAction };
  });

  useEffect(() => {
    const modules = loadModules();
    if (!modules) return;

    try {
      // Reste eines abgebrochenen Trainings (z. B. nach App-Absturz) aufräumen.
      for (const old of modules.factory.getInstances()) void old.end('immediate');
      instanceRef.current = modules.factory.start(buildProps(workoutName, startedAt, latest.current.exercises));
    } catch (e) {
      console.warn('Live Activity konnte nicht gestartet werden', e);
    }

    const subscription = modules.addUserInteractionListener((event) => {
      // Bei Live Activities ist `source` die ID der Instanz, nicht der Name der Activity.
      if (!instanceRef.current || event.source !== instanceRef.current.getId()) return;
      const current = findCurrentSet(latest.current.exercises);
      if (!current) return;
      if (event.target === 'reps-minus' || event.target === 'reps-plus' || event.target === 'set-done') {
        latest.current.onAction(event.target, current);
      }
    });

    return () => {
      subscription.remove();
      const instance = instanceRef.current;
      instanceRef.current = null;
      if (instance) void instance.end('immediate').catch(() => {});
    };
  }, [workoutName, startedAt]);

  useEffect(() => {
    const instance = instanceRef.current;
    if (!instance) return;
    void Promise.resolve(instance.update(buildProps(workoutName, startedAt, exercises))).catch(() => {});
  }, [workoutName, startedAt, exercises]);
}
