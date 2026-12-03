import { productStatus } from '../utils/format.js';

export default function StatusBadge({ product }) {
  const status = productStatus(product);
  return <span className={`badge badge-${status.key}`}>{status.label}</span>;
}
