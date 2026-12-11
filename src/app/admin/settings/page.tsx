import { getCatalog, requireAdmin } from '@/server/data';
import { SettingsForm } from './SettingsForm';

export default async function SettingsPage() {
  await requireAdmin();
  const { settings } = await getCatalog();
  return (
    <>
      <h1>Ajustes</h1>
      <SettingsForm settings={settings} />
    </>
  );
}
