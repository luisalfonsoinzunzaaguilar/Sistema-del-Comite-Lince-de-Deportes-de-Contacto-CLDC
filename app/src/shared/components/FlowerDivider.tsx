import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/shared/constants/theme';

export function FlowerDivider() {
  return (
    <View style={s.row}>
      <View style={s.line} />
      <Ionicons name="flower-outline" size={22} color={colors.primary} />
      <View style={s.line} />
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
});
