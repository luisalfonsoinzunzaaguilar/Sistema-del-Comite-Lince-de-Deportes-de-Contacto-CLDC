import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/shared/constants/theme';

export function HeaderBar({ onMenu }: { onMenu: () => void }) {
  return (
    <View style={s.row}>
      <Pressable onPress={onMenu} hitSlop={12} accessibilityLabel="Abrir menú">
        <Ionicons name="menu" size={30} color={colors.primary} />
      </Pressable>
      <View style={s.brand}>
        <View style={s.seal}>
          <Text style={s.sealText}>U</Text>
        </View>
        <Text style={s.brandText}>UAdeO</Text>
      </View>
      <View style={{ width: 30 }} />
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seal: {
    width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sealText: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  brandText: { color: colors.primary, fontSize: 26, fontWeight: '800', letterSpacing: 0.5 },
});
