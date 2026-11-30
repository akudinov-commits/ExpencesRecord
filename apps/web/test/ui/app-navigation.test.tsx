import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { AppNavigation } from '../../src/ui/AppNavigation.js';

function setup(disabled = false) {
  const home = vi.fn(); const settings = vi.fn(); const signOut = vi.fn();
  const view = render(<AppNavigation onHome={home} homeCurrent disabled={disabled} actions={[{ label: 'Settings', icon: 'settings', onSelect: settings }, { label: 'Sign out', icon: 'exit', onSelect: signOut, separated: true }]} />);
  return { home, settings, signOut, ...view };
}
test('Home exposes the current destination and dispatches its intent', () => {
  const { home } = setup(); const button = screen.getByRole('button', { name: 'Home' });
  expect(button).toHaveAttribute('aria-current', 'page'); fireEvent.click(button); expect(home).toHaveBeenCalledOnce();
});
test('options opens named actions and selects one', () => {
  const { settings } = setup(); const trigger = screen.getByRole('button', { name: 'Options' });
  expect(trigger).toHaveAttribute('aria-expanded', 'false'); fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true'); expect(screen.getByRole('button', { name: 'Settings' })).toHaveFocus();
  fireEvent.click(screen.getByRole('button', { name: 'Settings' })); expect(settings).toHaveBeenCalledOnce(); expect(trigger).toHaveAttribute('aria-expanded', 'false'); expect(trigger).toHaveFocus();
});
test('Escape and outside interaction dismiss the panel with appropriate focus', () => {
  setup(); const trigger = screen.getByRole('button', { name: 'Options' }); fireEvent.click(trigger);
  fireEvent.keyDown(screen.getByRole('button', { name: 'Settings' }), { key: 'Escape' }); expect(trigger).toHaveFocus(); expect(trigger).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(trigger); fireEvent.pointerDown(document.body); expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
test('disabled navigation cannot dispatch intents', () => {
  const { home, settings, signOut } = setup(true); fireEvent.click(screen.getByRole('button', { name: 'Home' })); fireEvent.click(screen.getByRole('button', { name: 'Options' }));
  expect(home).not.toHaveBeenCalled(); expect(settings).not.toHaveBeenCalled(); expect(signOut).not.toHaveBeenCalled(); expect(screen.queryByRole('button', { name: 'Settings' })).not.toBeInTheDocument();
});
test('Home dismisses an open options panel', () => {
  const {home}=setup(); const trigger=screen.getByRole('button',{name:'Options'}); fireEvent.click(trigger); fireEvent.click(screen.getByRole('button',{name:'Home'})); expect(home).toHaveBeenCalledOnce(); expect(trigger).toHaveAttribute('aria-expanded','false'); expect(screen.queryByRole('button',{name:'Settings'})).not.toBeInTheDocument();
});

test('Sign out uses a decorative straight arrow while keeping its accessible name', () => {
  setup(); fireEvent.click(screen.getByRole('button', { name: 'Options' }));
  const button = screen.getByRole('button', { name: 'Sign out' }); const icon = button.querySelector('[aria-hidden="true"]');
  expect(icon).toHaveTextContent('→'); expect(button).toHaveAccessibleName('Sign out');
});
