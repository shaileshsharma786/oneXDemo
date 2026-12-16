import { describe, expect, it } from 'vitest';
import appCatalog from './app.json';

describe('Hub application catalog', () => {
  it('uses unique category and application identifiers', () => {
    const categoryIds = appCatalog.categories.map(({ id }) => id);
    const applicationIds = appCatalog.applications.map(({ id }) => id);

    expect(new Set(categoryIds).size).toBe(categoryIds.length);
    expect(new Set(applicationIds).size).toBe(applicationIds.length);
  });

  it('assigns every application to a configured category', () => {
    const categoryIds = new Set(appCatalog.categories.map(({ id }) => id));

    for (const application of appCatalog.applications) {
      expect(categoryIds.has(application.category)).toBe(true);
    }
  });

  it('references existing applications in recently used entries', () => {
    const applicationIds = new Set(appCatalog.applications.map(({ id }) => id));

    for (const applicationId of appCatalog.recentApplicationIds) {
      expect(applicationIds.has(applicationId)).toBe(true);
    }
  });
});
