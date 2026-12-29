import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  orderCount: number;
  onOpenOrders: () => void;
  onOpenOwner: () => void;
  onNavigateOrder: () => void;
}

export function Header({
  orderCount,
  onOpenOrders,
  onOpenOwner,
  onNavigateOrder,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileNav = (targetId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b border-border-hairline no-print">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-serif text-xl font-medium tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm"
        >
          Puk Puk Puk
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted" aria-label="Huvudnavigation">
          <a
            href="#varianter"
            className="hover:text-ink transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-ink"
          >
            Varianter
          </a>
          <a
            href="#bestall"
            className="hover:text-ink transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-ink"
          >
            Beställ
          </a>
          <button
            type="button"
            onClick={onOpenOrders}
            className="hover:text-ink transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-ink cursor-pointer tabular-nums"
          >
            {orderCount > 0 ? `Mina mail (${orderCount})` : 'Mina mail'}
          </button>
          <button
            type="button"
            onClick={onOpenOwner}
            className="hover:text-ink transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-ink cursor-pointer"
          >
            Ägarandel
          </button>
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={onNavigateOrder}
            className="px-5 py-2.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover transition-colors rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Beställ gratis
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Stäng meny' : 'Öppna meny'}
          className="md:hidden p-2.5 -mr-2 text-ink hover:bg-surface-muted rounded-lg transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border-hairline bg-surface px-6 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleMobileNav('varianter')}
            className="w-full text-left py-2.5 text-base font-medium text-ink hover:text-pine cursor-pointer"
          >
            Varianter
          </button>
          <button
            type="button"
            onClick={() => handleMobileNav('bestall')}
            className="w-full text-left py-2.5 text-base font-medium text-ink hover:text-pine cursor-pointer"
          >
            Beställ
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenOrders();
            }}
            className="w-full text-left py-2.5 text-base font-medium text-ink hover:text-pine cursor-pointer tabular-nums"
          >
            {orderCount > 0 ? `Mina mail (${orderCount})` : 'Mina mail'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenOwner();
            }}
            className="w-full text-left py-2.5 text-base font-medium text-ink hover:text-pine cursor-pointer"
          >
            Ägarandel
          </button>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateOrder();
              }}
              className="w-full py-3 text-sm font-medium text-white bg-pine hover:bg-pine-hover rounded-lg transition-colors cursor-pointer"
            >
              Beställ gratis
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
