import { afterEach, expect, test, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createGoogleSetupRuntime, createSheetsProbe, saveGoogleSetupResult } from '../../src/bootstrap/google-setup.js';
import { authEnvironment } from '../support/config.js';
const registration = { clientId: authEnvironment.GOOGLE_CLIENT_ID, clientSecret: authEnvironment.GOOGLE_CLIENT_SECRET, redirectUri: 'http://localhost:5173/api/auth/callback' };
const opened: FastifyInstance[] = [];
afterEach(async () => { await Promise.all(opened.splice(0).map(app => app.close())); });
test('explicit operator confirmation is required before storing the initial verified owner', async () => {
  const confirm = vi.fn(async () => true); const save = vi.fn<(values: Record<string, string>) => Promise<void>>().mockResolvedValue();
  expect(await saveGoogleSetupResult({ mode: 'owner', registration, result: { subject: 'verified-owner' }, environment: {} }, confirm, save)).toBe(true);
  expect(confirm).toHaveBeenCalledOnce();
  expect(save).toHaveBeenCalledOnce();
  const settings = save.mock.calls[0]?.[0];
  expect(settings).toMatchObject({ GOOGLE_ALLOWED_SUBJECT: 'verified-owner', GOOGLE_CLIENT_ID: registration.clientId, GOOGLE_CLIENT_SECRET: registration.clientSecret, APP_ORIGIN: 'http://localhost:5173', HOST: '127.0.0.1', PORT: '3001', AUTH_SESSION_VERSION: '1' });
  expect(settings?.AUTH_SESSION_KEY).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(settings?.AUTH_FLOW_KEY).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(settings?.AUTH_SESSION_KEY).not.toBe(settings?.AUTH_FLOW_KEY);
  expect(settings).not.toHaveProperty('GOOGLE_SHEETS_REFRESH_TOKEN');
});
test('declined owner confirmation writes nothing', async () => {
  const confirm = vi.fn(async () => false); const save = vi.fn();
  expect(await saveGoogleSetupResult({ mode: 'owner', registration, result: { subject: 'verified-owner' }, environment: {} }, confirm, save)).toBe(false);
  expect(confirm).toHaveBeenCalledOnce(); expect(save).not.toHaveBeenCalled();
});
test('repeated owner setup preserves configured cookie keys and session version', async () => {
  const save = vi.fn<(values: Record<string, string>) => Promise<void>>().mockResolvedValue();
  await saveGoogleSetupResult({ mode: 'owner', registration, result: { subject: authEnvironment.GOOGLE_ALLOWED_SUBJECT }, environment: authEnvironment }, async () => true, save);
  expect(save.mock.calls[0]?.[0]).toMatchObject({ AUTH_SESSION_KEY: authEnvironment.AUTH_SESSION_KEY, AUTH_FLOW_KEY: authEnvironment.AUTH_FLOW_KEY, AUTH_SESSION_VERSION: authEnvironment.AUTH_SESSION_VERSION });
});
test('the separately confirmed Sheets grant updates only the refresh setting', async () => {
  const save = vi.fn<(values: Record<string, string>) => Promise<void>>().mockResolvedValue();
  expect(await saveGoogleSetupResult({ mode: 'sheets', registration, result: { subject: 'verified-owner', refreshToken: 'synthetic-refresh' }, environment: authEnvironment }, async () => true, save)).toBe(true);
  expect(save).toHaveBeenCalledExactlyOnceWith({ GOOGLE_SHEETS_REFRESH_TOKEN: 'synthetic-refresh' });
});
test('local setup composition requests the approved consent flow without provider I/O', async () => {
  const { app } = createGoogleSetupRuntime('owner', registration); opened.push(app);
  const response = await app.inject({ url: '/', headers: { host: 'localhost:5173' } });
  expect(response.statusCode).toBe(303);
  const url = new URL(response.headers.location ?? '');
  expect(url.origin).toBe('https://accounts.google.com');
  expect(url.searchParams.get('redirect_uri')).toBe(registration.redirectUri);
  expect(url.searchParams.get('scope')).toBe('openid email');
});
test('Sheets consent and probe composition fail before network I/O when required configuration is absent', () => {
  expect(() => createGoogleSetupRuntime('sheets', registration)).toThrow('Google owner configuration is required');
  expect(() => createSheetsProbe({})).toThrow('APP_ORIGIN');
  expect(() => createSheetsProbe(authEnvironment)).toThrow('GOOGLE_SHEETS_REFRESH_TOKEN');
});

