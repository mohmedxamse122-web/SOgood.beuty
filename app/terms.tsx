import { ScrollView, StyleSheet, Text } from 'react-native';
import { Screen } from '../src/components/ui';
import { colors, spacing } from '../src/theme';

export default function TermsScreen() {
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Terms of Service</Text>
        <Text style={styles.body}>
          By using SO GOOD Beauty you agree to shop responsibly, provide accurate delivery details,
          and follow product directions.
        </Text>
        <Text style={styles.body}>
          Prices, stock, and promotions may change. Orders are confirmed after checkout succeeds.
          Returns follow the policy described in Support and FAQ.
        </Text>
        <Text style={styles.body}>
          These V1 terms are an app-ready summary and can be replaced with final legal terms before
          launch.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  body: { color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
});
