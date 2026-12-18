import type { CompletedWorkout, Exercise, UserProfile, Workout } from '@/types/fitness';

const exercises: Record<string, Exercise> = {
  squat: { id: 'squat', name: 'Kniebeuge', muscleGroup: 'legs' },
  bench: { id: 'bench', name: 'Bankdrücken', muscleGroup: 'chest' },
  row: { id: 'row', name: 'Rudern', muscleGroup: 'back' },
  press: { id: 'press', name: 'Schulterdrücken', muscleGroup: 'shoulders' },
  plank: { id: 'plank', name: 'Plank', muscleGroup: 'core' },
  burpee: { id: 'burpee', name: 'Burpees', muscleGroup: 'full_body' },
};

export const workouts: Workout[] = [
  {
    id: 'push-pull',
    name: 'Ganzkörper Kraft',
    description: 'Klassisches Krafttraining für den ganzen Körper.',
    durationMin: 45,
    exercises: [
      { exercise: exercises.squat, sets: [{ reps: 8, weightKg: 60 }, { reps: 8, weightKg: 60 }, { reps: 8, weightKg: 60 }] },
      { exercise: exercises.bench, sets: [{ reps: 8, weightKg: 50 }, { reps: 8, weightKg: 50 }, { reps: 8, weightKg: 50 }] },
      { exercise: exercises.row, sets: [{ reps: 10, weightKg: 40 }, { reps: 10, weightKg: 40 }, { reps: 10, weightKg: 40 }] },
    ],
  },
  {
    id: 'hiit',
    name: 'HIIT Kurz',
    description: 'Kurze, intensive Einheit ohne Geräte.',
    durationMin: 20,
    exercises: [
      { exercise: exercises.burpee, sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }] },
      { exercise: exercises.plank, sets: [{ reps: 1 }, { reps: 1 }] },
    ],
  },
  {
    id: 'upper',
    name: 'Oberkörper',
    durationMin: 35,
    exercises: [
      { exercise: exercises.press, sets: [{ reps: 10, weightKg: 25 }, { reps: 10, weightKg: 25 }] },
      { exercise: exercises.row, sets: [{ reps: 12, weightKg: 35 }, { reps: 12, weightKg: 35 }] },
    ],
  },
];

export const history: CompletedWorkout[] = [
  { id: 'h1', workoutId: 'push-pull', completedAt: '2026-12-15T18:00:00Z', durationMin: 47, calories: 380 },
  { id: 'h2', workoutId: 'hiit', completedAt: '2026-12-16T07:30:00Z', durationMin: 21, calories: 260 },
  { id: 'h3', workoutId: 'upper', completedAt: '2026-12-17T18:15:00Z', durationMin: 33, calories: 290 },
];

export const profile: UserProfile = {
  name: 'Athlet',
  weeklyGoal: 4,
  weightKg: 78,
  heightCm: 180,
};

export function getWorkout(id: string): Workout | undefined {
  return workouts.find((w) => w.id === id);
}
