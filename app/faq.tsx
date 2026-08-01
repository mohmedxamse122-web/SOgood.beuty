import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../src/components/ui';
import { faqs } from '../src/data/faqs';
import { colors, spacing } from '../src/theme';

export default function FaqScreen() {
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>FAQ</Text>
        <Text style={styles.sub}>Common questions about SO GOOD Beauty</Text>
        {faqs.map((item) => (
          <View key={item.q} style={styles.card}>
            <Text style={styles.q}>{item.q}</Text>
            <Text style={styles.a}>{item.a}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { color: colors.muted, marginBottom: spacing.lg, marginTop: 4 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  q: { fontWeight: '700', color: colors.text, marginBottom: 6 },
  a: { color: colors.muted, lineHeight: 20 },
});
