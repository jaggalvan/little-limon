import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth';
import { useReservationDraft } from '@/context/reservation-draft';
import { colors, fonts } from '@/theme';

import { Logo } from './Logo';

/** 'Ana Pérez' -> 'AP' */
function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1] : '';
  return `${words[0].charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { reset } = useReservationDraft();
  const [menuOpen, setMenuOpen] = useState(false);

  const options = [
    { label: 'Home', icon: 'home', onPress: () => router.dismissTo('/') },
    { label: 'Book a table', icon: 'calendar', onPress: () => { reset(); router.navigate('/reserve'); } },
    { label: 'Profile', icon: 'user', onPress: () => router.navigate('/profile') },
    { label: 'Sign out', icon: 'log-out', onPress: () => { void signOut(); } },
  ] as const;

  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: insets.top + 72 }]}>
      <Pressable onPress={() => setMenuOpen(true)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Open menu">
        <Feather name="menu" size={34} color={colors.green} />
      </Pressable>
      <Logo />
      <Pressable
        onPress={() => router.navigate('/profile')}
        hitSlop={6}
        style={styles.avatar}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
      >
        <Text style={styles.avatarText}>{initials(user?.fullName ?? '')}</Text>
      </Pressable>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)} accessibilityLabel="Close menu">
          {/* Evita que tocar el panel lo cierre. */}
          <Pressable style={[styles.panel, { paddingTop: insets.top + 24 }]}>
            <Text style={styles.name}>{user?.fullName}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            {options.map((option) => (
              <Pressable
                key={option.label}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
                onPress={() => { setMenuOpen(false); option.onPress(); }}
              >
                <Feather name={option.icon} size={20} color={colors.green} />
                <Text style={styles.optionText}>{option.label}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  panel: { width: 280, height: '100%', backgroundColor: colors.white, paddingHorizontal: 20 },
  name: { fontFamily: fonts.serifMedium, fontSize: 28, color: colors.black },
  email: { fontFamily: fonts.body, fontSize: 14, color: colors.grayText, marginBottom: 16 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52, borderRadius: 8 },
  pressed: { backgroundColor: colors.chip },
  optionText: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.black },
});
