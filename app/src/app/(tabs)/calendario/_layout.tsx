import { Stack } from 'expo-router';
import { colors } from '@/shared/constants/theme';

export default function CalendarioLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
