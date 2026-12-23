import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '@/stores/appStore';
import { RESOURCES } from '@/data/resources';

vi.mock('@/components/layout/MainLayout', () => ({
  MainLayout: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));
vi.mock('@/components/layout/ProjectNote', () => ({ ProjectNote: () => null }));

import { DirectoryView } from '@/app/directory/DirectoryView';

beforeEach(() => useAppStore.getState().setLanguage('en'));

describe('directory filters', () => {
  it('announces result counts and allows all filters to be cleared', () => {
    render(<DirectoryView />);
    const search = screen.getByRole('searchbox', { name: 'Search names, services and streets' });
    const category = screen.getByLabelText('Filter by type of help');
    const openNow = screen.getByRole('checkbox', { name: 'Open now' });
    const staleFirst = screen.getByRole('checkbox', { name: 'Least recently checked' });

    fireEvent.change(search, { target: { value: 'no-such-service-12345' } });
    fireEvent.change(category, { target: { value: 'food' } });
    fireEvent.click(openNow);
    fireEvent.click(staleFirst);
    expect(screen.getByRole('status').textContent).toContain(`0 of ${RESOURCES.length} listings`);
    expect(screen.getByText('No listing matches that search.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect((search as HTMLInputElement).value).toBe('');
    expect((category as HTMLSelectElement).value).toBe('all');
    expect((openNow as HTMLInputElement).checked).toBe(false);
    expect((staleFirst as HTMLInputElement).checked).toBe(false);
    expect(screen.getByRole('status').textContent).toContain(`${RESOURCES.length} of ${RESOURCES.length} listings`);
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });
});
