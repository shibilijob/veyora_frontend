import React from 'react';
import BenefitItem from './BenefitItem';

function TruckIcon({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 4h18v12H2z" />
      <path d="M20 8h6l4 4.5v3.5h-10V8z" />
      <circle cx="7" cy="18.5" r="2.5" />
      <circle cx="25" cy="18.5" r="2.5" />
      <path d="M9.5 18.5h13" />
    </svg>
  );
}

function MoneyGuaranteeIcon({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 24 28" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3.5" y="2.5" width="17" height="23" rx="1.5" />
      <text x="12" y="16.5" textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="400" fill="currentColor" stroke="none" fontFamily="sans-serif">$</text>
    </svg>
  );
}

function CrueltyFreeIcon({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="14" cy="11" r="8" />
      <line x1="7" y1="13" x2="21" y2="13" />
      <line x1="14" y1="7" x2="14" y2="13" />
      <line x1="10.5" y1="9" x2="10.5" y2="13" />
      <line x1="17.5" y1="9" x2="17.5" y2="13" />
      <line x1="14" y1="19" x2="14" y2="25" />
    </svg>
  );
}

function CuratedQualityIcon({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

const benefitsData = [
  {
    icon: TruckIcon,
    title: 'Free Shipping',
    description: 'We offer free express shipping on all orders within 1-3 days.',
  },
  {
    icon: MoneyGuaranteeIcon,
    title: 'Money-Back Guarantee',
    description: '60-day money-back guarantee. You can try any Veyora product risk-free.',
  },
  {
    icon: CrueltyFreeIcon,
    title: '100% Cruelty-Free',
    description: 'We do not undergo animal testing. No animal products are used.',
  },
  {
    icon: CuratedQualityIcon,
    title: 'Curated Quality',
    description: 'Every fragrance, belt and sandal is selected with care to last.',
  },
];

export default function BenefitsSection() {
  return (
    <section className="w-full bg-[#0f4a50] border-t border-[#135057]">
      <div className="max-w-360 mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {benefitsData.map((item, index) => (
            <BenefitItem
              key={item.title}
              Icon={item.icon}
              title={item.title}
              description={item.description}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
