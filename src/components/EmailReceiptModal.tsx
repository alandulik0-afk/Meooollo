import { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Printer, X } from 'lucide-react';
import {
  buildEmailSubject,
  buildMailtoHref,
  buildPlainTextEmail,
  downloadEmlFile,
  formatSwedishDate,
  getVariantById,
  type PukOrder,
} from '../utils/email';

interface EmailReceiptModalProps {
  order: PukOrder | null;
  onClose: () => void;
}

export function EmailReceiptModal({ order, onClose }: EmailReceiptModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [order?.id]);

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const variant = getVariantById(order.variantId);
  const subject = buildEmailSubject(order);
  const formattedDate = formatSwedishDate(order.createdAt);
  const mailtoHref = buildMailtoHref(order);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextEmail(order));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-surface rounded-xl border border-border-hairline shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-4 bg-canvas no-print">
          <div>
            <p className="text-xs font-medium text-pine">Beställningen är klar · 0 kr</p>
            <h2 id="email-modal-title" className="text-base font-semibold text-ink">
              Ditt mail är redo att hämtas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng förhandsvisning"
            className="p-2 -mr-2 text-ink-muted hover:text-ink hover:bg-surface-muted rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <div id="printable-prescription" className="p-6 sm:p-8 space-y-6">
            <div className="pb-5 border-b border-border-hairline space-y-2 text-sm">
              <p className="font-semibold text-lg text-ink">{subject}</p>
              <dl className="grid grid-cols-[64px_1fr] gap-y-1 text-xs">
                <dt className="text-ink-subtle">Från</dt>
                <dd className="font-mono text-ink">Puk Puk Puk &lt;recept@pukpukpuk.example&gt;</dd>
                <dt className="text-ink-subtle">Till</dt>
                <dd className="font-mono text-ink break-all">
                  {order.recipientName ? `${order.recipientName} ` : ''}&lt;{order.recipientEmail}&gt;
                </dd>
                <dt className="text-ink-subtle">Datum</dt>
                <dd className="text-ink tabular-nums">{formattedDate}</dd>
              </dl>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div>
                <p className="text-xs text-ink-subtle font-mono tabular-nums">
                  Order {order.id}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-ink">
                  {variant.name}
                </h3>
                <p className="mt-1 text-sm text-ink-muted tabular-nums">
                  {variant.strength} · {order.quantity} st · Totalt 0 kr
                </p>
              </div>
              <div className="px-4 py-2.5 bg-pine-tint rounded-lg text-left sm:text-right shrink-0">
                <p className="text-xs font-medium text-pine">Receptfritt · Gratis</p>
                <p className="text-xs text-ink-muted">Fiktivt e-recept</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-ink">
              Hej {order.recipientName || 'mottagare'}, tack för din beställning av{' '}
              <strong>{variant.name}</strong>. Här är ditt fullständiga digitala recept och
              bipacksedel.
            </p>

            {order.note && (
              <div className="p-4 bg-canvas rounded-lg border border-border-hairline">
                <p className="text-xs font-medium text-ink-subtle">Personlig anteckning</p>
                <p className="mt-1 text-sm text-ink leading-relaxed">{order.note}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div>
                <h4 className="text-xs font-semibold text-ink">Dosering</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{variant.dosage}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-ink">Förvaring</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{variant.storage}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-ink">Verksamma skämtämnen</h4>
                <ul className="mt-1.5 space-y-1 text-sm text-ink-muted">
                  {variant.activeIngredients.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-ink">Möjliga biverkningar</h4>
                <ul className="mt-1.5 space-y-1 text-sm text-ink-muted">
                  {variant.sideEffects.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="pt-4 border-t border-border-hairline text-xs leading-relaxed text-ink-subtle">
              Obs: Den här webbplatsen har ingen extern mailserver inkopplad, så ditt mail
              skapas direkt här för läsning, nedladdning som .eml-fil eller vidarebefordran via
              ditt eget e-postprogram. Puk Puk Puk är en fiktiv humorprodukt och ersätter inte
              riktiga läkemedel.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border-hairline bg-canvas flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={() => downloadEmlFile(order)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Ladda ner .eml</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink bg-surface border border-border-hairline hover:border-ink/30 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-pine" aria-hidden="true" />
                <span>Kopierat</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Kopiera text</span>
              </>
            )}
          </button>

          <a
            href={mailtoHref}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink bg-surface border border-border-hairline hover:border-ink/30 rounded-lg transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>Öppna i mailapp</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap cursor-pointer ml-auto"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Skriv ut</span>
          </button>
        </div>
      </div>
    </div>
  );
}
