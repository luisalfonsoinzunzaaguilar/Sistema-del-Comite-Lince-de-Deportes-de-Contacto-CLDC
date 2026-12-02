import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/shared/constants/theme';
import { useAuth } from '@/shared/hooks/useAuth';

export function UserMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { signOut } = useAuth();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <View style={s.sheet}>
          <Pressable
            onPress={() => {
              onClose();
              void signOut();
            }}
          >
            <Text style={s.item}>Cerrar sesión</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(59,18,38,0.35)', justifyContent: 'flex-start' },
  sheet: {
    marginTop: 90,
    marginHorizontal: 16,
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    minWidth: 200,
  },
  item: { color: colors.primary, fontWeight: '700', fontSize: 16 },
});
