import { products } from '../data/products';

const STORAGE_KEY = 'veyora-demo-orders';
const LAST_ORDER_KEY = 'veyora-last-demo-order';

function readStoredOrders() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter((order) => order && typeof order.id === 'string' && Number.isFinite(order.total) && Array.isArray(order.lines)) : [];
  } catch { return []; }
}

const sampleOrders = [{ id: 'DEMO-EXAMPLE', date: '2026-09-12T10:00:00.000Z', status: 'Sample only', total: 12800, sample: true, lines: [{ productId: 'p11', variant: 'Gold / Ivory', quantity: 1, unitPrice: 12800 }] }];
export function listDemoOrders() { const saved = readStoredOrders(); return saved.length ? saved : sampleOrders; }

export function createDemoOrder(cartLines, customer) {
  try {
    if (!Array.isArray(cartLines) || cartLines.length === 0) throw new Error('Add a piece to your bag before continuing.');
    const lines = cartLines.map((line) => {
      const product = products.find((item) => item.id === line.productId);
      if (!product || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > product.stock) throw new Error('The bag contains an unavailable quantity. Please review your bag.');
      if (product.variants?.length && !product.variants.includes(line.variant)) throw new Error('Choose a valid option for each piece before continuing.');
      return { key: line.key, productId: product.id, variant: line.variant, quantity: line.quantity, unitPrice: product.price };
    });
    const order = { id: `VY-${Date.now().toString().slice(-7)}`, date: new Date().toISOString(), status: 'Demo order', total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0), lines, customer: { ...customer } };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...readStoredOrders()]));
    localStorage.setItem(LAST_ORDER_KEY, order.id);
    return { ok: true, order };
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : 'This browser could not save the demo order.' }; }
}

export function getLatestDemoOrder() {
  try { const id = localStorage.getItem(LAST_ORDER_KEY); return listDemoOrders().find((order) => order.id === id) || null; }
  catch { return null; }
}
