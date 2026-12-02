import React from 'react';
import { ChevronDown } from 'lucide-react';
import { faqs } from '../landing/FaqSection';
import { container, focusRing, sectionTitle } from './styles';

export const EpureeFaq: React.FC = () => (
  <section id="faq" aria-labelledby="faq-titre" className="scroll-mt-16 border-t border-border py-24">
    <div className={`${container} grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16`}>
      <h2 id="faq-titre" className={sectionTitle}>
        Questions fréquentes
      </h2>

      <div className="border-b border-border">
        {faqs.map((faq) => (
          <details key={faq.q} className="group border-t border-border">
            <summary
              className={`flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-6 text-[17px] font-medium [&::-webkit-details-marker]:hidden ${focusRing}`}
            >
              {faq.q}
              <ChevronDown
                aria-hidden
                size={18}
                className="shrink-0 text-txt-2 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="max-w-[62ch] pb-7 leading-[1.7] text-txt-2">{faq.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
