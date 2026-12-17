import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

type SheetProps = { visible: boolean; title: string; onClose: () => void; children: ReactNode };

/** Panel inferior donde se elige fecha, hora o número de personas. */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={[styles.panel, { paddingBottom: insets.bottom + 20 }]}>
          <Text style={styles.title}>{title}</Text>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type OptionSheetProps<T> = {
  visible: boolean;
  title: string;
  options: { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
  onClose: () => void;
};

export function OptionSheet<T extends string | number>({
  visible, title, options, selected, onSelect, onClose,
}: OptionSheetProps<T>) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      <ScrollView style={styles.list}>
        {options.length === 0 && <Text style={styles.empty}>No tables left for this day. Please pick another date.</Text>}
        {options.map((option) => {
          const active = option.value === selected;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.option, active && styles.optionActive]}
              onPress={() => { onSelect(option.value); onClose(); }}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  panel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  title: { fontFamily: fonts.serifMedium, fontSize: 28, color: colors.green, marginBottom: 8 },
  list: { maxHeight: 340 },
  option: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10 },
  optionActive: { backgroundColor: colors.yellow },
  optionText: { fontFamily: fonts.body, fontSize: 17, color: colors.black },
  optionTextActive: { fontFamily: fonts.bodyBold },
  empty: { fontFamily: fonts.body, fontSize: 16, color: colors.grayText, paddingVertical: 16 },
});
