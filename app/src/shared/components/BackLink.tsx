import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/shared/constants/theme';

export function BackLink({ label }: { label: string }) {
  return (
    <Pressable style={s.row} onPress={() => router.back()} hitSlop={8}>
      <Ionicons name="chevron-back" size={20} color={colors.primary} />
      <Text style={s.text}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  text: { color: colors.primary, fontWeight: '700', fontSize: 14 },
});
