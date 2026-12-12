import { Text, View } from 'react-native';
import { addDays, amount, score } from '@rivalfit/domain';
import type { State } from '@rivalfit/domain';
import { Card, colors, ui } from './ui';

export function Insights({ state, today }: { state: State; today: string }) {
  const totals = state.challenges.map(challenge => score(challenge, 'me', state.activities, today));
  const completed = totals.reduce((sum, item) => sum + item.points, 0);
  const evaluated = totals.reduce((sum, item) => sum + item.evaluated, 0);
  const best = Math.max(0, ...totals.map(item => item.best));
  const badges = [
    ['First activity', state.activities.some(item => item.userId === 'me')],
    ['Challenge starter', state.challenges.length > 0],
    ['Three-day streak', best >= 3],
    ['Seven-day streak', best >= 7],
  ] as const;
  return <>
    <Card><Text style={ui.heading}>Last 7 days</Text>
      <View style={[ui.row, { alignItems: 'flex-end', height: 112 }]}>
        {Array.from({ length: 7 }, (_, index) => {
          const day = addDays(today, index - 6);
          const total = amount(state.activities, 'me', 'steps', day);
          return <View key={day} accessible accessibilityLabel={day + ', ' + total + ' steps'}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
            <View style={{ width: '58%', minHeight: 2, height: Math.min(80, total / 100),
              backgroundColor: colors.lime, borderRadius: 4 }} />
            <Text style={ui.muted}>{day.slice(-2)}</Text>
          </View>;
        })}
      </View>
      <Text style={ui.muted}>Daily steps relative to 8,000 steps.</Text>
    </Card>
    <Card><Text style={ui.heading}>Consistency insights</Text>
      <Text style={ui.stat}>{evaluated ? Math.round(100 * completed / evaluated) : 0}%</Text>
      <Text style={ui.muted}>Goal completion · {completed} successful challenge-days</Text>
    </Card>
    <Card><Text style={ui.heading}>Achievements</Text>{badges.map(([label, earned]) =>
      <View key={label} style={[ui.row, ui.divider]}><Text style={ui.text}>{label}</Text>
        <Text style={earned ? ui.label : ui.muted}>{earned ? 'Earned' : 'Locked'}</Text></View>)}</Card>
  </>;
}
