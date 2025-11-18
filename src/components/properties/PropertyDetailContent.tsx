'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { DateRange } from 'react-day-picker';
import { PropertyDetail, PriceCalculation } from '@/types/api';
import { getPropertyById, calculatePrice } from '@/actions/properties';
import { PropertyAvailabilityCalendar } from '@/components/properties/PropertyAvailabilityCalendar';
import { BookingPanel } from '@/components/properties/BookingPanel';
import { PropertyMapContainer } from '@/components/properties/PropertyMapContainer';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  MapPin, 
  Users, 
  Bed, 
  Bath, 
  Loader2,
  AlertCircle,
  Check
} from 'lucide-react';
import { format } from 'date-fns';

interface PropertyDetailContentProps {
  propertyId: number;
}

export function PropertyDetailContent({ propertyId }: PropertyDetailContentProps) {
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDates, setSelectedDates] = useState<DateRange | undefined>();
  const [priceCalculation, setPriceCalculation] = useState<PriceCalculation | null>(null);
  const [calculatingPrice, setCalculatingPrice] = useState(false);

  // Fetch property details
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const data = await getPropertyById(propertyId);
        setProperty(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load property');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  // Calculate price when dates are selected
  useEffect(() => {
    if (selectedDates?.from && selectedDates?.to) {
      const calculatePriceAsync = async () => {
        try {
          setCalculatingPrice(true);
          const result = await calculatePrice(
            propertyId,
            format(selectedDates.from!, 'yyyy-MM-dd'),
            format(selectedDates.to!, 'yyyy-MM-dd')
          );
          setPriceCalculation(result);
        } catch (err: any) {
          console.error('Failed to calculate price:', err);
          setPriceCalculation(null);
        } finally {
          setCalculatingPrice(false);
        }
      };

      calculatePriceAsync();
    } else {
      setPriceCalculation(null);
    }
  }, [selectedDates, propertyId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="p-6 border-red-200 bg-red-50">
          <div className="flex items-center gap-3 text-red-800">
            <AlertCircle className="w-5 h-5" />
            <div>
              <h3 className="font-semibold">Error loading property</h3>
              <p className="text-sm">{error || 'Property not found'}</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Image Gallery */}
      <div className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 rounded-xl overflow-hidden">
          {property.primary_image && (
            <div className="relative aspect-[4/3] md:col-span-2 md:row-span-2">
              <Image
                src={property.primary_image.image_url}
                alt={property.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          )}
          {property.images.slice(0, 4).map((image, index) => (
            !image.is_primary && (
              <div key={image.id} className="relative aspect-[4/3]">
                <Image
                  src={image.image_url}
                  alt={`${property.name} - ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
            )
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Property Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title and Basic Info */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge>{property.property_type}</Badge>
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <MapPin className="w-4 h-4" />
                <span>{property.city}, {property.country}</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-2">{property.name}</h1>
            <p className="text-muted-foreground">{property.address}</p>
          </div>

          <Separator />

          {/* Property Stats */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Bed className="w-5 h-5 text-muted-foreground" />
              <span><strong>{property.bedrooms}</strong> Bedrooms</span>
            </div>
            <div className="flex items-center gap-2">
              <Bath className="w-5 h-5 text-muted-foreground" />
              <span><strong>{property.bathrooms}</strong> Bathrooms</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-muted-foreground" />
              <span><strong>{property.max_guests}</strong> Guests</span>
            </div>
          </div>

          <Separator />

          {/* Description */}
          {property.description && (
            <>
              <div>
                <h2 className="text-2xl font-semibold mb-3">About this place</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {property.description}
                </p>
              </div>
              <Separator />
            </>
          )}

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <>
              <div>
                <h2 className="text-2xl font-semibold mb-4">Amenities</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {property.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-600" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Location Map */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Location</h2>
            <PropertyMapContainer
              properties={[property]}
              center={[property.latitude, property.longitude]}
              zoom={14}
              className="h-[400px] rounded-lg"
            />
          </div>

          {/* Availability Calendar */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Availability</h2>
            <PropertyAvailabilityCalendar
              propertyId={property.id}
              selectedDates={selectedDates}
              onDatesChange={setSelectedDates}
            />
          </div>
        </div>

        {/* Right Column - Booking Panel */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-4">
            <BookingPanel
              property={property}
              selectedDates={selectedDates}
              onDatesChange={setSelectedDates}
              priceCalculation={priceCalculation}
              calculatingPrice={calculatingPrice}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

