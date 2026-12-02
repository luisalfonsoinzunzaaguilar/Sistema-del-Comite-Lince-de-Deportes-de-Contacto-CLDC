import { Stack } from 'expo-router';
import { colors } from '@/shared/constants/theme';

export default function TalleresLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
