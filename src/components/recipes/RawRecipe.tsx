import * as React from 'react';
import { styled, useTheme } from '@mui/material/styles';
import type { RecipeContent } from '@/types/recipe';
import { pickLaneColors, componentId } from '@/utils/cookTimeline';

const Card = styled('section', { shouldForwardProp: (prop) => prop !== 'sec' })<{ sec: string }>(
  ({ theme, sec }) => ({
    background: theme.tokens.color.surface.raised,
    border: `1px solid ${theme.tokens.color.border.subtle}`,
    borderLeft: `3px solid ${sec}`,
    borderRadius: theme.tokens.radius.md,
    boxShadow: theme.tokens.elevation.md,
    padding: '18px 20px 20px',
    '& + &': { marginTop: 16 },
  })
);

// Section name — prose voice (heading), sized to clearly crown its content, in
// the section's lane color. Follows the preset's heading voice: sans under
// Classic, mono under Prism.
const Name = styled('h3', { shouldForwardProp: (prop) => prop !== 'sec' })<{ sec: string }>(
  ({ theme, sec }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontFamily:
      theme.tokens.typography.headingFamily === 'mono'
        ? theme.tokens.typography.mono
        : theme.tokens.typography.fontFamily,
    fontWeight: 650,
    fontSize: '1.5rem',
    lineHeight: 1.25,
    letterSpacing: '-0.008em',
    margin: '0 0 14px',
    color: sec,
    '& .sdot': { width: 11, height: 11, borderRadius: 3, background: sec, flex: '0 0 auto' },
  })
);

// Ingredients — a compact "gather from" reference block. Tinted inset panel so
// it reads as a distinct shape from the numbered steps before a word is read.
const IngredientList = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  margin: 0,
  padding: '14px 16px',
  background: theme.tokens.color.surface.sunken,
  border: `1px solid ${theme.tokens.color.border.subtle}`,
  borderRadius: theme.tokens.radius.md,
  display: 'grid',
  gap: 10,
}));

const IngredientItem = styled('li')(({ theme }) => ({
  fontFamily: theme.tokens.typography.fontFamily,
  fontSize: '1rem',
  lineHeight: 1.45,
  color: theme.tokens.color.text.primary,
  fontVariantNumeric: 'tabular-nums',
}));

// Instructions — an open, numbered flow. Each step carries a soft accent-tinted
// number badge; the prose is capped near 60ch for readability.
const StepList = styled('ol')({
  listStyle: 'none',
  margin: '22px 0 0',
  padding: 0,
  counterReset: 'step',
  display: 'grid',
  gap: 18,
});

const StepItem = styled('li')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1.9em 1fr',
  gap: 16,
  alignItems: 'start',
  '&::before': {
    counterIncrement: 'step',
    content: 'counter(step)',
    fontFamily: theme.tokens.typography.mono,
    fontVariantNumeric: 'tabular-nums',
    fontSize: 13,
    fontWeight: 700,
    width: '1.9em',
    height: '1.9em',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    background: `color-mix(in srgb, ${theme.tokens.color.brand.primary} 16%, transparent)`,
    color: theme.tokens.color.brand.primary,
    marginTop: 1,
  },
}));

const StepText = styled('span')(({ theme }) => ({
  fontFamily: theme.tokens.typography.fontFamily,
  fontSize: '1.0625rem',
  lineHeight: 1.6,
  color: theme.tokens.color.text.primary,
  maxWidth: '60ch',
}));

export interface RawRecipeProps {
  content: RecipeContent;
}

// Plain, color-coded full-recipe view: one card per section (accent bar + name
// in the section's lane color). Ingredients sit in a tinted panel and steps in
// an open numbered flow, so the two read as distinct shapes at a glance without
// needing "Ingredients"/"Instructions" labels — those move to the lists'
// accessible names. The lane color and name match `componentId`/`pickLaneColors`
// so a section reads as the same color and name everywhere (Gantt, here).
export const RawRecipe: React.FC<RawRecipeProps> = ({ content }) => {
  const theme = useTheme();
  const colors = pickLaneColors(content.sections.length, theme.tokens.color.categorical);
  return (
    <div>
      {content.sections.map((s, i) => {
        // Guard for noUncheckedIndexedAccess: colors has one entry per
        // section (via pickLaneColors), but index access still types as
        // possibly-undefined — fall back to a theme color rather than a
        // literal.
        const sec = colors[i] ?? theme.tokens.color.brand.primary;
        return (
          <Card key={i} sec={sec}>
            <Name sec={sec}>
              <span className="sdot" />
              {componentId(s, i)}
            </Name>
            <IngredientList aria-label="Ingredients">
              {s.ingredients.map((ing, j) => (
                <IngredientItem key={j}>{ing}</IngredientItem>
              ))}
            </IngredientList>
            <StepList aria-label="Instructions">
              {s.steps.map((step, j) => (
                <StepItem key={j}>
                  <StepText>{step}</StepText>
                </StepItem>
              ))}
            </StepList>
          </Card>
        );
      })}
    </div>
  );
};
