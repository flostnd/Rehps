import type { MuscleGroup } from '@/types/fitness';

export const muscleGroupLabels: Record<MuscleGroup, string> = {
  chest: 'Brust',
  back: 'Rücken',
  legs: 'Beine',
  shoulders: 'Schultern',
  arms: 'Arme',
  core: 'Rumpf',
  full_body: 'Ganzkörper',
};

export const muscleGroups = Object.keys(muscleGroupLabels) as MuscleGroup[];
