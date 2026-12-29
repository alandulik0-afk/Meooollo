import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { OrderSection } from './components/OrderSection';
import { LeafletSection } from './components/LeafletSection';
import { EmailReceiptModal } from './components/EmailReceiptModal';
import { OrdersDrawer } from './components/OrdersDrawer';
import { OwnerPanel } from './components/OwnerPanel';
import { HERO_IMAGE, PRODUCT_VARIANTS, type ProductVariant } from './data/products';
import { generateOrderId, loadOrders, saveOrders, type PukOrder } from './utils/email';
import { createOrderInFirestore } from './utils/ordersFirestore';

export default function App() {
  const [selectedVariantId, setSelectedVariantId] = useState<ProductVariant['id']>('original');
  const [orders, setOrders] = useState<PukOrder[]>([]);
  const [activeOrder, setActiveOrder] = useState<PukOrder | null>(null);
  const [ordersDrawerOpen, setOrdersDrawerOpen] = useState(false);
  const [ownerPanelOpen, setOwnerPanelOpen] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  useEffect(() => {
    setOrders(loadOrders());
  }, []);

  const scrollToOrder = () => {
    const el = document.getElementById('bestall');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectVariant = (variantId: ProductVariant['id']) => {
    setSelectedVariantId(variantId);
    scrollToOrder();
  };

  const handleSubmitOrder = async (payload: {
    variantId: ProductVariant['id'];
    quantity: number;
    recipientEmail: string;
    recipientName: string;
    note: string;
  }): Promise<boolean> => {
    const newOrder: PukOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      price: 0,
      status: 'skickad',
      ...payload,
    };

    setSubmittingOrder(true);
    setSubmitError(null);
    try {
      await createOrderInFirestore(newOrder);
      const nextOrders = [newOrder, ...orders];
      setOrders(nextOrders);
      saveOrders(nextOrders);
      setActiveOrder(newOrder);
      return true;
    } catch {
      setSubmitError(
        'Kunde inte spara beställningen i databasen just nu. Kontrollera uppgifterna och försök igen.',
      );
      return false;
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleDeleteLocalOrder = (orderId: string) => {
    const nextOrders = orders.filter((item) => item.id !== orderId);
    setOrders(nextOrders);
    saveOrders(nextOrders);
    if (activeOrder?.id === orderId) {
      setActiveOrder(null);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        orderCount={orders.length}
        onOpenOrders={() => setOrdersDrawerOpen(true)}
        onOpenOwner={() => setOwnerPanelOpen(true)}
        onNavigateOrder={scrollToOrder}
      />

      <main className="flex-1 no-print">
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 md:pt-16 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-pine">
                Digitalt skämtapotek · Receptfritt
              </p>
              <h1
                className="mt-4 font-serif font-medium tracking-tight text-ink leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.4rem, 4.4vw, 3.85rem)' }}
              >
                Puk Puk Puk — gratis lindring direkt på mail.
              </h1>
              <p className="mt-6 text-base md:text-lg leading-relaxed text-ink-muted max-w-xl">
                Beställ det fiktiva digitala läkemedlet Puk Puk Puk för 0 kr och få ett komplett
                e-recept med bipacksedel redo att läsa, spara som .eml-fil eller skicka vidare.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={scrollToOrder}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover transition-colors rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span>Beställ gratis nu</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#bipacksedel"
                  className="text-sm font-medium text-ink hover:text-pine underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Läs bipacksedel
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[430px] rounded-xl overflow-hidden bg-surface-muted border border-border-hairline">
                {!heroImageFailed ? (
                  <img
                    src={HERO_IMAGE.src}
                    alt={HERO_IMAGE.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-surface-muted to-canvas">
                    <span className="font-serif text-4xl text-ink">Puk Puk Puk</span>
                    <span className="mt-2 text-sm text-ink-muted">0 kr · Levereras via mail</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <dl className="mt-14 pt-8 border-t border-border-hairline grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <dt className="text-xs text-ink-subtle">Pris &amp; leverans</dt>
              <dd className="mt-1.5 text-base font-semibold text-ink tabular-nums">0 kr, alltid gratis</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Format</dt>
              <dd className="mt-1.5 text-base font-semibold text-ink">Digitalt e-postbrev</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Sortiment</dt>
              <dd className="mt-1.5 text-base font-semibold text-ink tabular-nums">3 styrkor att välja</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">Innehåll</dt>
              <dd className="mt-1.5 text-base font-semibold text-ink">Fiktivt skämtrecept</dd>
            </div>
          </dl>
        </section>

        <section id="varianter" className="py-20 md:py-24 border-t border-border-hairline">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-pine">Sortiment</p>
              <h2 className="mt-2 font-serif text-3xl md:text-4xl font-medium tracking-tight text-ink text-balance">
                Välj styrka efter dagsform
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">
                Samtliga varianter levereras som ett färdigt digitalt recept och kostar 0 kr.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {PRODUCT_VARIANTS.map((variant) => (
                <ProductCard
                  key={variant.id}
                  variant={variant}
                  isSelected={variant.id === selectedVariantId}
                  onSelect={handleSelectVariant}
                />
              ))}
            </div>
          </div>
        </section>

        <OrderSection
          selectedVariantId={selectedVariantId}
          onVariantChange={setSelectedVariantId}
          submitting={submittingOrder}
          submitError={submitError}
          onSubmitOrder={handleSubmitOrder}
        />

        <LeafletSection />
      </main>

      <footer className="border-t border-border-hairline bg-canvas no-print">
        <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-serif text-lg text-ink">Puk Puk Puk</p>
            <p className="text-xs leading-relaxed text-ink-subtle max-w-lg">
              Puk Puk Puk är en helt fiktiv humorprodukt för digitala skämtrecept. Webbplatsen
              säljer inga riktiga läkemedel och ger inte medicinsk rådgivning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-ink-muted">
            <a href="#varianter" className="hover:text-ink transition-colors whitespace-nowrap">
              Varianter
            </a>
            <a href="#bestall" className="hover:text-ink transition-colors whitespace-nowrap">
              Beställ
            </a>
            <a href="#bipacksedel" className="hover:text-ink transition-colors whitespace-nowrap">
              Bipacksedel
            </a>
            <button
              type="button"
              onClick={() => setOrdersDrawerOpen(true)}
              className="hover:text-ink transition-colors whitespace-nowrap cursor-pointer tabular-nums"
            >
              Mina mail ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setOwnerPanelOpen(true)}
              className="hover:text-ink transition-colors whitespace-nowrap cursor-pointer"
            >
              Ägarandel
            </button>
          </div>
        </div>
      </footer>

      <EmailReceiptModal
        order={activeOrder}
        onClose={() => setActiveOrder(null)}
      />

      <OrdersDrawer
        open={ordersDrawerOpen}
        orders={orders}
        onClose={() => setOrdersDrawerOpen(false)}
        onOpenOrder={(order) => {
          setOrdersDrawerOpen(false);
          setActiveOrder(order);
        }}
        onDeleteOrder={handleDeleteLocalOrder}
        onStartOrder={scrollToOrder}
      />

      <OwnerPanel
        open={ownerPanelOpen}
        onClose={() => setOwnerPanelOpen(false)}
        onOpenReceipt={(order) => {
          setOwnerPanelOpen(false);
          setActiveOrder(order);
        }}
      />
    </div>
  );
}
