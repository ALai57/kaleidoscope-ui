import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { render } from '@/test/testUtils';
import { PrismThemeProvider } from '@/components/prism';
import { RawRecipe } from './RawRecipe';
import type { RecipeContent } from '@/types/recipe';

const content: RecipeContent = {
  title: 'Test Dish',
  sections: [
    { name: 'Sauce', ingredients: ['2 tomatoes'], steps: ['Simmer sauce'] },
    { name: 'Pasta', ingredients: ['200g pasta'], steps: ['Boil pasta'] },
  ],
};

function renderRaw() {
  return render(
    <PrismThemeProvider>
      <RawRecipe content={content} />
    </PrismThemeProvider>,
  );
}

describe('RawRecipe', () => {
  it('renders every section, ingredient, and step', () => {
    renderRaw();
    expect(screen.getByText('Sauce')).toBeInTheDocument();
    expect(screen.getByText('2 tomatoes')).toBeInTheDocument();
    expect(screen.getByText('Simmer sauce')).toBeInTheDocument();
    expect(screen.getByText('Boil pasta')).toBeInTheDocument();
  });

  // The visible "Ingredients"/"Instructions" eyebrow labels are dropped — the
  // ingredient panel and numbered steps carry that distinction visually — but the
  // lists keep an accessible name so screen-reader users retain the wayfinding.
  it('labels the ingredient and step lists for assistive tech', () => {
    renderRaw();
    expect(screen.getAllByRole('list', { name: 'Ingredients' })).toHaveLength(2);
    expect(screen.getAllByRole('list', { name: 'Instructions' })).toHaveLength(2);
  });

  it('drops the redundant visible Ingredients/Instructions sub-headings', () => {
    renderRaw();
    expect(screen.queryByRole('heading', { name: 'Ingredients' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Instructions' })).toBeNull();
  });
});
