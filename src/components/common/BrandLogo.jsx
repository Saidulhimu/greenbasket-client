import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', inverted = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span
        className={`${iconSize} rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 shadow-xs ${
          inverted ? 'bg-warm-card text-earthy' : 'bg-earthy text-cream'
        }`}
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-5 h-5" aria-hidden="true">
          <path
            d="M7 15H29L27 26.2C26.7 27.8 25.3 29 23.7 29H12.3C10.7 29 9.3 27.8 9 26.2L7 15Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 15L15.8 8.5M23.5 15L20.2 8.5"
            stroke={inverted ? '#5E7C3A' : '#A3C572'}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M5 15H31" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M14.5 20V24M18 20V24M21.5 20V24"
            stroke={inverted ? '#D9772B' : '#E59A58'}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading font-bold tracking-tight ${textSize} ${
            inverted ? 'text-cream' : 'text-earthy'
          }`}
        >
          GreenBasket
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.16em] mt-0.5 ${
            inverted ? 'text-beige/80' : 'text-olive'
          }`}
        >
          Warm Organic Market
        </span>
      </span>
    </Link>
  );
}
