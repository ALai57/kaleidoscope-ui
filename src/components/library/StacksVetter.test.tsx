import type { ReactElement } from 'react';
import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { makeTheme, BASE_THEME } from '../../theme';
import { StacksVetter } from './StacksVetter';

const theme = makeTheme(BASE_THEME);
const renderVetter = (ui: ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

it('renders the vetter scene with a book', () => {
  renderVetter(<StacksVetter />);
  expect(screen.getByTestId('stacks-vetter')).toBeInTheDocument();
  expect(screen.getByTestId('vetter-book')).toBeInTheDocument();
});

it('shows both accept and reject verdicts — it is vetting, not just reading', () => {
  renderVetter(<StacksVetter />);
  expect(screen.getByTestId('vetter-approve')).toBeInTheDocument();
  expect(screen.getByTestId('vetter-reject')).toBeInTheDocument();
});

it('animates by default (it is a loader)', () => {
  renderVetter(<StacksVetter />);
  expect(screen.getByTestId('stacks-vetter')).toHaveAttribute('data-active', 'true');
});

it('can render a static frame', () => {
  renderVetter(<StacksVetter active={false} />);
  expect(screen.getByTestId('stacks-vetter')).toHaveAttribute('data-active', 'false');
});

it('derives height from the width prop and preserves the scene ratio', () => {
  renderVetter(<StacksVetter width={220} />);
  const svg = screen.getByTestId('stacks-vetter');
  expect(svg).toHaveAttribute('width', '220');
  expect(svg).toHaveAttribute('height', '137');
});

it('is hidden from the accessibility tree (the host provides the label)', () => {
  renderVetter(<StacksVetter />);
  expect(screen.getByTestId('stacks-vetter')).toHaveAttribute('aria-hidden', 'true');
});
