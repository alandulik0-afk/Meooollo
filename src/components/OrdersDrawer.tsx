import { useEffect } from 'react';
import { Mail, Trash2, X } from 'lucide-react';
import { formatSwedishDate, getVariantById, type PukOrder } from '../utils/email';

interface OrdersDrawerProps {
  open: boolean;
  orders: PukOrder[];
  onClose: () => void;
  onOpenOrder: (order: PukOrder) => void;
  onDeleteOrder: (orderId: string) => void;
  onStartOrder: () => void;
}

export function OrdersDrawer({
  open,
  orders,
  onClose,
  onOpenOrder,
  onDeleteOrder,
  onStartOrder,
}: OrdersDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-md h-full bg-surface border-l border-border-hairline shadow-xl flex flex-col">
        <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-4">
          <div>
            <h2 id="orders-drawer-title" className="font-serif text-xl font-medium text-ink">
              Mina mail
            </h2>
            <p className="text-xs text-ink-subtle tabular-nums">
              {orders.length} sparade beställningar i din webbläsare
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng sidopanel"
            className="p-2 -mr-2 text-ink-muted hover:text-ink hover:bg-surface-muted rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {orders.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-surface-muted flex items-center justify-center text-ink-subtle">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-ink">Inga beställda mail ännu</p>
                <p className="text-sm text-ink-muted">
                  Skapa ditt första kostnadsfria recept av Puk Puk Puk så sparas det här.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartOrder();
                }}
                className="px-5 py-2.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover rounded-lg transition-colors cursor-pointer"
              >
                Beställ gratis
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-border-hairline">
              {orders.map((order) => {
                const variant = getVariantById(order.variantId);
                return (
                  <li key={order.id} className="py-4 first:pt-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{variant.name}</p>
                        <p className="text-xs font-mono text-ink-muted truncate">
                          {order.recipientEmail}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-ink-subtle whitespace-nowrap tabular-nums">
                        0 kr
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-ink-subtle tabular-nums">
                      <span>{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.quantity} st</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatSwedishDate(order.createdAt)}</span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenOrder(order)}
                        className="text-sm font-medium text-pine hover:text-pine-hover underline underline-offset-4 cursor-pointer"
                      >
                        Öppna mail &amp; recept
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        aria-label={`Ta bort beställning ${order.id}`}
                        className="p-1.5 text-ink-subtle hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
