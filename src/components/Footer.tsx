import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const Footer: React.FC = () => {
  const { settings } = useSettings();

  return (
    <footer className="bg-black border-t border-white/10 pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-1 md:col-span-2">
          <Link to="/" className="text-3xl font-bold tracking-tighter mb-6 block">
            <span className="text-blue-500">TVAS</span>
            <span>kr</span>
          </Link>
          <p className="text-gray-400 max-w-md mb-8 leading-relaxed">
            {settings.seoDescription}
          </p>
          <div className="flex gap-4">
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 hover:bg-blue-600 rounded-full transition-all">
              <Instagram size={20} />
            </a>
            <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 hover:bg-blue-600 rounded-full transition-all">
              <Facebook size={20} />
            </a>
            <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 hover:bg-blue-600 rounded-full transition-all">
              <Twitter size={20} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold tracking-widest text-white/50 uppercase mb-6">Quick Links</h4>
          <ul className="flex flex-col gap-4 text-sm font-medium">
            <li><Link to="/" className="hover:text-blue-500 transition-colors">HOME</Link></li>
            <li><Link to="/shop" className="hover:text-blue-500 transition-colors">SHOP</Link></li>
            <li><Link to="/journal" className="hover:text-blue-500 transition-colors">JOURNAL</Link></li>
            <li><Link to="/about" className="hover:text-blue-500 transition-colors">ABOUT US</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold tracking-widest text-white/50 uppercase mb-6">Contact Us</h4>
          <ul className="flex flex-col gap-4 text-sm font-medium text-gray-400">
            <li className="flex items-center gap-3"><Mail size={16} className="text-blue-500" /> {settings.contactEmail}</li>
            <li className="flex items-center gap-3"><Phone size={16} className="text-blue-500" /> {settings.contactPhone}</li>
            <li className="flex items-center gap-3"><MapPin size={16} className="text-blue-500" /> {settings.contactAddress}</li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-xs font-medium text-gray-500">
        <p>{settings.copyright}</p>
        <div className="flex gap-8">
          <Link to="/privacy" className="hover:text-white transition-colors">PRIVACY POLICY</Link>
          <Link to="/terms" className="hover:text-white transition-colors">TERMS OF SERVICE</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
