import { createRoot } from 'react-dom/client';
import GlobalSearch from './GlobalSearch';

export function mountGlobalSearch(host: HTMLElement, launcher: HTMLElement) {
  createRoot(host).render(<GlobalSearch launcher={launcher} />);
}
