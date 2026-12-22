import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  return (
    <footer className="print:hidden bg-[#0F3D2E] text-white mt-20 border-t border-[#14532D]">
      <div className="gb-container py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <BrandLogo to="/" inverted />
          <p className="text-sm text-white/80 leading-relaxed max-w-xs">
            Your neighborhood organic grocery marketplace connecting local fresh stores directly
            with your kitchen table.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GreenBasket on X"
              className="w-9 h-9 rounded-xl bg-white/10 text-[#22C55E] hover:bg-[#22C55E] hover:text-[#0F3D2E] transition-colors flex items-center justify-center"
            >
              {/* New X logo as required */}
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GreenBasket on Facebook"
              className="w-9 h-9 rounded-xl bg-white/10 text-[#22C55E] hover:bg-[#22C55E] hover:text-[#0F3D2E] transition-colors flex items-center justify-center"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3H13.5V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z" />
              </svg>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GreenBasket on Instagram"
              className="w-9 h-9 rounded-xl bg-white/10 text-[#22C55E] hover:bg-[#22C55E] hover:text-[#0F3D2E] transition-colors flex items-center justify-center"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-heading text-base font-bold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <Link to="/" className="hover:text-[#A3E635] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-[#A3E635] transition-colors">
                Browse Shop
              </Link>
            </li>
            <li>
              <Link to="/shop?discounted=true" className="hover:text-[#A3E635] transition-colors">
                Special Offers
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-[#A3E635] transition-colors">
                Customer Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-[#A3E635] transition-colors">
                Become a Store Manager
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-base font-bold text-white mb-4">
            Grocery Categories
          </h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <Link
                to="/shop?category=Fresh+Produce"
                className="hover:text-[#A3E635] transition-colors"
              >
                Fresh Produce
              </Link>
            </li>
            <li>
              <Link
                to="/shop?category=Dairy+%26+Eggs"
                className="hover:text-[#A3E635] transition-colors"
              >
                Dairy & Eggs
              </Link>
            </li>
            <li>
              <Link
                to="/shop?category=Bakery+%26+Grains"
                className="hover:text-[#A3E635] transition-colors"
              >
                Bakery & Grains
              </Link>
            </li>
            <li>
              <Link
                to="/shop?category=Pantry+Staples"
                className="hover:text-[#A3E635] transition-colors"
              >
                Pantry Staples
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Beverages" className="hover:text-[#A3E635] transition-colors">
                Beverages
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-base font-bold text-white mb-4">
            Contact & Support
          </h4>
          <ul className="space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
              <span>House 42, Road 11, Banani, Dhaka 1213</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>support@greenbasket.market</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="gb-container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/75">
          <p>
            © {new Date().getFullYear()} GreenBasket Smart Grocery Marketplace. All rights reserved.
          </p>
          <p>Fresh groceries · Verified stores · Secure checkout</p>
        </div>
      </div>
    </footer>
  );
}
