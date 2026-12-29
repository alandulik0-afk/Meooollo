import { useState } from 'react';
import { Check } from 'lucide-react';
import type { ProductVariant } from '../data/products';

interface ProductCardProps {
  variant: ProductVariant;
  isSelected: boolean;
  onSelect: (variantId: ProductVariant['id']) => void;
}

export function ProductCard({ variant, isSelected, onSelect }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article
      className={`group flex flex-col bg-surface rounded-xl overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 ${
        isSelected ? 'border-pine ring-1 ring-pine' : 'border-border-hairline hover:border-ink/25'
      }`}
    >
      <div className="relative aspect-[4/3] w-full bg-surface-muted overflow-hidden">
        {!imageFailed ? (
          <img
            src={variant.image}
            alt={variant.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-surface-muted to-canvas">
            <span className="font-serif text-2xl text-ink">{variant.shortName}</span>
            <span className="mt-1 text-xs font-mono text-ink-muted tabular-nums">{variant.strength}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-6">
        <div className="flex items-center gap-2 text-xs text-ink-subtle tabular-nums">
          <span>{variant.strength}</span>
          <span aria-hidden="true">·</span>
          <span>{variant.deliveryTag}</span>
        </div>

        <h3 className="mt-2 font-serif text-xl font-medium text-ink leading-snug">
          {variant.name}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted flex-1">
          {variant.summary}
        </p>

        <div className="mt-6 pt-4 border-t border-border-hairline flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-lg font-semibold text-ink">0 kr</span>
            <span className="text-xs text-ink-subtle">gratis via mail</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(variant.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isSelected
                ? 'bg-pine text-white'
                : 'bg-surface-muted text-ink hover:bg-pine hover:text-white'
            }`}
          >
            {isSelected && <Check className="w-4 h-4" aria-hidden="true" />}
            <span>{isSelected ? 'Vald variant' : 'Välj variant'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
