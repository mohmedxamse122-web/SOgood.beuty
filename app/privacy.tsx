import { ScrollView, StyleSheet, Text } from 'react-native';
import { Screen } from '../src/components/ui';
import { colors, spacing } from '../src/theme';

export default function PrivacyScreen() {
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.body}>
          SO GOOD Beauty respects your privacy. We collect account details, order information, and
          device preferences only to run the shop and improve your experience.
        </Text>
        <Text style={styles.body}>
          We do not sell your personal data. Payment details are handled by secure payment providers.
          You can request account deletion by contacting Support.
        </Text>
        <Text style={styles.body}>
          This V1 policy is a clear summary for the app. A full legal document can replace it before
          public launch.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  body: { color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
});
