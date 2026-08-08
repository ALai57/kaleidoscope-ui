import type { Meta, StoryObj } from '@storybook/react-vite';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import { StacksVetter } from './StacksVetter';
import { PrismThemeProvider } from '../prism';

const meta: Meta<typeof StacksVetter> = {
  title: 'Library/StacksVetter',
  component: StacksVetter,
  parameters: { layout: 'centered' },
  args: { active: true, width: 320 },
};

export default meta;
type Story = StoryObj<typeof StacksVetter>;

/** The looping loader, on the Prism dark plane where the accent lives. */
export const Vetting: Story = {
  render: (args) => (
    <PrismThemeProvider>
      <Box sx={{ bgcolor: 'background.default', p: 4 }}>
        <StacksVetter {...args} />
      </Box>
    </PrismThemeProvider>
  ),
};

/** Static frame — also the `prefers-reduced-motion` fallback: book held, approved. */
export const Static: Story = {
  args: { active: false },
  render: (args) => (
    <PrismThemeProvider>
      <Box sx={{ bgcolor: 'background.default', p: 4 }}>
        <StacksVetter {...args} />
      </Box>
    </PrismThemeProvider>
  ),
};

/** A few sizes — it stays legible small enough for an inline panel. */
export const Sizes: Story = {
  render: (args) => (
    <PrismThemeProvider>
      <Stack
        direction="row"
        spacing={3}
        sx={{ bgcolor: 'background.default', p: 4, alignItems: 'center' }}
      >
        <StacksVetter {...args} width={160} />
        <StacksVetter {...args} width={240} />
        <StacksVetter {...args} width={320} />
      </Stack>
    </PrismThemeProvider>
  ),
};
