import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { useReservationDraft } from '@/context/reservation-draft';
import { loadMenu } from '@/db/menu';
import { images } from '@/lib/images';
import { menuImageSource } from '@/lib/menu-api';
import { colors, fonts } from '@/theme';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [menu, setMenu] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [category, setCategory] = useState(null);

  const load = useCallback(() => {
    setStatus('loading');
    loadMenu(db).then(
      (rows) => { setMenu(rows); setStatus('ready'); },
      (error) => { console.warn(error); setStatus('error');  },
    );
  }, [db]);

  useEffect(load, [load]);

  // Las categorías salen del menú descargado, no están fijas en el código.
  const categories = [...new Set(menu.map((item) => item.category))];
  const items = category ? menu.filter((item) => item.category === category) : menu;

  return (
    <View style={styles.page}>
      <AppHeader />
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Dish item={item} />}
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={
          status === 'error' ? (
            <View style={styles.empty}>
              <Text style={styles.dishText}>We could not load the menu. Check your connection.</Text>
              <Button title="Try again" onPress={load} />
            </View>
          ) : status === 'loading' ? (
            <ActivityIndicator style={styles.empty} color={colors.green} size="large" />
          ) : undefined
        }
        ListHeaderComponent={
          <>
            <Hero />
            <Text style={styles.section} accessibilityRole="header">ORDER FOR DELIVERY!</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {categories.map((name) => {
                const active = name === category;
                return (
                  <Pressable
                    key={name}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    // Tocar la categoría activa vuelve a mostrar todo el menú.
                    onPress={() => setCategory(active ? null : name)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        }
      />
    </View>
  );
}

function Hero() {
  const router = useRouter();
  const { reset } = useReservationDraft();
  return (
    <ImageBackground source={images.background} style={styles.hero} imageStyle={styles.heroBackground}>
      <View style={styles.heroTint} />
      <Text style={styles.heroTitle} accessibilityRole="header">Little Lemon</Text>
      <Text style={styles.heroCity}>Chicago</Text>
      <View style={styles.heroRow}>
        <Text style={styles.heroText}>
          We are a family owned Mediterranean restaurant, focused on traditional recipes served with a modern twist.
        </Text>
        <Image source={images.hero} style={styles.heroImage} accessibilityLabel="Chef holding a tray of bruschettas" />
      </View>
      <Button
        title="Reserve a table"
        style={styles.heroButton}
        onPress={() => { reset(); router.navigate('/reserve'); }}
      />
    </ImageBackground>
  );
}

function Dish({ item }) {
  const source = menuImageSource(item.image);
  const [failed, setFailed] = useState(false);
  return (
    <View style={styles.dish}>
      <View style={styles.dishInfo}>
        <Text style={styles.dishName}>{item.name}</Text>
        <Text style={styles.dishText} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.dishPrice}>{`$${item.price.toFixed(2)}`}</Text>
      </View>
      {source !== null && !failed ? (
        // expo-image guarda la foto en disco, así también se ve sin conexión.
        <Image
          source={source}
          style={styles.dishImage}
          contentFit="cover"
          cachePolicy="disk"
          transition={200}
          onError={() => setFailed(true)}
          accessibilityLabel={item.name}
        />
      ) : (
        <View style={[styles.dishImage, styles.dishFallback]}>
          <MaterialCommunityIcons name="silverware-fork-knife" size={28} color={colors.green} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  hero: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 26, overflow: 'hidden' },
  heroBackground: { width: '100%', height: '100%' },
  heroTint: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(84,110,58,0.78)' },
  heroTitle: { fontFamily: fonts.serifMedium, fontSize: 58, lineHeight: 58, color: colors.yellow },
  heroCity: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 34, color: colors.white },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 14, marginTop: 16 },
  heroText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 20, color: colors.white },
  heroImage: { width: 138, height: 138, borderRadius: 16 },
  heroButton: { alignSelf: 'flex-start', marginTop: 14 },
  section: { fontFamily: fonts.bodyExtraBold, fontSize: 19, color: colors.black, marginTop: 22, marginHorizontal: 14 },
  chips: { gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  chip: { backgroundColor: colors.chip, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: colors.green },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.green, textTransform: 'capitalize' },
  chipTextActive: { color: colors.white },
  divider: { height: 1, backgroundColor: colors.divider, marginHorizontal: 14 },
  dish: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 16 },
  dishInfo: { flex: 1, gap: 6 },
  dishName: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.black },
  dishText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 19, color: colors.grayText },
  dishPrice: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.green },
  dishImage: { width: 78, height: 78, backgroundColor: colors.chip },
  dishFallback: { alignItems: 'center', justifyContent: 'center' },
  empty: { padding: 24, gap: 16 },
});
