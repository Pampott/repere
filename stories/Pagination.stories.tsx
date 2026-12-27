import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from '../src/index';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  args: { pageCourante: 6, nombrePages: 12, lienPage: (n) => `#page-${n}` },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AuMilieu: Story = {};
export const PremierePage: Story = { args: { pageCourante: 1 } };
export const DernierePage: Story = { args: { pageCourante: 12 } };
