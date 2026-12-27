import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Bouton, Notification, ZoneNotifications, useNotifier } from '../src/index';

function Declencheurs() {
  const notifier = useNotifier();
  return (
    <div className="sb-ligne">
      <Bouton
        hierarchie="secondaire"
        onClick={() => notifier({ ton: 'succes', titre: 'Commande envoyée', texte: 'Vous recevrez un e-mail de confirmation.' })}
      >
        Notifier un succès
      </Bouton>
      <Bouton
        hierarchie="secondaire"
        onClick={() => notifier({ ton: 'danger', titre: 'Erreur : paiement refusé', texte: 'Vérifiez le numéro de carte.' })}
      >
        Notifier une erreur
      </Bouton>
    </div>
  );
}

const meta = {
  title: 'Retours et statut/Notification',
  component: Notification,
  subcomponents: { ZoneNotifications },
  args: { ton: 'info', titre: 'Mise à jour disponible', children: 'Rechargez la page pour en profiter.', onFermer: fn() },
} satisfies Meta<typeof Notification>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Succes: Story = { args: { ton: 'succes', titre: 'Commande envoyée', children: 'Vous recevrez un e-mail de confirmation.' } };
export const Danger: Story = { args: { ton: 'danger', titre: 'Erreur : paiement refusé', children: 'Vérifiez le numéro de carte.' } };
/** `useNotifier` envoie la notification à la zone. Le ton Danger reste affiché jusqu'à sa fermeture. */
export const DansLaZone: Story = {
  render: () => (
    <ZoneNotifications>
      <Declencheurs />
    </ZoneNotifications>
  ),
  parameters: { docs: { story: { inline: false, height: '260px' } } },
};
