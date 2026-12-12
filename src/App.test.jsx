import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('Rubik solver', () => {
  beforeEach(() => localStorage.clear());

  it('shows the first algorithm and advances through it', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Étape 2 · arêtes du milieu' })).toBeInTheDocument();
    expect(screen.getByText('Mouvement 1 / 8')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Suivant ▶' }));
    expect(screen.getByText('Mouvement 2 / 8')).toBeInTheDocument();
  });

  it('navigates to the yellow-cross step', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Croix jaune' }));
    expect(screen.getByRole('heading', { name: 'Croix jaune (en haut)' })).toBeInTheDocument();
  });

  it('switches theme', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Changer de thème' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
