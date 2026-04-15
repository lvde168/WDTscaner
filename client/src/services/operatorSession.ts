export interface OperatorProfile {
  id: string;
  name: string;
  accent: string;
  tone: string;
  avatarStyle: 'cap' | 'vest' | 'headset';
  source?: 'local' | 'wdt';
  wdtUserId?: number | null;
  email?: string | null;
  role?: string | null;
}

const STORAGE_KEY = 'warehouse-pda-current-operator';
const OPERATORS_KEY = 'warehouse-pda-operators';

const defaultOperators: OperatorProfile[] = [
  { id: 'joshua', name: 'Joshua', accent: 'operator-accent-blue', tone: 'operator-tone-warm', avatarStyle: 'cap', source: 'local', wdtUserId: null, email: null, role: null },
  { id: 'liam', name: 'Liam', accent: 'operator-accent-teal', tone: 'operator-tone-cool', avatarStyle: 'headset', source: 'local', wdtUserId: null, email: null, role: null },
  { id: 'nolan', name: 'Nolan', accent: 'operator-accent-amber', tone: 'operator-tone-neutral', avatarStyle: 'vest', source: 'local', wdtUserId: null, email: null, role: null },
];

export function listOperators(): OperatorProfile[] {
  if (typeof window === 'undefined') {
    return defaultOperators;
  }

  try {
    const stored = window.localStorage.getItem(OPERATORS_KEY);
    if (!stored) {
      return defaultOperators;
    }

    const parsed = JSON.parse(stored) as OperatorProfile[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaultOperators;
    }

    return parsed;
  } catch {
    return defaultOperators;
  }
}

export function getOperatorById(operatorId: string | null | undefined): OperatorProfile | null {
  if (!operatorId) {
    return null;
  }

  return listOperators().find((item) => item.id === operatorId) ?? null;
}

export function getCurrentOperator(): OperatorProfile | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return getOperatorById(window.localStorage.getItem(STORAGE_KEY));
}

export function setCurrentOperator(operatorId: string) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, operatorId);
}

export function clearCurrentOperator() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

function slugify(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function randomChoice<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export function addOperator(name: string): OperatorProfile {
  if (typeof window === 'undefined') {
    throw new Error('Operators can only be added in the browser.');
  }

  const trimmed = name.trim();
  if (!trimmed) {
    throw new Error('Name is required.');
  }

  const existing = listOperators();
  const duplicate = existing.find((item) => item.name.toLowerCase() === trimmed.toLowerCase());
  if (duplicate) {
    return duplicate;
  }

  const created: OperatorProfile = {
    id: `${slugify(trimmed) || 'operator'}-${Date.now()}`,
    name: trimmed,
    accent: randomChoice(['operator-accent-blue', 'operator-accent-teal', 'operator-accent-amber']),
    tone: randomChoice(['operator-tone-warm', 'operator-tone-cool', 'operator-tone-neutral']),
    avatarStyle: randomChoice(['cap', 'vest', 'headset']),
    source: 'local',
    wdtUserId: null,
    email: null,
    role: null,
  };

  const next = [...existing, created];
  window.localStorage.setItem(OPERATORS_KEY, JSON.stringify(next));
  return created;
}

export function syncWdtOperators(operators: Array<{
  userId: number;
  name: string;
  email: string | null;
  role: string | null;
}>): OperatorProfile[] {
  if (typeof window === 'undefined') {
    return defaultOperators;
  }

  const existing = listOperators().filter((item) => item.source !== 'wdt');
  const mapped = operators.map((operator) => ({
    id: `wdt-${operator.userId}`,
    name: operator.name,
    accent: randomChoice(['operator-accent-blue', 'operator-accent-teal', 'operator-accent-amber']),
    tone: randomChoice(['operator-tone-warm', 'operator-tone-cool', 'operator-tone-neutral']),
    avatarStyle: randomChoice(['cap', 'vest', 'headset']) as const,
    source: 'wdt' as const,
    wdtUserId: operator.userId,
    email: operator.email,
    role: operator.role,
  }));

  const next = [...mapped, ...existing];
  window.localStorage.setItem(OPERATORS_KEY, JSON.stringify(next));
  return next;
}
