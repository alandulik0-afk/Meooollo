import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, LEAFLET_SPECS, PRODUCT_VARIANTS } from '../data/products';

export function LeafletSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section id="bipacksedel" className="py-20 md:py-24 border-t border-border-hairline bg-surface">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-pine">Bipacksedel</p>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl font-medium tracking-tight text-ink text-balance">
              Produktinformation i korthet
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Här hittar du alla fakta om Puk Puk Puk, från doseringsråd till vad som ingår i
              ditt levererade e-postbrev.
            </p>

            <dl className="mt-8 border-t border-border-hairline divide-y divide-border-hairline">
              {LEAFLET_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-6"
                >
                  <dt className="text-sm font-medium text-ink">{spec.label}</dt>
                  <dd className="sm:col-span-2 text-sm leading-relaxed text-ink-muted">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10">
              <h3 className="text-sm font-semibold text-ink">Jämförelse av styrkor</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border-hairline text-xs text-ink-subtle">
                      <th className="py-3 pr-4 font-medium">Variant</th>
                      <th className="py-3 pr-4 font-medium">Styrka</th>
                      <th className="py-3 pr-4 font-medium">Upplevd effekt</th>
                      <th className="py-3 font-medium text-right">Pris</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-hairline">
                    {PRODUCT_VARIANTS.map((variant) => (
                      <tr key={variant.id}>
                        <td className="py-3.5 pr-4 font-medium text-ink whitespace-nowrap">
                          {variant.shortName}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-ink-muted whitespace-nowrap tabular-nums">
                          {variant.strength}
                        </td>
                        <td className="py-3.5 pr-4 text-ink-muted">{variant.onset}</td>
                        <td className="py-3.5 font-mono text-xs font-medium text-pine text-right whitespace-nowrap tabular-nums">
                          0 kr
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-pine">Vanliga frågor</p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-ink">
              Bra att veta innan beställning
            </h3>

            <div className="mt-6 border-t border-border-hairline divide-y divide-border-hairline">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-sm font-medium text-ink group-hover:text-pine transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-ink-subtle transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-pine' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm leading-relaxed text-ink-muted">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
