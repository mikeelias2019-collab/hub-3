import React, { useState } from 'react';
import { Property } from '../types';
import { Bed, Bath, Square, MapPin, Heart, Eye, Star, TrendingDown, Camera } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
  onClick: () => void;
  onSave?: (propertyId: string) => void;
  isSaved?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick, onSave, isSaved = false }) => {
  const [imgIndex, setImgIndex] = useState(0);
  const [imgHovered, setImgHovered] = useState(false);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price);

  const priceReduced = property.priceHistory && property.priceHistory.length > 1;
  const avgSchoolRating = property.schoolRatings?.length
    ? Math.round(property.schoolRatings.reduce((a, s) => a + s.rating, 0) / property.schoolRatings.length)
    : null;

  const images = property.images || [];

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:-translate-y-1 group cursor-pointer">

      {/* Image Gallery */}
      <div
        className="relative overflow-hidden h-56"
        onMouseEnter={() => setImgHovered(true)}
        onMouseLeave={() => { setImgHovered(false); setImgIndex(0); }}
        onClick={onClick}
      >
        <img
          src={images[imgIndex] || images[0]}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${
            property.status === 'active' ? 'bg-green-500 text-white' :
            property.status === 'pending' ? 'bg-amber-500 text-white' : 'bg-gray-500 text-white'
          }`}>
            {property.status === 'active' ? 'Active' : property.status === 'pending' ? 'Pending' : 'Sold'}
          </span>
          {priceReduced && (
            <span className="bg-red-500 text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
              <TrendingDown className="h-3 w-3" /> Price Drop
            </span>
          )}
          {property.virtualTour && (
            <span className="bg-blue-500 text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">3D Tour</span>
          )}
        </div>

        {/* Save button */}
        <button
          onClick={e => { e.stopPropagation(); onSave?.(property.id); }}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-md hover:scale-110 ${
            isSaved ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-500 hover:bg-red-50 hover:text-red-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Image thumbnails on hover */}
        {imgHovered && images.length > 1 && (
          <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-1.5 px-4">
            {images.slice(0, 4).map((img, i) => (
              <button
                key={i}
                onMouseEnter={() => setImgIndex(i)}
                className={`w-12 h-8 rounded-lg overflow-hidden border-2 transition-all ${imgIndex === i ? 'border-white scale-110' : 'border-white/50'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between">
          <div className="text-white font-extrabold text-xl drop-shadow-lg">{formatPrice(property.price)}</div>
          {images.length > 1 && (
            <div className="flex items-center gap-1 text-white/80 text-xs bg-black/30 px-2 py-1 rounded-full">
              <Camera className="h-3 w-3" /> {images.length} photos
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5" onClick={onClick}>
        {/* Title & Address */}
        <h3 className="font-bold text-gray-900 text-base mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">{property.title}</h3>
        <div className="flex items-center text-gray-400 text-sm mb-4">
          <MapPin className="h-3.5 w-3.5 mr-1 text-blue-400 flex-shrink-0" />
          <span className="line-clamp-1">{property.address}, {property.city}, {property.state}</span>
        </div>

        {/* Key stats pills */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-700">
            <Bed className="h-4 w-4 text-blue-400" /> {property.bedrooms} bd
          </span>
          <span className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-700">
            <Bath className="h-4 w-4 text-blue-400" /> {property.bathrooms} ba
          </span>
          <span className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-700">
            <Square className="h-4 w-4 text-blue-400" /> {property.squareFeet.toLocaleString()} sqft
          </span>
        </div>

        {/* Scores row */}
        <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
          {property.walkScore && (
            <div className="flex items-center gap-1">
              <span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-xs">W</span>
              <span className="font-medium text-gray-600">Walk {property.walkScore}</span>
            </div>
          )}
          {avgSchoolRating && (
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-400 fill-current" />
              <span className="font-medium text-gray-600">Schools {avgSchoolRating}/10</span>
            </div>
          )}
          <div className="flex items-center gap-1 ml-auto">
            <Eye className="h-3.5 w-3.5 text-gray-300" />
            <span>{property.viewCount || 0} views</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="bg-blue-50 text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full capitalize">{property.propertyType}</span>
          {property.features?.slice(0, 2).map((f, i) => (
            <span key={i} className="bg-gray-50 text-gray-500 text-xs px-2.5 py-1 rounded-full">{f}</span>
          ))}
        </div>

        {/* Agent footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <div className="flex items-center gap-2">
            {property.agent?.photo ? (
              <img src={property.agent.photo} alt={property.agent.name} className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm" />
            ) : (
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                {property.agent?.name?.[0]}
              </div>
            )}
            <div>
              <div className="text-xs font-semibold text-gray-800">{property.agent?.name}</div>
              <div className="text-xs text-gray-400">{property.daysOnMarket} days listed</div>
            </div>
          </div>
          {property.agent?.rating && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Star className="h-3 w-3 text-amber-400 fill-current" />
              <span className="font-semibold">{property.agent.rating}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
