import React, { useState } from 'react';
import { Home, Menu, X, ChevronDown, User, Lock, Mail, Phone, MapPin, Heart, Search, BarChart2, DollarSign, Building2, Landmark } from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '', fullName: '', phone: '', mlsListing: '', propertyAddress: '' });

  const buyOptions = [
    { id: 'listings', label: 'Browse Homes', description: 'Search all available listings', icon: <Search className="h-4 w-4" /> },
    { id: 'buy-with-us', label: 'Buy with The Hub', description: 'Get a dedicated coordinator', icon: <Building2 className="h-4 w-4" /> },
    { id: 'neighborhood-comparison', label: 'Compare Neighborhoods', description: 'Side-by-side area analysis', icon: <BarChart2 className="h-4 w-4" /> },
    { id: 'mortgage-calculator', label: 'Mortgage Calculator', description: 'Estimate your payments', icon: <DollarSign className="h-4 w-4" /> },
  ];

  const sellOptions = [
    { id: 'sell', label: 'List Your Home', description: 'Get your home on the market', icon: <Home className="h-4 w-4" /> },
    { id: 'cash-offer', label: 'Instant Cash Offer', description: 'Get an offer in 24 hours', icon: <Landmark className="h-4 w-4" /> },
    { id: 'market-insights', label: 'Market Insights', description: 'See what your home is worth', icon: <BarChart2 className="h-4 w-4" /> },
  ];

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowAuthModal(false);
    onNavigate('chat');
  };

  return (
    <>
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            {/* Logo */}
            <div className="flex items-center cursor-pointer group" onClick={() => onNavigate('home')}>
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-2.5 group-hover:scale-105 transition-transform shadow-md shadow-blue-200">
                <Home className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">The <span className="text-blue-500">Hub</span></span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => onNavigate('home')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === 'home' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                Home
              </button>

              {/* Buy Dropdown */}
              <div className="relative" onMouseEnter={() => setShowDropdown('buy')} onMouseLeave={() => setShowDropdown(null)}>
                <button className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === 'listings' || currentPage === 'buy-with-us' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                  Buy <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showDropdown === 'buy' ? 'rotate-180' : ''}`} />
                </button>
                {showDropdown === 'buy' && (
                  <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50">
                    {buyOptions.map(opt => (
                      <button key={opt.id} onClick={() => { onNavigate(opt.id); setShowDropdown(null); }}
                        className="w-full flex items-start gap-3 p-3 rounded-xl hover:bg-blue-50 transition-colors text-left group">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-blue-200 transition-colors flex-shrink-0 mt-0.5">{opt.icon}</div>
                        <div>
                          <div className="font-semibold text-gray-800 text-sm">{opt.label}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{opt.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Sell Dropdown */}
              <div className="relative" onMouseEnter={() => setShowDropdown('sell')} onMouseLeave={() => setShowDropdown(null)}>
                <button className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === 'sell' || currentPage === 'cash-offer' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                  Sell <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showDropdown === 'sell' ? 'rotate-180' : ''}`} />
                </button>
                {showDropdown === 'sell' && (
                  <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50">
                    {sellOptions.map(opt => (
                      <button key={opt.id} onClick={() => { onNavigate(opt.id); setShowDropdown(null); }}
                        className="w-full flex items-start gap-3 p-3 rounded-xl hover:bg-blue-50 transition-colors text-left group">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-blue-200 transition-colors flex-shrink-0 mt-0.5">{opt.icon}</div>
                        <div>
                          <div className="font-semibold text-gray-800 text-sm">{opt.label}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{opt.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button onClick={() => onNavigate('market-insights')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === 'market-insights' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                Market
              </button>
            </nav>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-2">
              <button onClick={() => onNavigate('saved')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === 'saved' ? 'bg-red-50 text-red-500' : 'text-gray-600 hover:bg-gray-50'}`}>
                <Heart className={`h-4 w-4 ${currentPage === 'saved' ? 'fill-current text-red-500' : ''}`} />
                Saved
              </button>
              <button onClick={() => setShowAuthModal(true)}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-200 hover:shadow-blue-300 hover:scale-105">
                Sign In
              </button>
            </div>

            {/* Mobile menu button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100">
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-1">
            {[
              { id: 'home', label: 'Home' },
              { id: 'listings', label: 'Browse Homes' },
              { id: 'buy-with-us', label: 'Buy with The Hub' },
              { id: 'sell', label: 'List Your Home' },
              { id: 'cash-offer', label: 'Instant Cash Offer' },
              { id: 'market-insights', label: 'Market Insights' },
              { id: 'mortgage-calculator', label: 'Mortgage Calculator' },
              { id: 'neighborhood-comparison', label: 'Compare Neighborhoods' },
              { id: 'saved', label: '❤️ Saved Homes' },
            ].map(item => (
              <button key={item.id} onClick={() => { onNavigate(item.id); setIsMenuOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${currentPage === item.id ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}>
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-gray-100">
              <button onClick={() => { setShowAuthModal(true); setIsMenuOpen(false); }}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold text-sm">
                Sign In
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{authMode === 'login' ? 'Welcome back!' : 'Create account'}</h3>
                  <p className="text-blue-100 text-sm mt-1">{authMode === 'login' ? 'Sign in to your Hub account' : 'Join thousands of happy homeowners'}</p>
                </div>
                <button onClick={() => setShowAuthModal(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input type="text" placeholder="Jane Smith" className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50" />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="email" placeholder="jane@example.com" className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="password" placeholder="••••••••" className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50" />
                  </div>
                </div>
                <button type="submit" className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-200">
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-4">
                {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="text-blue-500 font-semibold hover:underline">
                  {authMode === 'login' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
