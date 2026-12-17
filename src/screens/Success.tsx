import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Screen } from '@/components/Screen';
import { colors, fonts } from '@/theme';

export default function SuccessScreen() {
  const router = useRouter();
  return (
    <Screen header>
      <BackButton label="Back to home" onPress={() => router.dismissTo('/')} />
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header">{'Your reservation\nhas been confirmed!'}</Text>
        <Text style={styles.subtitle}>We look forward to welcoming you.</Text>
        <Text style={styles.text}>
          Feel free to review your reservation details in the{' '}
          <Text style={styles.link} accessibilityRole="link" onPress={() => router.navigate('/profile')}>profile section</Text>.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { marginTop: 150, alignItems: 'center', gap: 40 },
  title: { fontFamily: fonts.serifMedium, fontSize: 46, lineHeight: 46, color: colors.yellow, textAlign: 'center', maxWidth: 342 },
  subtitle: { fontFamily: fonts.serifMedium, fontSize: 34, lineHeight: 34, color: colors.black, textAlign: 'center', maxWidth: 260 },
  text: { fontFamily: fonts.serifMedium, fontSize: 25, lineHeight: 32, color: colors.black, textAlign: 'center', maxWidth: 330 },
  link: { textDecorationLine: 'underline' },
});
