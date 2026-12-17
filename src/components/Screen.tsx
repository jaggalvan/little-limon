import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { images } from '@/lib/images';

import { AppHeader } from './AppHeader';

type Props = {
  children: ReactNode;
  /** Barra blanca superior; sin ella el contenido se centra (Sign In / Sign Up). */
  header?: boolean;
};

/** Fondo verde-amarillo con scroll y espacio para el teclado. */
export function Screen({ children, header = false }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {header && <AppHeader />}
      <ImageBackground source={images.background} style={styles.fill} imageStyle={styles.image} resizeMode="cover">
        {header && (
          <LinearGradient
            colors={['#0B2A1D', 'rgba(11,42,29,0)']}
            style={styles.topShade}
            pointerEvents="none"
          />
        )}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            !header && styles.centered,
            { paddingTop: header ? 16 : insets.top + 16, paddingBottom: insets.bottom + 24 },
          ]}
        >
          {children}
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  image: { width: '100%', height: '100%' },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 96 },
  content: { flexGrow: 1, paddingHorizontal: 24 },
  centered: { justifyContent: 'center' },
});
