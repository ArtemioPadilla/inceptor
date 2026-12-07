// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './empty-state';

/** Playbook STAGE-1: an empty screen does what its situation needs. */
describe('EmptyState', () => {
  it('first-run teaches by doing: a title, ordered steps, one action', () => {
    render(
      <EmptyState
        kind="first-run"
        title="Create your first project"
        steps={['Name it', 'Invite a teammate']}
        action={<button>Start</button>}
      />,
    );
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Name it',
      'Invite a teammate',
    ]);
    expect(screen.getByRole('list').tagName).toBe('OL');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('no-results is announced, and offers a way out', () => {
    render(
      <EmptyState
        kind="no-results"
        title="No projects match “alpha”"
        suggestions={['Check the spelling', 'Try fewer words']}
        action={<button>Clear filters</button>}
      />,
    );
    expect(screen.getByRole('status').textContent).toMatch(/No projects match/);
    expect(screen.getByRole('list').tagName).toBe('UL');
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeTruthy();
  });

  it('steps and suggestions only appear for their kind, and the default is unchanged', () => {
    const { container } = render(
      <EmptyState title="Nothing here" steps={['x']} suggestions={['y']} />,
    );
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(container.firstElementChild?.getAttribute('data-kind')).toBe('default');
  });
});
