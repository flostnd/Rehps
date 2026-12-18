import { Button, HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  buttonBorderShape,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  monospacedDigit,
  padding,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

export type WorkoutActivityProps = {
  workoutName: string;
  /** Startzeit in ms seit Epoch; der Timer zählt nativ hoch, ohne dass die App updaten muss. */
  startedAt: number;
  /** Leer, wenn alle Sätze erledigt sind. */
  exerciseName: string;
  setLabel: string;
  reps: number;
  weight: string;
  done: number;
  total: number;
};

/** Button-Targets, die die App in `addUserInteractionListener` auswertet. */
export const WorkoutActivityTargets = {
  repsMinus: 'reps-minus',
  repsPlus: 'reps-plus',
  setDone: 'set-done',
} as const;

const WorkoutActivity = (props: WorkoutActivityProps, environment: LiveActivityEnvironment) => {
  'widget';
  // Alles muss innerhalb der Funktion stehen: sie läuft isoliert im Widget-Prozess.
  const accent = environment.isLuminanceReduced ? '#FFFFFF' : '#FF6B4A';
  const success = '#3CCB85';
  const started = new Date(props.startedAt);
  const allDone = props.exerciseName === '';

  const timer = (size: number) => (
    <Text date={started} dateStyle="timer" modifiers={[font({ size, weight: 'bold' }), monospacedDigit()]} />
  );

  const controls = allDone ? (
    <HStack>
      <Image systemName="checkmark.circle.fill" color={success} />
      <Text modifiers={[font({ weight: 'semibold' })]}>Alle Sätze erledigt</Text>
      <Spacer />
    </HStack>
  ) : (
    <HStack spacing={10}>
      <VStack alignment="leading" spacing={2}>
        <Text modifiers={[font({ weight: 'semibold', size: 16 }), lineLimit(1)]}>{props.exerciseName}</Text>
        <Text modifiers={[font({ size: 13 }), foregroundStyle('#9BA1A6'), lineLimit(1)]}>
          {props.weight ? `${props.setLabel} · ${props.weight}` : props.setLabel}
        </Text>
      </VStack>
      <Spacer />
      <Button
        target="reps-minus"
        modifiers={[buttonStyle('bordered'), buttonBorderShape('circle'), tint('#FFFFFF')]}>
        <Image systemName="minus" size={16} />
      </Button>
      <VStack spacing={0}>
        <Text modifiers={[font({ size: 24, weight: 'bold' }), monospacedDigit(), frame({ minWidth: 34 })]}>
          {String(props.reps)}
        </Text>
        <Text modifiers={[font({ size: 10 }), foregroundStyle('#9BA1A6')]}>Wdh.</Text>
      </VStack>
      <Button
        target="reps-plus"
        modifiers={[buttonStyle('bordered'), buttonBorderShape('circle'), tint('#FFFFFF')]}>
        <Image systemName="plus" size={16} />
      </Button>
      <Button
        target="set-done"
        modifiers={[buttonStyle('borderedProminent'), buttonBorderShape('circle'), tint(success)]}>
        <Image systemName="checkmark" size={16} />
      </Button>
    </HStack>
  );

  return {
    banner: (
      <VStack spacing={10} modifiers={[padding({ all: 14 })]}>
        <HStack>
          <Image systemName="figure.strengthtraining.traditional" color={accent} />
          <Text modifiers={[font({ weight: 'semibold' }), lineLimit(1)]}>{props.workoutName}</Text>
          <Spacer />
          {timer(20)}
        </HStack>
        {controls}
      </VStack>
    ),
    compactLeading: <Image systemName="figure.strengthtraining.traditional" color={accent} />,
    compactTrailing: (
      <Text
        date={started}
        dateStyle="timer"
        modifiers={[font({ weight: 'semibold' }), monospacedDigit(), foregroundStyle(accent), frame({ maxWidth: 56 })]}
      />
    ),
    minimal: <Image systemName="figure.strengthtraining.traditional" color={accent} />,
    expandedLeading: (
      <VStack alignment="leading" spacing={2} modifiers={[padding({ leading: 6 })]}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle('#9BA1A6'), lineLimit(1)]}>{props.workoutName}</Text>
        {timer(26)}
      </VStack>
    ),
    expandedTrailing: (
      <VStack alignment="trailing" spacing={2} modifiers={[padding({ trailing: 6 })]}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle('#9BA1A6')]}>Sätze</Text>
        <Text modifiers={[font({ size: 22, weight: 'bold' }), monospacedDigit(), foregroundStyle(accent)]}>
          {`${props.done}/${props.total}`}
        </Text>
      </VStack>
    ),
    expandedBottom: <VStack modifiers={[padding({ horizontal: 6, top: 4 })]}>{controls}</VStack>,
  };
};

export default createLiveActivity('WorkoutActivity', WorkoutActivity);