test('the separately confirmed write grant updates only its own private setting', async () => {
  const save = vi.fn<(values: Record<string, string>) => Promise<void>>().mockResolvedValue();
  expect(await saveGoogleSetupResult({ mode: 'sheets-write', registration, result: { subject: authEnvironment.GOOGLE_ALLOWED_SUBJECT, refreshToken: 'synthetic-write-refresh' }, environment: authEnvironment }, async () => true, save)).toBe(true);
  expect(save).toHaveBeenCalledExactlyOnceWith({ GOOGLE_SHEETS_WRITE_REFRESH_TOKEN: 'synthetic-write-refresh' });
});
test('declining write-grant storage changes no credentials or cookie settings', async () => {
  const save = vi.fn();
  expect(await saveGoogleSetupResult({ mode: 'sheets-write', registration, result: { subject: authEnvironment.GOOGLE_ALLOWED_SUBJECT, refreshToken: 'synthetic-write-refresh' }, environment: authEnvironment }, async () => false, save)).toBe(false);
  expect(save).not.toHaveBeenCalled();
});
test('write-consent composition requires the configured owner and explicitly requests only the write grant', async () => {
  expect(() => createGoogleSetupRuntime('sheets-write', registration)).toThrow('Google owner configuration is required');
  const { app } = createGoogleSetupRuntime('sheets-write', registration, authEnvironment.GOOGLE_ALLOWED_SUBJECT); opened.push(app);
  const response = await app.inject({ url: '/', headers: { host: 'localhost:5173' } });
  expect(response.statusCode).toBe(303);
  expect(new URL(response.headers.location!).searchParams.get('scope')).toBe('openid email https://www.googleapis.com/auth/spreadsheets');
});
test('read-only verification of writer capability uses the separate writer setting', () => {
  const base = { ...authEnvironment, GOOGLE_TEST_SPREADSHEET_ID: 'synthetic_test_workbook', GOOGLE_SHEETS_REFRESH_TOKEN: 'synthetic-read-refresh' };
  expect(() => createSheetsProbe(base, 'write')).toThrow('GOOGLE_SHEETS_WRITE_REFRESH_TOKEN');
  expect(() => createSheetsProbe({ ...base, GOOGLE_SHEETS_WRITE_REFRESH_TOKEN: 'synthetic-write-refresh' }, 'write')).not.toThrow();
});

test('member setup stores only a confirmed distinct identity and refuses implicit replacement', async () => {
  const save = vi.fn<(values: Record<string, string>) => Promise<void>>().mockResolvedValue();
  const input = { mode: 'member' as const, registration, result: { subject: 'member', refreshToken: 'discard' }, environment: authEnvironment };
  expect(await saveGoogleSetupResult(input, async () => false, save)).toBe(false);
  expect(save).not.toHaveBeenCalled();
  expect(await saveGoogleSetupResult(input, async () => true, save)).toBe(true);
  expect(save).toHaveBeenCalledExactlyOnceWith({ GOOGLE_SECOND_ALLOWED_SUBJECT: 'member' });
  await expect(saveGoogleSetupResult({ ...input, environment: { ...authEnvironment, GOOGLE_SECOND_ALLOWED_SUBJECT: 'other' } }, async () => true, save)).rejects.toThrow();
  await expect(saveGoogleSetupResult({ ...input, result: { subject: authEnvironment.GOOGLE_ALLOWED_SUBJECT } }, async () => true, save)).rejects.toThrow();
  await expect(saveGoogleSetupResult({ ...input, environment: {} }, async () => true, save)).rejects.toThrow();
});
test('member setup composes the loopback identity-only flow', async () => {
  expect(() => createGoogleSetupRuntime('member', registration)).toThrow('Google owner configuration is required');
  const { app } = createGoogleSetupRuntime('member', registration, authEnvironment.GOOGLE_ALLOWED_SUBJECT); opened.push(app);
  const response = await app.inject({ url: '/', headers: { host: 'localhost:5173' } });
  expect(new URL(response.headers.location!).searchParams.get('scope')).toBe('openid email');
});

test('member setup requests an account chooser without changing owner sign-in', async () => {
  const member = createGoogleSetupRuntime('member', registration, authEnvironment.GOOGLE_ALLOWED_SUBJECT); opened.push(member.app);
  const owner = createGoogleSetupRuntime('owner', registration); opened.push(owner.app);
  const memberResponse = await member.app.inject({ url: '/', headers: { host: 'localhost:5173' } });
  const ownerResponse = await owner.app.inject({ url: '/', headers: { host: 'localhost:5173' } });
  expect(new URL(memberResponse.headers.location!).searchParams.get('prompt')).toBe('select_account');
  expect(new URL(ownerResponse.headers.location!).searchParams.get('prompt')).not.toBe('select_account');
});
