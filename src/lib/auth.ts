export interface User {
  email: string;
  name: string;
  role: 'student' | 'admin';
}

const USERS: Record<string, { password: string; user: User }> = {
  'aluno@intespplay.com': {
    password: '123456',
    user: { email: 'aluno@intespplay.com', name: 'Maria Silva', role: 'student' },
  },
  'admin@intespplay.com': {
    password: 'admin123',
    user: { email: 'admin@intespplay.com', name: 'Administrador', role: 'admin' },
  },
};

export function authenticate(email: string, password: string): User | null {
  const entry = USERS[email.toLowerCase().trim()];
  if (entry && entry.password === password) return entry.user;
  return null;
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem('confenplay_user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function storeUser(user: User) {
  localStorage.setItem('confenplay_user', JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem('confenplay_user');
}
