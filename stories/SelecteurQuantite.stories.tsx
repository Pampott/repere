import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { SelecteurQuantite, type SelecteurQuantiteProps } from '../src/index';

function Controle(props: SelecteurQuantiteProps) {
  const [valeur, setValeur] = useState(props.valeur);
  return (
    <SelecteurQuantite
      {...props}
      valeur={valeur}
      onChange={(v) => {
        setValeur(v);
        props.onChange(v);
      }}
    />
  );
}

const meta = {
  title: 'Formulaires/SelecteurQuantite',
  component: SelecteurQuantite,
  args: { article: 'carnet ligné A5', valeur: 2, onChange: fn() },
  render: (args) => <Controle {...args} />,
} satisfies Meta<typeof SelecteurQuantite>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Simple: Story = {};
export const AuMinimum: Story = { args: { valeur: 1 } };
export const AuMaximum: Story = { args: { valeur: 5, max: 5 } };
export const Desactive: Story = { args: { desactive: true } };
