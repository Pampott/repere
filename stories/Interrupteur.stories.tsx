import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Interrupteur, type InterrupteurProps } from '../src/index';

function Controle(props: InterrupteurProps) {
  const [valeur, setValeur] = useState(props.active);
  return (
    <Interrupteur
      {...props}
      active={valeur}
      onChange={(v) => {
        setValeur(v);
        props.onChange(v);
      }}
    />
  );
}

const meta = {
  title: 'Formulaires/Interrupteur',
  component: Interrupteur,
  args: { libelle: 'Notifications par e-mail', active: false, onChange: fn() },
  render: (args) => <Controle {...args} />,
} satisfies Meta<typeof Interrupteur>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inactif: Story = {};
export const Actif: Story = { args: { active: true } };
export const Desactive: Story = { args: { desactive: true } };
