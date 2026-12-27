import type { Meta, StoryObj } from '@storybook/react-vite';
import { LienEvitement } from '../src/index';

const meta = {
  title: 'Navigation/LienEvitement',
  component: LienEvitement,
  parameters: { docs: { story: { inline: false, height: '140px' } } },
} satisfies Meta<typeof LienEvitement>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Invisible jusqu'au focus : cliquer dans la page, puis appuyer sur Tab. */
export const AuFocus: Story = {
  render: (args) => (
    <>
      <LienEvitement {...args} />
      <main id="contenu" tabIndex={-1}>
        Appuyez sur Tab pour afficher le lien d’évitement.
      </main>
    </>
  ),
};
