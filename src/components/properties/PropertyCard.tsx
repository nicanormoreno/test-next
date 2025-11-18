import Image from 'next/image';
import Link from 'next/link';
import { Property } from '@/types/api';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { MapPin, Users, Bed, Bath, Star, Wifi, Car } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const primaryImage = property.primary_image?.image_url || '/placeholder-property.jpg';
  const price = property.pricing?.total_price 
    ? `$${property.pricing.total_price}` 
    : `$${property.base_price_per_night}`;

  // Get featured amenities with icons
  const getFeaturedAmenities = () => {
    const amenityIcons: Record<string, any> = {
      'WiFi': Wifi,
      'Parking': Car,
    };
    
    return property.amenities?.slice(0, 3).map(amenity => ({
      name: amenity,
      icon: amenityIcons[amenity]
    })) || [];
  };

  return (
    <Link href={`/properties/${property.id}`} className="group">
      <Card className="overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-300 h-full p-0">
        {/* Image Container */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
          <Image
            src={primaryImage}
            alt={property.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Property Type Badge */}
          <Badge className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-gray-900 border-0 shadow-lg font-medium">
            {property.property_type}
          </Badge>

          {/* Distance Badge */}
          {property.distance_km && (
            <Badge className="absolute top-3 right-3 bg-blue-600/95 backdrop-blur-sm text-white border-0 shadow-lg">
              {property.distance_km.toFixed(1)} km
            </Badge>
          )}

          {/* Featured Amenities (on hover) */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {getFeaturedAmenities().slice(0, 2).map((amenity, index) => (
              <div key={index} className="flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium">
                {amenity.icon && <amenity.icon className="w-3 h-3" />}
                <span>{amenity.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-3 pb-3 space-y-2">
          {/* Title and Location */}
          <div className="space-y-0.5">
            <h3 className="font-semibold text-base line-clamp-1 group-hover:text-blue-600 transition-colors">
              {property.name}
            </h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="line-clamp-1">{property.city}, {property.country}</span>
            </div>
          </div>

          {/* Property Stats */}
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1 text-gray-700">
              <Bed className="w-3.5 h-3.5 text-gray-500" />
              <span className="font-medium">{property.bedrooms}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-700">
              <Bath className="w-3.5 h-3.5 text-gray-500" />
              <span className="font-medium">{property.bathrooms}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-700">
              <Users className="w-3.5 h-3.5 text-gray-500" />
              <span className="font-medium">{property.max_guests}</span>
            </div>
          </div>

          {/* Amenities Tags */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {property.amenities.slice(0, 4).map((amenity) => (
                <Badge key={amenity} variant="outline" className="text-[10px] font-normal border-gray-300 text-gray-600 px-1.5 py-0">
                  {amenity}
                </Badge>
              ))}
              {property.amenities.length > 4 && (
                <Badge variant="outline" className="text-[10px] font-normal border-gray-300 text-gray-600 px-1.5 py-0 md:col-span-2">
                  +{property.amenities.length - 4} more
                </Badge>
              )}
            </div>
          )}

          {/* Divider */}
          <div className="border-t pt-2 mt-2">
            {/* Price */}
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xl font-bold text-gray-900">{price}</span>
                <span className="text-xs text-muted-foreground ml-1">{property.pricing ? 'total' : '/ night'}</span>
              </div>
              {property.pricing && (
                <div className="text-right">
                  <div className="text-[10px] text-muted-foreground">
                    {property.pricing.num_nights} nights
                  </div>
                  <div className="text-[10px] text-blue-600 font-medium">
                    ${property.pricing.average_per_night}/night
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

