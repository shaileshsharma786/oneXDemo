import { describe, expect, it } from 'vitest';
import { activeAppId, appActivity, currentRoute, resolveRouteMode, routeUrl, type RouteLocation } from './routing';

const at = (url: string): RouteLocation => {
  const { pathname, hash, hostname } = new URL(url);
  return { pathname, hash, hostname };
};

const apps = ['associate-communications', 'transaction-history'];
const gcs = 'https://storage.googleapis.com/onexpoc-hub-dev/dev/latest/index.html';

describe('Hub routing', () => {
  it('always uses hash on Cloud Storage hosts, even when path is configured', () => {
    expect(resolveRouteMode('path', at(gcs))).toBe('hash');
    expect(resolveRouteMode(undefined, at(gcs))).toBe('hash');
    expect(resolveRouteMode('path', at('https://storage.cloud.google.com/onexpoc-hub-dev/index.html'))).toBe('hash');
  });

  it('uses the configured mode elsewhere, defaulting to path', () => {
    expect(resolveRouteMode(undefined, at('http://localhost:4300/'))).toBe('path');
    expect(resolveRouteMode('hash', at('https://onex.example.com/'))).toBe('hash');
    expect(resolveRouteMode('path', at('https://onex.example.com/'))).toBe('path');
  });

  it('finds the active app from the path in path mode', () => {
    expect(activeAppId(apps, 'path', at('http://localhost:4300/transaction-history/details?txn=1'))).toBe('transaction-history');
    expect(activeAppId(apps, 'path', at('http://localhost:4300/'))).toBeUndefined();
    expect(activeAppId(apps, 'path', at('http://localhost:4300/transaction-history-old'))).toBeUndefined();
  });

  it('finds the active app from the hash in hash mode, ignoring the bucket path', () => {
    expect(activeAppId(apps, 'hash', at(`${gcs}#/associate-communications`))).toBe('associate-communications');
    expect(activeAppId(apps, 'hash', at(`${gcs}#/associate-communications?store=1001&register=20`))).toBe('associate-communications');
    expect(activeAppId(apps, 'hash', at(gcs))).toBeUndefined();
    expect(currentRoute('hash', at(gcs))).toBe('/');
  });

  it('builds navigation URLs that stay inside the Hub page', () => {
    expect(routeUrl('hash', '/transaction-history')).toBe('#/transaction-history');
    expect(routeUrl('hash', '/')).toBe('#/');
    expect(routeUrl('path', 'transaction-history')).toBe('/transaction-history');
  });

  it('gives single-spa an activity function for the selected mode', () => {
    expect(appActivity('transaction-history', 'hash')(at(`${gcs}#/transaction-history`))).toBe(true);
    expect(appActivity('transaction-history', 'path')(at(`${gcs}#/transaction-history`))).toBe(false);
  });
});
