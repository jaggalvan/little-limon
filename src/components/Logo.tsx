import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts } from '@/theme';

/** Logo provisional dibujado con SVG; reemplázalo por el SVG exportado de Figma. */
export function Logo({ textColor = colors.green }: { textColor?: string }) {
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel="Little Lemon">
      <Svg width={26} height={40} viewBox="0 0 26 40">
        <Path d="M10 6C2 8 0 18 3 26c2 6 8 10 14 11 1 0 2 1 3 2 0-2 1-3 2-4 5-8 4-19-1-25-3-4-7-5-11-4z" fill={colors.yellow} />
        <Path d="M8 10c2-7 8-9 15-8-3 1-4 4-8 5-2 1-5 1-7 3z" fill={colors.green} />
      </Svg>
      <Text style={[styles.text, { color: textColor }]}>LITTLE LEMON</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontFamily: fonts.serifMedium, fontSize: 17, letterSpacing: 3 },
});
