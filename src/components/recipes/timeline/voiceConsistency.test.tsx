import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '../../../test/testUtils';
import { PrismThemeProvider } from '../../prism';
import { TimelineDetailPanel } from './TimelineDetailPanel';
import { MobileCookTimeline } from './MobileCookTimeline';
import { salmonTimeline, salmonContent } from '../../../test/fixtures/salmonTimeline';

// The two "voices": prose (sans, typography.fontFamily) vs data (mono).
const SANS = /Roboto|sans-serif/i;
const familyOf = (el: Element) => getComputedStyle(el).fontFamily;

const groups = [
  {
    id: 'a/mix',
    label: 'Mix',
    componentName: 'A',
    laneColor: '#26A0BC',
    kind: 'active' as const,
    start: 0,
    dur: 5,
    steps: ['Combine the things'],
  },
];

// The method (what you read while cooking) must be the sans prose voice, and it
// must be the SAME across desktop and mobile — previously desktop rendered steps
// in mono/15px while mobile used sans/13px for the same content.
describe('timeline method voice — sans and consistent across desktop & mobile', () => {
  it('desktop: phase name and step body use the sans prose voice', () => {
    render(
      <PrismThemeProvider>
        <TimelineDetailPanel
          selectedId="a/mix"
          groups={groups}
          ingredients={['flour']}
          sectionIndex={0}
          checked={new Set()}
          onToggleIngredient={vi.fn()}
        />
      </PrismThemeProvider>,
    );
    expect(familyOf(document.querySelector('.ig-name')!)).toMatch(SANS);
    expect(familyOf(screen.getByText('Combine the things'))).toMatch(SANS);
  });

  it('mobile: phase label and step body use the same sans voice', async () => {
    render(
      <PrismThemeProvider>
        <MobileCookTimeline
          timeline={salmonTimeline}
          sections={salmonContent.sections}
          checked={new Set()}
          onToggleIngredient={vi.fn()}
        />
      </PrismThemeProvider>,
    );
    expect(familyOf(screen.getByText('Marinate'))).toMatch(SANS); // phase label (SLabel)
    await userEvent.click(screen.getByRole('button', { name: /Start rice/ }));
    expect(familyOf(screen.getByText('Rinse rice until the water runs clear'))).toMatch(SANS);
  });
});
