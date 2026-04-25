import React, { useState } from 'react';
import { Search, MapPin, Filter, TrendingUp, Heart, Star, ArrowRight, Home, Building2, Trees, CheckCircle, ChevronRight, Zap, Shield, Clock } from 'lucide-react';
import { mockProperties } from '../data/mockData';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'buy' | 'rent' | 'sell'>('buy');

  const stats = [
    { value: '2,400+', label: 'Homes Sold', icon: '🏠' },
    { value: '1,800+', label: 'Happy Families', icon: '❤️' },
    { value: '15+', label: 'Years Experience', icon: '⭐' },
    { value: '50+', label: 'Cities Covered', icon: '📍' },
  ];

  const features = [
    { icon: <Zap className="h-6 w-6" />, title: 'AI-Powered Search', desc: 'Find your perfect home faster with smart recommendations tailored to you.', color: 'bg-amber-100 text-amber-600' },
    { icon: <TrendingUp className="h-6 w-6" />, title: 'Real-Time Market Data', desc: 'Live pricing trends, neighborhood insights, and market analytics.', color: 'bg-blue-100 text-blue-600' },
    { icon: <Shield className="h-6 w-6" />, title: 'Trusted & Transparent', desc: 'No hidden fees, no surprises. We guide you every step of the way.', color: 'bg-green-100 text-green-600' },
    { icon: <Clock className="h-6 w-6" />, title: 'Close in 30 Days', desc: 'Streamlined transactions with dedicated coordinators from offer to keys.', color: 'bg-purple-100 text-purple-600' },
  ];

  const testimonials = [
    { name: 'Sarah M.', location: 'San Francisco, CA', text: 'The Hub made buying our first home so easy. Our coordinator was amazing!', rating: 5, avatar: '👩' },
    { name: 'James & Lisa K.', location: 'Austin, TX', text: 'Sold our home in 8 days above asking price. Incredible experience!', rating: 5, avatar: '👫' },
    { name: 'Marcus T.', location: 'Miami, FL', text: 'The AI search found our dream home in a neighborhood we never considered.', rating: 5, avatar: '👨' },
  ];

  const propertyTypes = [
    { icon: <Home className="h-7 w-7" />, label: 'Houses', count: '1,240+', color: 'bg-blue-50 border-blue-200 text-blue-600' },
    { icon: <Building2 className="h-7 w-7" />, label: 'Condos', count: '580+', color: 'bg-purple-50 border-purple-200 text-purple-600' },
    { icon: <Trees className="h-7 w-7" />, label: 'Townhomes', count: '320+', color: 'bg-green-50 border-green-200 text-green-600' },
  ];

  const featuredProperties = mockProperties.slice(0, 3);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price);

  return (
    <div className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50 pt-16 pb-24 overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full opacity-40 blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-100 rounded-full opacity-40 blur-3xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-semibold px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              🏡 1,800+ families found their home this year
            </div>

            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
              Find Your Perfect{' '}
              <span className="relative">
                <span className="text-blue-500">Home</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" fill="none">
                  <path d="M0 6 Q50 0 100 4 Q150 8 200 2" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.5"/>
                </svg>
              </span>
              {' '}with The Hub
            </h1>
            <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              AI-powered search, live market data, and dedicated coordinators to make buying or selling your home simple, fast, and stress-free.
            </p>

            {/* Search Card */}
            <div className="bg-white rounded-3xl shadow-2xl shadow-blue-100 border border-gray-100 p-3 max-w-3xl mx-auto">
              {/* Tabs */}
              <div className="flex gap-1 mb-3 bg-gray-100 rounded-2xl p-1">
                {(['buy', 'rent', 'sell'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                    {tab === 'buy' ? '🔍 Buy' : tab === 'rent' ? '🏢 Rent' : '💰 Sell'}
                  </button>
                ))}
              </div>

              {/* Search Row */}
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="City, neighborhood, or ZIP code..."
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all text-gray-800 placeholder-gray-400"
                  />
                </div>
                <button
                  onClick={() => onNavigate('listings')}
                  className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-bold transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300 hover:scale-105 flex items-center gap-2"
                >
                  <Search className="h-5 w-5" /> Search
                </button>
              </div>

              {/* Popular searches */}
              <div className="flex items-center gap-2 mt-3 px-1 flex-wrap">
                <span className="text-xs text-gray-400 font-medium">Popular:</span>
                {['San Francisco', 'Austin TX', 'Miami FL', 'New York'].map(city => (
                  <button key={city} onClick={() => { setSearchQuery(city); onNavigate('listings'); }}
                    className="text-xs text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-full transition-colors font-medium">
                    {city}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-extrabold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Property Types */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Browse by Type</h2>
              <p className="text-gray-500 mt-1">Find exactly what you're looking for</p>
            </div>
            <button onClick={() => onNavigate('listings')} className="flex items-center gap-1 text-blue-500 font-semibold hover:text-blue-700 transition-colors text-sm">
              View all <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {propertyTypes.map((type, i) => (
              <button key={i} onClick={() => onNavigate('listings')}
                className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 ${type.color} hover:scale-105 transition-all duration-200 hover:shadow-lg`}>
                <div className="mb-3">{type.icon}</div>
                <div className="font-bold text-lg">{type.label}</div>
                <div className="text-sm opacity-70 font-medium mt-1">{type.count} listings</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Homes</h2>
              <p className="text-gray-500 mt-1">Handpicked properties just for you</p>
            </div>
            <button onClick={() => onNavigate('listings')}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white rounded-xl font-semibold text-sm hover:bg-blue-600 transition-colors shadow-md shadow-blue-200">
              See all homes <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProperties.map((property, i) => (
              <div key={property.id}
                onClick={() => onNavigate('listings')}
                className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100 hover:-translate-y-1">
                {/* Image */}
                <div className="relative overflow-hidden h-52">
                  <img src={property.images[0]} alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {/* Overlay badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-white text-green-600 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">Active</span>
                    {i === 0 && <span className="bg-blue-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">Featured</span>}
                  </div>
                  <button
                    onClick={e => e.stopPropagation()}
                    className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-colors group/heart">
                    <Heart className="h-4 w-4 text-gray-400 group-hover/heart:text-red-500 transition-colors" />
                  </button>
                  {/* Price overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                    <div className="text-white font-extrabold text-xl">{formatPrice(property.price)}</div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{property.title}</h3>
                  <div className="flex items-center text-gray-500 text-sm mb-4">
                    <MapPin className="h-3.5 w-3.5 mr-1 text-blue-400" />
                    {property.address}, {property.city}, {property.state}
                  </div>
                  {/* Stats row */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex gap-4 text-gray-600">
                      <span className="flex items-center gap-1 font-medium"><span className="text-blue-500">🛏</span> {property.bedrooms} bd</span>
                      <span className="flex items-center gap-1 font-medium"><span className="text-blue-500">🚿</span> {property.bathrooms} ba</span>
                      <span className="flex items-center gap-1 font-medium"><span className="text-blue-500">📐</span> {property.squareFeet.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why The Hub */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-3">Why Choose The Hub?</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">We're changing the way people buy and sell real estate — making it faster, smarter, and friendlier.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-3xl bg-gray-50 hover:bg-white hover:shadow-lg border border-transparent hover:border-gray-100 transition-all duration-300 group">
                <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-3">Loved by Homeowners</h2>
            <p className="text-gray-500 text-lg">Don't just take our word for it</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-3xl p-7 shadow-sm hover:shadow-lg transition-all border border-gray-100">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} className="h-4 w-4 text-amber-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">{t.avatar}</div>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">{t.name}</div>
                    <div className="text-gray-400 text-xs">{t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-12 text-center text-white shadow-2xl shadow-blue-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/3 -translate-x-1/4" />
            <div className="relative">
              <div className="text-5xl mb-4">🏡</div>
              <h2 className="text-4xl font-extrabold mb-3">Ready to Find Your Home?</h2>
              <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">Join over 1,800 families who found their perfect home with The Hub this year.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button onClick={() => onNavigate('listings')}
                  className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-bold hover:bg-blue-50 transition-all shadow-lg hover:scale-105">
                  Browse Homes
                </button>
                <button onClick={() => onNavigate('sell')}
                  className="px-8 py-4 bg-blue-400 text-white rounded-2xl font-bold hover:bg-blue-300 transition-all border-2 border-white/30 hover:scale-105">
                  Sell My Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-xl flex items-center justify-center">
                <Home className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-bold">The <span className="text-blue-400">Hub</span></span>
            </div>
            <p className="text-gray-400 text-sm">© 2025 The Hub. Making real estate simple, transparent, and friendly.</p>
            <div className="flex gap-4 text-gray-400 text-sm">
              <button className="hover:text-white transition-colors">Privacy</button>
              <button className="hover:text-white transition-colors">Terms</button>
              <button className="hover:text-white transition-colors">Contact</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
