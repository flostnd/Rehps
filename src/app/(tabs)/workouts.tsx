import { Screen } from '@/components/screen';
import { WorkoutCard } from '@/components/workout-card';
import { workouts } from '@/data/mock';

export default function WorkoutsScreen() {
  return (
    <Screen>
      {workouts.map((workout) => (
        <WorkoutCard key={workout.id} workout={workout} />
      ))}
    </Screen>
  );
}
