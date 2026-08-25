import { getConfiguracion } from './actions';
import ConfigClient from './ConfigClient';

export default async function ConfiguracionPage() {
  const config = await getConfiguracion();
  
  return <ConfigClient config={config} />;
}
