import type { UserProfile, WorkoutInput } from '@/types/fitness';

/** Startbestand für den lokalen Speicher. */
export const seedWorkouts: (WorkoutInput & { id: string })[] = [
  {
    id: 'seed-full-body',
    name: 'Ganzkörper Kraft',
    description: 'Klassisches Krafttraining für den ganzen Körper.',
    durationMin: 45,
    exercises: [
      { name: 'Kniebeuge', muscleGroup: 'legs', sets: [{ reps: 8, weightKg: 60 }, { reps: 8, weightKg: 60 }, { reps: 8, weightKg: 60 }] },
      { name: 'Bankdrücken', muscleGroup: 'chest', sets: [{ reps: 8, weightKg: 50 }, { reps: 8, weightKg: 50 }, { reps: 8, weightKg: 50 }] },
      { name: 'Rudern', muscleGroup: 'back', sets: [{ reps: 10, weightKg: 40 }, { reps: 10, weightKg: 40 }, { reps: 10, weightKg: 40 }] },
    ],
  },
  {
    id: 'seed-hiit',
    name: 'HIIT Kurz',
    description: 'Kurze, intensive Einheit ohne Geräte.',
    durationMin: 20,
    exercises: [
      { name: 'Burpees', muscleGroup: 'full_body', sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }] },
      { name: 'Plank', muscleGroup: 'core', sets: [{ reps: 1 }, { reps: 1 }] },
    ],
  },
  {
    id: 'seed-upper',
    name: 'Oberkörper',
    durationMin: 35,
    exercises: [
      { name: 'Schulterdrücken', muscleGroup: 'shoulders', sets: [{ reps: 10, weightKg: 25 }, { reps: 10, weightKg: 25 }] },
      { name: 'Rudern', muscleGroup: 'back', sets: [{ reps: 12, weightKg: 35 }, { reps: 12, weightKg: 35 }] },
    ],
  },
];

// TODO: Trainingsprofil ebenfalls über ein Repository laden, sobald es bearbeitbar wird.
export const profile: UserProfile = {
  weeklyGoal: 4,
  weightKg: 78,
  heightCm: 180,
};
