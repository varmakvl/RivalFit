export const metrics = {
  steps: { label: 'Steps', unit: 'steps', target: 8000 },
  running: { label: 'Running', unit: 'km', target: 3 },
  workout: { label: 'Workout', unit: 'sessions', target: 1 },
} as const;

export const plans = {
  free: { label: 'Free', price: '₹0', limit: 3, coins: 0 },
  plus: { label: 'Plus', price: '₹149/mo', limit: 10, coins: 150 },
  elite: { label: 'Elite', price: '₹299/mo', limit: 30, coins: 400 },
} as const;

export type Metric = keyof typeof metrics;
export type Plan = keyof typeof plans;
export type Activity = { id: string; userId: string; type: Metric; date: string; value: number };
export type Challenge = {
  id: string; name: string; type: Metric; target: number; durationDays: number;
  startDate: string; createdAt?: string; friendIds: string[];
};
export type State = {
  version: 1; name: string; plan: Plan; friends: { id: string; name: string }[];
  activities: Activity[]; challenges: Challenge[];
};
export type Command =
  | { kind: 'profile' | 'friend'; name: string }
  | { kind: 'plan'; plan: Plan }
  | { kind: 'log'; userId: string; type: Metric; date: string; value: number }
  | { kind: 'create'; name: string; type: Metric; target: number; durationDays: number; startDate: string; friendIds: string[] }
  | { kind: 'delete'; id: string };

/** User-facing money and value disclosures, shared so tests can check the shipped wording. */
export const disclosures = {
  planPreview: 'Demo only. Plan selection is a local preview. No subscription purchase or payment is made.',
  noCashValue: 'FitCoins and challenge points have no cash value. They cannot be staked or wagered, '
    + 'used for coupons, transferred, redeemed or cashed out.',
  fairPlayTitle: 'Fair play, real progress',
  fairPlay: 'Manual, self-reported activity only. Rivals are simulated demo rivals. '
    + 'Points are virtual and no real money is involved.',
  pointsValue: 'Virtual points have no cash value.',
  planSelected: 'Preview plan selected — no payment made.',
} as const;

/** Checks a parsed saved record and returns it unchanged when it is a valid version-1 State. */
export function parseSavedState(value: unknown): State {
  const state = value as State;
  if (state?.version !== 1 || !Array.isArray(state.activities) || !Array.isArray(state.challenges)
      || !Array.isArray(state.friends)) throw new Error('Saved data could not be opened.');
  return state;
}

export function initialState(): State {
  return { version: 1, name: 'You', plan: 'free', friends: [
    { id: 'alex', name: 'Alex' }, { id: 'sam', name: 'Sam' },
  ], activities: [], challenges: [] };
}

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0')).join('-');
}

export function addDays(day: string, days: number) {
  const date = new Date(day + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function validDay(day: unknown): day is string {
  return typeof day === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(Date.parse(day)) && addDays(day, 0) === day;
}

export function amount(activities: readonly Activity[], user: string, type: Metric, day: string) {
  return activities.reduce((total, entry) => {
    if (entry.userId !== user || entry.type !== type || entry.date !== day) return total;
    return type === 'steps' ? Math.max(total, entry.value) : total + entry.value;
  }, 0);
}

export function score(challenge: Challenge, user: string, activities: readonly Activity[], today: string) {
  let points = 0;
  let evaluated = 0;
  let streak = 0;
  let best = 0;
  for (let index = 0; index < challenge.durationDays; index++) {
    const day = addDays(challenge.startDate, index);
    if (day > today) break;
    evaluated++;
    if (amount(activities, user, challenge.type, day) >= challenge.target - 1e-9) {
      points++;
      streak++;
      best = Math.max(best, streak);
    } else {
      streak = 0;
    }
  }
  return { points, evaluated, best, percent: Math.round(100 * points / challenge.durationDays) };
}

export function leaderboard(challenge: Challenge, state: State, today: string) {
  const results = ['me', ...challenge.friendIds].map(id => ({
    id, name: id === 'me' ? state.name : state.friends.find(friend => friend.id === id)?.name ?? 'Demo rival',
    ...score(challenge, id, state.activities, today),
  })).sort((left, right) => right.points - left.points);
  return results.map(row => ({ ...row, rank: results.findIndex(other => other.points === row.points) + 1 }));
}

export function status(challenge: Challenge, today: string) {
  if (today < challenge.startDate) return 'Upcoming';
  return today > addDays(challenge.startDate, challenge.durationDays - 1) ? 'Finished' : 'Active';
}

export function monthlyUsed(state: State, today: string) {
  return state.challenges.filter(challenge =>
    (challenge.createdAt ?? challenge.startDate).slice(0, 7) === today.slice(0, 7)).length;
}

function cleanName(value: unknown, max: number) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new Error('Enter a name between 1 and ' + max + ' characters.');
  }
  return value.trim();
}

function checkQuantity(type: Metric, value: number) {
  if (!Object.hasOwn(metrics, type) || !Number.isFinite(value) || value < 0.01 || value > 100000
      || (type !== 'running' && !Number.isInteger(value))) {
    throw new Error('Enter a valid amount from 0.01 to 100,000. Use whole numbers for steps and sessions.');
  }
}

export function apply(state: State, command: Command, today: string, id: string): State {
  switch (command?.kind) {
    case 'profile': return { ...state, name: cleanName(command.name, 32) };
    case 'friend': return { ...state, friends: [...state.friends, { id, name: cleanName(command.name, 32) }] };
    case 'plan':
      if (!Object.hasOwn(plans, command.plan)) throw new Error('Choose a valid preview plan.');
      return { ...state, plan: command.plan };
    case 'delete':
      if (!state.activities.some(entry => entry.id === command.id)) throw new Error('Activity not found.');
      return { ...state, activities: state.activities.filter(entry => entry.id !== command.id) };
    case 'log': {
      const { userId, type, date, value } = command;
      checkQuantity(type, value);
      if (!validDay(date) || date > today) throw new Error('Enter a valid date on or before today.');
      if (userId !== 'me' && !state.friends.some(friend => friend.id === userId)) throw new Error('Choose an athlete.');
      return { ...state, activities: [...state.activities, { id, userId, type, date, value }] };
    }
    case 'create': {
      const { type, target, durationDays, startDate, friendIds } = command;
      const name = cleanName(command.name, 50);
      checkQuantity(type, target);
      if (!validDay(startDate) || startDate > '9999-12-02' || ![7, 14, 30].includes(durationDays)) {
        throw new Error('Enter a valid start date and choose 7, 14 or 30 days.');
      }
      if (!Array.isArray(friendIds) || friendIds.length > 1
        || !friendIds.every(id => state.friends.some(friend => friend.id === id))) throw new Error('Choose a demo rival or Solo.');
      if (monthlyUsed(state, today) >= plans[state.plan].limit) throw new Error('Monthly preview limit reached.');
      return { ...state, challenges: [...state.challenges, { id, name, type, target, durationDays, startDate, friendIds, createdAt: today }] };
    }
    default: throw new Error('Unknown action.');
  }
}
