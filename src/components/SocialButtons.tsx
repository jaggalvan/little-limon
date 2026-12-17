import { FontAwesome } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { notify } from '@/lib/dialogs';
import { colors } from '@/theme';

import { Button } from './Button';

// Google y Apple necesitan credenciales OAuth propias. Cuando las tengas,
// cambia este aviso por expo-auth-session / expo-apple-authentication.
const notConfigured = (provider: string) =>
  notify(`${provider} sign-in`, 'Not available yet. Please use your email and password.');

export function SocialButtons({ verb }: { verb: 'Continue' | 'Sign up' }) {
  return (
    <View style={styles.group}>
      <Button
        variant="outline"
        title={`${verb} with Google`}
        icon={<FontAwesome name="google" size={17} color={colors.white} />}
        onPress={() => notConfigured('Google')}
      />
      <Button
        variant="outline"
        title={`${verb} with Apple`}
        icon={<FontAwesome name="apple" size={19} color={colors.white} />}
        onPress={() => notConfigured('Apple')}
      />
    </View>
  );
}

const styles = StyleSheet.create({ group: { gap: 8, marginHorizontal: 16 } });
