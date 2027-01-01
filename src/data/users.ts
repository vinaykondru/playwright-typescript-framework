import { env } from '@config/environments';

export interface Credentials {
  username: string;
  password: string;
}

const user = (username: string): Credentials => ({ username, password: env.userPassword });

export const users = {
  standard: user('standard_user'),
  lockedOut: user('locked_out_user'),
  problem: user('problem_user'),
  slow: user('performance_glitch_user'),
} as const;

export type UserRole = keyof typeof users;
