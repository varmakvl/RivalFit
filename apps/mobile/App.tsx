import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { amount, disclosures, leaderboard, localDay, metrics, monthlyUsed, plans, score, status } from '@rivalfit/domain';
import type { Challenge, Command, Metric, Plan, State } from '@rivalfit/domain';
import { Editor } from './src/Editor';
import type { EditorKind } from './src/Editor';
import { Insights } from './src/Insights';
import { commit, connected, load } from './src/storage';
import { Button, Card, colors, Progress, ui } from './src/ui';

const tabs = ['Home', 'Compete', 'Activity', 'Friends', 'Profile'] as const;
type Tab = typeof tabs[number];

export default function App() {
  return <SafeAreaProvider><RivalFit /></SafeAreaProvider>;
}

function RivalFit() {

  const [state, setState] = useState<State>();
  const [tab, setTab] = useState<Tab>('Home');
  const [detail, setDetail] = useState<string>();
  const [editor, setEditor] = useState<{ kind: EditorKind; metric: Metric }>();
  const [error, setError] = useState('');
  const [today, setToday] = useState(localDay);
  const [notice, setNotice] = useState('');
  const pending = useRef(false);
  const reload = useCallback(async () => {
    setError('');
    try { setState(await load()); } catch (error) { setError((error as Error).message); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => {
    const timer = setInterval(() => setToday(localDay()), 10000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (detail) { setDetail(undefined); return true; }
      if (tab !== 'Home') { setTab('Home'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [tab, detail]);

  if (!state) return <SafeAreaView style={ui.page}><StatusBar barStyle="light-content" /><View style={ui.content}>
    <Text style={ui.title}>RivalFit</Text><Text style={ui.muted}>{error || 'Opening your fitness dashboard…'}</Text>
    {!!error && <Button label="Retry" onPress={() => void reload()} />}
  </View></SafeAreaView>;

  async function save(command: Command) {
    if (!state || pending.current) throw new Error('A save is in progress.');
    pending.current = true;
    try {
      setState(await commit(state, command));
      if (command.kind === 'create') { setDetail(undefined); setTab('Compete'); }
    } finally { pending.current = false; }
  }

  function quickSave(command: Command) {
    void save(command).catch(error => Alert.alert('Could not save', error.message));
  }

  function choosePlan(plan: Plan) {
    void save({ kind: 'plan', plan }).then(() => setNotice(disclosures.planSelected))
      .catch(error => Alert.alert('Could not save', error.message));
  }

  function open(kind: EditorKind, metric: Metric = 'steps') { setEditor({ kind, metric }); }
  function go(next: Tab) { setTab(next); setDetail(undefined); }

  const active = state.challenges.filter(challenge => status(challenge, today) === 'Active');
  const current = state.challenges.find(challenge => challenge.id === detail);
  const steps = amount(state.activities, 'me', 'steps', today).toLocaleString();
  const best = Math.max(0, ...state.challenges.map(challenge => score(challenge, 'me', state.activities, today).best));
  const used = monthlyUsed(state, today);

  function challengeCard(challenge: Challenge, data: State) {
    const result = score(challenge, 'me', data.activities, today);
    const rival = data.friends.find(friend => friend.id === challenge.friendIds[0]);
    return <Pressable key={challenge.id} accessibilityRole="button" style={ui.card} onPress={() => {
      setTab('Compete'); setDetail(challenge.id);
    }}>
      <View style={ui.row}><Text style={ui.label}>{status(challenge, today).toUpperCase()}</Text>
        <Text style={ui.muted}>{challenge.durationDays} days</Text></View>
      <Text style={ui.heading}>{challenge.name}</Text>
      <Text style={ui.muted}>{challenge.target} {metrics[challenge.type].unit}/day · {rival ? rival.name + ' (demo)' : 'Solo'}</Text>
      <Progress value={result.percent} />
      <Text style={ui.muted}>{result.points}/{challenge.durationDays} successful days</Text>
    </Pressable>;
  }

  return <SafeAreaView style={ui.page}>
    <StatusBar barStyle="light-content" />
    <View style={[ui.row, { paddingHorizontal: 18, paddingVertical: 10 }]}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900' }}>RIVAL<Text style={{ color: colors.lime }}>FIT</Text></Text>
      <Text style={ui.muted}>{state.name}</Text>
    </View>
    <View style={{ minHeight: 52, flexDirection: 'row', backgroundColor: colors.bg, borderTopWidth: 1, borderColor: colors.line }}>
      {tabs.map(item => <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === item }} key={item}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 52 }} onPress={() => go(item)}>
        <Text style={{ color: tab === item ? colors.lime : colors.muted, fontWeight: '800', fontSize: 12 }}>{item}</Text>
      </Pressable>)}
    </View>
    <ScrollView key={detail ?? tab} style={{ flex: 1 }} contentContainerStyle={ui.content}>
      {current ? <>
        <Button label="Back to challenges" onPress={() => setDetail(undefined)} />
        <Text style={ui.title}>{current.name}</Text>
        <Text style={ui.muted}>{current.target} {metrics[current.type].unit}/day · {current.durationDays} days · Starts {current.startDate}</Text>
        <Card><Text style={ui.label}>{status(current, today).toUpperCase()}</Text>
          <Text style={ui.heading}>Your score</Text>
          <Text style={ui.stat}>{score(current, 'me', state.activities, today).points} / {current.durationDays}</Text>
          <Progress value={score(current, 'me', state.activities, today).percent} />
          <Button primary label="Log activity" onPress={() => open('log', current.type)} />
        </Card>
        <Card><Text style={ui.heading}>Leaderboard</Text>{leaderboard(current, state, today).map(row =>
          <View key={row.id} style={[ui.row, ui.divider]}><Text style={ui.label}>{row.rank}</Text>
            <View style={{ flex: 1 }}><Text style={ui.text}>{row.name}{row.id === 'me' ? ' (you)' : ''}</Text>
              <Text style={ui.muted}>{row.best} day best streak · {row.id === 'me' ? 'Self-reported' : 'Simulated'}</Text></View>
            <Text style={ui.heading}>{row.points} pts</Text>
          </View>)}</Card>
        <Text style={ui.muted}>One virtual point for each day you meet the target. Tied scores share a rank. {disclosures.pointsValue}</Text>
      </> : <>
        {tab === 'Home' && <>
          <Text style={ui.title}>Make progress.{'\n'}Beat your yesterday.</Text>
          <View style={[ui.card, ui.hero]}><Text style={ui.label}>TODAY’S STEPS · SELF-REPORTED</Text>
            <Text style={[ui.stat, { fontSize: 52 }]}>{steps}</Text>
            <Button primary label="Log activity" onPress={() => open('log')} />
          </View>
          <View style={[ui.row, { alignItems: 'stretch' }]}>
            <View style={[ui.card, { flex: 1 }]}><Text style={ui.muted}>Active challenges</Text><Text style={ui.stat}>{active.length}</Text></View>
            <View style={[ui.card, { flex: 1 }]}><Text style={ui.muted}>Longest streak</Text><Text style={ui.stat}>{best}d</Text></View>
          </View>
          <View style={ui.row}><Text style={ui.heading}>Your challenges</Text><Button label="See all" onPress={() => go('Compete')} /></View>
          {active.length ? active.map(challenge => challengeCard(challenge, state)) :
            <Card><Text style={ui.muted}>Start a step, run or workout challenge.</Text><Button label="Start a challenge" onPress={() => open('create')} /></Card>}
          <Card><Text style={ui.heading}>{disclosures.fairPlayTitle}</Text><Text style={ui.muted}>{disclosures.fairPlay}</Text></Card>
        </>}
        {tab === 'Compete' && <>
          <View style={ui.row}><Text style={ui.title}>Compete</Text><Button primary label="New challenge" onPress={() => open('create')} /></View>
          <Text style={ui.muted}>{plans[state.plan].label} preview · {used} of {plans[state.plan].limit} challenges created this month</Text>
          {state.challenges.length ? [...state.challenges].reverse().map(challenge => challengeCard(challenge, state)) :
            <Card><Text style={ui.heading}>No challenges yet</Text><Text style={ui.muted}>Choose a goal and challenge yourself or a demo rival.</Text></Card>}
        </>}
        {tab === 'Activity' && <>
          <View style={ui.row}><Text style={ui.title}>Activity</Text><Button primary label="Log" onPress={() => open('log')} /></View>
          <Text style={ui.muted}>Log your daily step total, distance per run, or workout sessions. The highest step reading counts each day. Runs and workouts add up.</Text>
          <Card><Text style={ui.label}>TODAY’S STEPS</Text><Text style={ui.stat}>{steps}</Text></Card>
          <Text style={ui.heading}>Activity log</Text>
          {state.activities.length ? [...state.activities].reverse().map(entry => <Card key={entry.id}>
            <View style={ui.row}><View style={{ flex: 1 }}><Text style={ui.text}>{entry.value} {metrics[entry.type].unit}</Text>
              <Text style={ui.muted}>{entry.date} · {entry.userId === 'me' ? 'Self-reported' :
                (state.friends.find(friend => friend.id === entry.userId)?.name ?? 'Demo rival') + ' (simulated)'}</Text></View>
              <Button label="Remove" onPress={() => Alert.alert('Remove this activity?', 'Challenge scores will update.',
                [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => quickSave({ kind: 'delete', id: entry.id }) }])} /></View>
          </Card>) : <Card><Text style={ui.muted}>Nothing logged yet.</Text></Card>}
        </>}
        {tab === 'Friends' && <>
          <Text style={ui.title}>Friends</Text><Text style={ui.muted}>Use simulated rivals to try challenges and leaderboards.</Text>
          {state.friends.map(friend => <Card key={friend.id}><View style={ui.row}>
            <Text style={ui.heading}>{friend.name}</Text><Text style={ui.label}>DEMO RIVAL</Text></View></Card>)}
          <Button primary label="Add demo friend" onPress={() => open('friend')} />
        </>}
        {tab === 'Profile' && <>
          <Text style={ui.title}>Profile</Text><Card><View style={ui.row}><Text style={[ui.heading, { flex: 1 }]}>{state.name}</Text>
            <Button label="Edit profile" onPress={() => open('profile')} /></View>
            <Text style={ui.muted}>{state.challenges.length} challenges · {state.activities.length} activity logs</Text>
            <Text style={ui.muted}>{connected ? 'Saved to the local beta server' : 'Saved on this phone'}</Text>
          </Card>
          <Insights state={state} today={today} />
          <Card><Text style={ui.heading}>Membership preview</Text>
            <Text style={ui.muted}>{disclosures.planPreview}</Text>
            <Text style={ui.muted}>{disclosures.noCashValue}</Text>
            {!!notice && <Text style={ui.label} accessibilityLiveRegion="polite">{notice}</Text>}
            {(Object.keys(plans) as Plan[]).map(key => <View key={key} style={[ui.row, ui.divider]}>
              <View style={{ flex: 1 }}><Text style={ui.text}>{plans[key].label} · {plans[key].price}</Text>
                <Text style={ui.muted}>{plans[key].limit} challenges/month · {plans[key].coins} cosmetic-only FitCoins/month</Text></View>
              <Button label={state.plan === key ? 'Selected' : 'Preview ' + plans[key].label}
                selected={state.plan === key} onPress={() => choosePlan(key)} />
            </View>)}
          </Card>
        </>}
      </>}
    </ScrollView>
    {editor && <Editor kind={editor.kind} state={state} today={today} initialMetric={editor.metric} onClose={() => setEditor(undefined)} onSave={save} />}
  </SafeAreaView>;
}
