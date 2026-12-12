import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { KeyboardTypeOptions } from 'react-native';

export const colors = { bg: '#0b1015', card: '#172026', line: '#304139', lime: '#c8fc65', text: '#f2f6f2', muted: '#aebfb7' };

export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, gap: 14, width: '100%', maxWidth: 650, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, padding: 15, borderRadius: 18, gap: 8 },
  hero: { backgroundColor: '#162f1a', borderColor: '#4a7630', padding: 20 },
  title: { color: colors.text, fontSize: 35, fontWeight: '900', letterSpacing: -1.2 },
  heading: { color: colors.text, fontSize: 19, fontWeight: '800' },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  label: { color: colors.lime, fontSize: 11, fontWeight: '800', letterSpacing: 1.25 },
  stat: { color: colors.lime, fontSize: 32, fontWeight: '900' },
  button: { paddingHorizontal: 13, paddingVertical: 10, minHeight: 44, justifyContent: 'center', alignItems: 'center', borderColor: colors.line, borderWidth: 1, borderRadius: 11 },
  input: { color: colors.text, backgroundColor: colors.bg, borderColor: colors.line, borderWidth: 1, borderRadius: 10, padding: 11, minHeight: 48 },
  divider: { borderTopWidth: 1, borderColor: colors.line, paddingTop: 9 },
  progress: { height: 7, borderRadius: 4, backgroundColor: '#34463b', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.lime },
});

export function Card({ children }: { children: ReactNode }) {
  return <View style={ui.card}>{children}</View>;
}

export function Button({ label, onPress, primary, selected, disabled }: {
  label: string; onPress: () => void; primary?: boolean; selected?: boolean; disabled?: boolean;
}) {
  const highlighted = primary || selected;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled, selected }} onPress={onPress} disabled={disabled}
    style={({ pressed }) => [ui.button, highlighted && { backgroundColor: colors.lime }, { opacity: pressed || disabled ? 0.55 : 1 }]}>
    <Text style={{ color: highlighted ? colors.bg : colors.text, fontWeight: '800', textAlign: 'center' }}>{label}</Text>
  </Pressable>;
}

export function Field({ label, value, onChange, keyboard, maxLength }: {
  label: string; value: string; onChange: (value: string) => void; keyboard?: KeyboardTypeOptions; maxLength?: number;
}) {
  return <View style={{ gap: 5 }}>
    <Text style={ui.muted}>{label}</Text>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} keyboardType={keyboard}
      maxLength={maxLength} style={ui.input} placeholderTextColor={colors.muted} />
  </View>;
}

export function Choices<T extends string>({ label, options, value, onChange }: {
  label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (value: T) => void;
}) {
  return <View style={{ gap: 5 }}><Text style={ui.muted}>{label}</Text>
    <View style={ui.wrap}>{options.map(([key, name]) =>
      <Button key={key} label={name} selected={key === value} onPress={() => onChange(key)} />)}</View>
  </View>;
}

export function Progress({ value }: { value: number }) {
  return <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: value }} style={ui.progress}>
    <View style={[ui.fill, { width: (value + '%') as `${number}%` }]} />
  </View>;
}
