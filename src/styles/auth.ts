import { StyleSheet } from 'react-native';

import { colors, fonts } from '@/theme';

/** Estilos compartidos por Sign In y Sign Up. */
export const authStyles = StyleSheet.create({
  card: { paddingHorizontal: 26, paddingTop: 12, paddingBottom: 24 },
  logo: { alignItems: 'center' },
  title: { fontFamily: fonts.serifMedium, fontSize: 58, color: colors.white, textAlign: 'center', marginTop: 8 },
  form: { gap: 16, marginTop: 8 },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.white },
  submit: { marginTop: 24, marginBottom: 24 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 20 },
  footerText: { fontFamily: fonts.body, fontSize: 15, color: colors.white },
  link: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.yellow },
});
