import React from 'react';

export default function BenefitItem({ Icon, title, description, index }) {
  // 2-column mobile layout borders:
  // - Right border on left column (index 0, 2)
  // - Bottom border on top row (index 0, 1)
  // Desktop layout (4 columns in 1 row):
  // - Right border on items 0, 1, 2
  // - No bottom border on any item
  const isLeftColumnMobile = index % 2 === 0;
  const isTopRowMobile = index < 2;
  const isLastDesktop = index === 3;

  return (
    <div
      className={`flex flex-col items-center text-center px-3 sm:px-4 py-7 sm:py-8 md:py-9 border-[#1a555c] ${
        isLeftColumnMobile ? 'border-r' : 'border-r-0'
      } ${
        isTopRowMobile ? 'border-b' : 'border-b-0'
      } ${
        isLastDesktop ? 'md:border-r-0' : 'md:border-r'
      } md:border-b-0`}
    >
      <div className="text-white mb-3 sm:mb-3.5 flex items-center justify-center h-7 sm:h-8">
        <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-white stroke-[1.2]" />
      </div>
      <h3 className="font-serif-luxury text-[16.5px] sm:text-[18px] md:text-[19px] text-white font-normal mb-1.5 sm:mb-2 tracking-normal">
        {title}
      </h3>
      <p className="text-[#a8bfc1] text-[11px] sm:text-[11.5px] md:text-[12px] leading-relaxed max-w-[180px] sm:max-w-[210px] mx-auto font-light">
        {description}
      </p>
    </div>
  );
}
