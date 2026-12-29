import { useState, type FormEvent } from 'react';
import { Minus, Plus, Mail, ArrowRight } from 'lucide-react';
import { PRODUCT_VARIANTS, type ProductVariant } from '../data/products';
import {
  EMAIL_MAX_LENGTH,
  EMAIL_MIN_LENGTH,
  EMAIL_REGEX,
  getVariantById,
  NOTE_MAX_LENGTH,
  QUANTITY_MAX,
  QUANTITY_MIN,
  RECIPIENT_NAME_MAX_LENGTH,
} from '../utils/email';

interface OrderSectionProps {
  selectedVariantId: ProductVariant['id'];
  onVariantChange: (id: ProductVariant['id']) => void;
  submitting: boolean;
  submitError: string | null;
  onSubmitOrder: (payload: {
    variantId: ProductVariant['id'];
    quantity: number;
    recipientEmail: string;
    recipientName: string;
    note: string;
  }) => Promise<boolean>;
}

export function OrderSection({
  selectedVariantId,
  onVariantChange,
  submitting,
  submitError,
  onSubmitOrder,
}: OrderSectionProps) {
  const [quantity, setQuantity] = useState(QUANTITY_MIN);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [note, setNote] = useState('');
  const [acceptedFiction, setAcceptedFiction] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeVariant = getVariantById(selectedVariantId);
  const todayLabel = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'medium',
  }).format(new Date());

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = recipientEmail.trim();
    const trimmedName = recipientName.trim();
    const trimmedNote = note.trim();

    if (!trimmedEmail) {
      setError('Ange en e-postadress dit receptet ska adresseras.');
      return;
    }

    if (
      trimmedEmail.length < EMAIL_MIN_LENGTH ||
      trimmedEmail.length > EMAIL_MAX_LENGTH ||
      !EMAIL_REGEX.test(trimmedEmail)
    ) {
      setError('Kontrollera e-postadressen — den verkar sakna @ eller domän.');
      return;
    }

    if (trimmedName.length > RECIPIENT_NAME_MAX_LENGTH) {
      setError(`Namnet får vara högst ${RECIPIENT_NAME_MAX_LENGTH} tecken.`);
      return;
    }

    if (trimmedNote.length > NOTE_MAX_LENGTH) {
      setError(`Anteckningen får vara högst ${NOTE_MAX_LENGTH} tecken.`);
      return;
    }

    if (!acceptedFiction) {
      setError('Bekräfta att du förstår att Puk Puk Puk är ett fiktivt digitalt skämtläkemedel.');
      return;
    }

    setError(null);
    const ok = await onSubmitOrder({
      variantId: selectedVariantId,
      quantity,
      recipientEmail: trimmedEmail,
      recipientName: trimmedName,
      note: trimmedNote,
    });

    if (ok) {
      setRecipientEmail('');
      setRecipientName('');
      setNote('');
      setQuantity(QUANTITY_MIN);
    }
  };

  const visibleError = error || submitError;

  return (
    <section id="bestall" className="py-20 md:py-24 border-t border-border-hairline">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-pine">Beställning · 0 kr</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl font-medium tracking-tight text-ink text-balance">
            Beställ Puk Puk Puk direkt till din inkorg
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            Välj styrka, ange mottagarens e-postadress och få ditt färdiga digitala e-recept
            omedelbart som förhandsvisning, nedladdningsbar .eml-fil eller kopierbar mailtext.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-surface border border-border-hairline rounded-xl p-6 md:p-8 space-y-6"
          >
            <fieldset>
              <legend className="text-sm font-medium text-ink">1. Välj variant</legend>
              <div className="mt-3 grid grid-cols-3 gap-1 p-1 bg-surface-muted rounded-lg">
                {PRODUCT_VARIANTS.map((variant) => {
                  const active = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onVariantChange(variant.id)}
                      className={`py-2.5 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        active
                          ? 'bg-surface text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {variant.shortName}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-ink-subtle tabular-nums">
                {activeVariant.name} · {activeVariant.strength} · {activeVariant.form}
              </p>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="sm:col-span-2">
                <label htmlFor="recipient-email" className="block text-sm font-medium text-ink">
                  2. Mottagarens e-postadress <span className="text-pine">*</span>
                </label>
                <input
                  id="recipient-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={EMAIL_MAX_LENGTH}
                  required
                  value={recipientEmail}
                  onChange={(e) => {
                    setRecipientEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="namn@exempel.se"
                  className="mt-2 w-full h-11 px-3.5 text-sm text-ink bg-canvas border border-border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:bg-surface focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15 transition-colors"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-ink">3. Antal doser</span>
                <div className="mt-2 h-11 flex items-center justify-between bg-canvas border border-border-hairline rounded-lg px-1.5">
                  <button
                    type="button"
                    aria-label="Minska antal"
                    onClick={() => setQuantity((q) => Math.max(QUANTITY_MIN, q - 1))}
                    disabled={quantity <= QUANTITY_MIN}
                    className="w-8 h-8 flex items-center justify-center rounded-md text-ink hover:bg-surface-muted disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-mono font-medium text-ink tabular-nums">
                    {quantity} st
                  </span>
                  <button
                    type="button"
                    aria-label="Öka antal"
                    onClick={() => setQuantity((q) => Math.min(QUANTITY_MAX, q + 1))}
                    disabled={quantity >= QUANTITY_MAX}
                    className="w-8 h-8 flex items-center justify-center rounded-md text-ink hover:bg-surface-muted disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="recipient-name" className="block text-sm font-medium text-ink">
                4. Namn på receptet (valfritt)
              </label>
              <input
                id="recipient-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={RECIPIENT_NAME_MAX_LENGTH}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Till exempel Anna Svensson"
                className="mt-2 w-full h-11 px-3.5 text-sm text-ink bg-canvas border border-border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:bg-surface focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="order-note" className="block text-sm font-medium text-ink">
                5. Orsak eller personlig hälsning (valfritt)
              </label>
              <textarea
                id="order-note"
                name="note"
                rows={3}
                maxLength={NOTE_MAX_LENGTH}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Till exempel: För en extra tung måndag på jobbet."
                className="mt-2 w-full px-3.5 py-2.5 text-sm text-ink bg-canvas border border-border-hairline rounded-lg placeholder:text-ink-subtle/70 focus:bg-surface focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15 transition-colors resize-none"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedFiction}
                onChange={(e) => {
                  setAcceptedFiction(e.target.checked);
                  if (error) setError(null);
                }}
                className="mt-0.5 w-4 h-4 rounded border-border-hairline accent-pine cursor-pointer"
              />
              <span className="text-xs leading-relaxed text-ink-muted">
                Jag förstår att Puk Puk Puk är ett helt fiktivt digitalt skämtläkemedel utan
                medicinsk effekt. Beställningen registreras så att ägaren kan se mottagarens
                e-postadress i ägardelen, och ditt färdiga mail visas direkt här för nedladdning.
              </span>
            </label>

            {visibleError && (
              <p
                role="alert"
                className="text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
              >
                {visibleError}
              </p>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border-hairline">
              <div className="tabular-nums">
                <p className="text-xs text-ink-subtle">Totalt att betala</p>
                <p className="text-xl font-semibold text-ink">
                  0 kr <span className="text-sm font-normal text-ink-subtle">inkl. digital frakt</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover disabled:opacity-60 transition-colors rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span>{submitting ? 'Skickar beställning…' : 'Skapa & hämta mail'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          <aside className="lg:col-span-5" aria-label="Förhandsvisning av mailet">
            <div className="bg-surface border border-border-hairline rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-3 bg-surface-muted/50">
                <div className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Mail className="w-4 h-4 text-pine shrink-0" aria-hidden="true" />
                  <span>Förhandsvisning av ditt mail</span>
                </div>
                <span className="text-xs font-mono text-ink-subtle tabular-nums">{todayLabel}</span>
              </div>

              <div className="p-6 space-y-5">
                <dl className="space-y-2 text-sm">
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 text-ink-subtle">Från:</dt>
                    <dd className="text-ink font-mono text-xs self-center truncate">
                      recept@pukpukpuk.example
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 text-ink-subtle">Till:</dt>
                    <dd className="text-ink font-mono text-xs self-center truncate">
                      {recipientEmail.trim() || 'din.adress@exempel.se'}
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 text-ink-subtle">Ämne:</dt>
                    <dd className="text-ink font-medium truncate">
                      Ditt digitala recept: {activeVariant.name}
                    </dd>
                  </div>
                </dl>

                <div className="pt-5 border-t border-border-hairline space-y-4">
                  <div>
                    <p className="font-serif text-xl text-ink">{activeVariant.name}</p>
                    <p className="mt-1 text-xs text-ink-subtle tabular-nums">
                      {activeVariant.strength} · {quantity} st · 0 kr
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-ink-muted">
                    Hej {recipientName.trim() || 'du'}, ditt kostnadsfria digitala e-recept är
                    redo.
                    {note.trim() ? ` Notering: ”${note.trim()}”` : ''}
                  </p>

                  <div className="pt-3 border-t border-border-hairline">
                    <p className="text-xs font-medium text-ink">Dosering</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {activeVariant.dosage}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-ink-subtle">
                    Fiktivt skämtläkemedel · fullständig bipacksedel och nedladdningsbar .eml-fil
                    visas när du skickar beställningen.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
