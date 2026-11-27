import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius } from '@/shared/constants/theme';

export function Card({ style, ...props }: ViewProps) {
  return <View style={[s.card, style]} {...props} />;
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card, borderRadius: radius.lg, padding: 16,
    shadowColor: colors.primary, shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
});
