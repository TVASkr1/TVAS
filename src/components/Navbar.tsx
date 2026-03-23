import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, User, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { cn } from '../lib/utils';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, isAdmin, login, logout } = useAuth();
  const { settings } = useSettings();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'HOME', path: '/' },
    { name: 'SHOP', path: '/shop' },
    { name: 'JOURNAL', path: '/journal' },
    { name: 'ASK', path: '/ask' },
  ];

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 w-full z-50 transition-all duration-300 px-6 py-4',
        scrolled ? 'bg-black/80 backdrop-blur-md border-b border-white/10 py-3' : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold tracking-tighter flex items-center gap-2">
          <span className="text-blue-500">TVAS</span>
          <span>kr</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'text-sm font-medium tracking-widest hover:text-blue-500 transition-colors',
                location.pathname === link.path ? 'text-blue-500' : 'text-white/70'
              )}
            >
              {link.name}
            </Link>
          ))}
          
          <div className="flex items-center gap-4 ml-4 pl-4 border-l border-white/10">
            {user ? (
              <div className="flex items-center gap-4">
                {isAdmin && (
                  <Link to="/admin" className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <SettingsIcon size={18} />
                  </Link>
                )}
                <button onClick={logout} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <LogOut size={18} />
                </button>
                <div className="w-8 h-8 rounded-full overflow-hidden border border-blue-500">
                  <img src={user.photoURL || ''} alt={user.displayName || ''} referrerPolicy="no-referrer" />
                </div>
              </div>
            ) : (
              <button
                onClick={login}
                className="flex items-center gap-2 text-sm font-medium hover:text-blue-500 transition-colors"
              >
                <User size={18} />
                <span>LOGIN</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-black border-b border-white/10 p-6 md:hidden flex flex-col gap-6"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'text-lg font-medium tracking-widest',
                  location.pathname === link.path ? 'text-blue-500' : 'text-white/70'
                )}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              {user ? (
                <>
                  <div className="flex items-center gap-3">
                    <img src={user.photoURL || ''} className="w-10 h-10 rounded-full border border-blue-500" referrerPolicy="no-referrer" />
                    <span className="text-sm font-medium">{user.displayName}</span>
                  </div>
                  <div className="flex gap-4">
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setIsOpen(false)} className="p-2 bg-white/5 rounded-full">
                        <SettingsIcon size={20} />
                      </Link>
                    )}
                    <button onClick={logout} className="p-2 bg-white/5 rounded-full">
                      <LogOut size={20} />
                    </button>
                  </div>
                </>
              ) : (
                <button onClick={login} className="w-full py-3 bg-blue-600 rounded-lg font-bold">
                  LOGIN WITH GOOGLE
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
