import { useState } from 'react';
import { KeyboardAvoidingView, Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { metrics } from '@rivalfit/domain';
import type { Command, Metric, State } from '@rivalfit/domain';
import { Button, Choices, Field, ui } from './ui';

export type EditorKind = 'profile' | 'friend' | 'create' | 'log';
const titles = { profile: 'Edit profile', friend: 'Add demo friend', create: 'New challenge', log: 'Log activity' };
const options = Object.entries(metrics).map(([id, metric]) => [id as Metric, metric.label] as const);
const durations = [['7', '7 days'], ['14', '14 days'], ['30', '30 days']] as const;

export function Editor({ kind, state, today, initialMetric, onClose, onSave }: {
  kind: EditorKind; state: State; today: string; initialMetric: Metric;
  onClose: () => void; onSave: (command: Command) => Promise<void>;
}) {
  const [name, setName] = useState(kind === 'profile' ? state.name : '');
  const [metric, setMetric] = useState(initialMetric);
  const [quantity, setQuantity] = useState(kind === 'create' ? String(metrics[initialMetric].target) : '');
  const [date, setDate] = useState(today);
  const [duration, setDuration] = useState<'7' | '14' | '30'>('7');
  const [actor, setActor] = useState(kind === 'create' ? '' : 'me');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    const value = /^\d+(?:[.,]\d+)?$/.test(quantity.trim())
      ? Number(quantity.trim().replace(',', '.')) : NaN;
    let command: Command;
    if (kind === 'create') {
      command = { kind, name, type: metric, target: value, startDate: date.trim(),
        durationDays: Number(duration), friendIds: actor ? [actor] : [] };
    } else if (kind === 'log') {
      command = { kind, userId: actor, type: metric, value, date: date.trim() };
    } else {
      command = { kind, name };
    }
    setSaving(true);
    setError('');
    try {
      await onSave(command);
      onClose();
    } catch (error) {
      setError((error as Error).message);
      setSaving(false);
    }
  }

  return <Modal animationType="slide" onRequestClose={() => { if (!saving) onClose(); }}>
    <SafeAreaView style={ui.page}>
      <KeyboardAvoidingView style={ui.page} behavior="height">
        <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
          <View style={ui.row}><Text style={ui.heading}>{titles[kind]}</Text><Button label="Cancel" disabled={saving} onPress={onClose} /></View>
          {kind !== 'log' && <Field label={kind === 'create' ? 'Challenge name' : kind === 'friend' ? 'Friend name' : 'Display name'}
            value={name} onChange={setName} maxLength={kind === 'create' ? 50 : 32} />}
          {(kind === 'log' || kind === 'create') && <>
            <Choices label={kind === 'create' ? 'Fitness goal' : 'Activity type'} options={options} value={metric} onChange={value => {
              setMetric(value);
              setQuantity(kind === 'create' ? String(metrics[value].target) : '');
            }} />
            <Field label={(kind === 'create' ? 'Daily target' : 'Amount') + ' (' + metrics[metric].unit + ')'}
              value={quantity} onChange={setQuantity} keyboard="decimal-pad" />
            <Field label={(kind === 'create' ? 'Start date' : 'Date') + ' (YYYY-MM-DD)'} value={date} onChange={setDate} maxLength={10} />
            {kind === 'create' && <Choices label="Duration" options={durations} value={duration} onChange={setDuration} />}
            <Choices label={kind === 'create' ? 'Demo rival' : 'Log for'} value={actor} onChange={setActor} options={[
              kind === 'create' ? ['', 'Solo'] : ['me', 'Me · self-reported'],
              ...state.friends.map(friend => [friend.id, friend.name + ' · demo'] as const),
            ]} />
          </>}
          {!!error && <Text style={{ color: '#ffac9e' }} accessibilityLiveRegion="polite">{error}</Text>}
          <Button primary disabled={saving} label={saving ? 'Saving…' : kind === 'create' ? 'Create challenge' : kind === 'log' ? 'Save activity' : 'Save'} onPress={save} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}
