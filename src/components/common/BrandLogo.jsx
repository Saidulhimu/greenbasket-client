import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', inverted = false, size = 'md' }) {
  const markSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const logoSrc = inverted ? '/greenbasket-logo-light.svg' : '/greenbasket-logo.svg';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <img
        src={logoSrc}
        alt="GreenBasket mark"
        className={`${markSize} object-contain shrink-0 transition-transform duration-200 group-hover:scale-105`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading font-bold tracking-tight ${textSize} ${
            inverted ? 'text-white' : 'text-primary'
          }`}
        >
          GreenBasket
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.16em] mt-0.5 ${
            inverted ? 'text-[#A3E635]' : 'text-olive'
          }`}
        >
          Fresh Organic Market
        </span>
      </span>
    </Link>
  );
}
