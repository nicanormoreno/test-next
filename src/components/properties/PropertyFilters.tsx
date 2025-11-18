'use client';

import { useState } from 'react';
import { DateRange } from 'react-day-picker';
import { PropertyFilters as PropertyFiltersType, PropertyType } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRangePicker } from '@/components/properties/DateRangePicker';
import { Filter, X } from 'lucide-react';

interface PropertyFiltersProps {
  filters: PropertyFiltersType;
  onFiltersChange: (filters: PropertyFiltersType) => void;
  onApply: () => void;
  dateRange?: DateRange;
  onDateRangeChange?: (range: DateRange | undefined) => void;
  isMobileFullscreen?: boolean;
  onClose?: () => void;
}

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' },
  { value: 'condo', label: 'Condo' },
  { value: 'studio', label: 'Studio' },
  { value: 'other', label: 'Other' },
];

const COMMON_AMENITIES = [
  'WiFi',
  'Pool',
  'Parking',
  'Air Conditioning',
  'Kitchen',
  'Washer',
  'Gym',
  'Pet Friendly',
];

export function PropertyFilters({
  filters,
  onFiltersChange,
  onApply,
  dateRange,
  onDateRangeChange,
  isMobileFullscreen = false,
  onClose,
}: PropertyFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(isMobileFullscreen);

  const updateFilter = (key: keyof PropertyFiltersType, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleAmenity = (amenity: string) => {
    const currentAmenities = filters.amenities || [];
    const newAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter((a) => a !== amenity)
      : [...currentAmenities, amenity];
    updateFilter('amenities', newAmenities);
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const activeFiltersCount = Object.keys(filters).filter(
    (key) => filters[key as keyof PropertyFiltersType] !== undefined
  ).length;

  return (
    <Card className="border-0 shadow-md bg-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
              <Filter className="w-4 h-4 text-white" />
            </div>
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </CardTitle>
          <div className="flex gap-1">
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <X className="w-4 h-4" />
                Clear
              </Button>
            )}
            {isMobileFullscreen && onClose && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Location */}
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            placeholder="e.g., Miami"
            value={filters.city || ''}
            onChange={(e) => updateFilter('city', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input
            id="country"
            placeholder="e.g., USA"
            value={filters.country || ''}
            onChange={(e) => updateFilter('country', e.target.value)}
          />
        </div>

        {/* Date Range Picker */}
        {onDateRangeChange && (
          <div className="space-y-2">
            <Label>Check-in & Check-out</Label>
            <DateRangePicker
              dateRange={dateRange}
              onDateRangeChange={onDateRangeChange}
            />
          </div>
        )}

        {/* Property Type */}
        <div className="space-y-2">
          <Label htmlFor="property-type">Property Type</Label>
          <Select
            value={filters.property_type || undefined}
            onValueChange={(value) =>
              updateFilter('property_type', value === 'all' ? undefined : (value as PropertyType))
            }
          >
            <SelectTrigger id="property-type" className="bg-white">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              {PROPERTY_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Price Range */}
        <div className="space-y-2">
          <Label>Price per Night</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Min"
              value={filters.min_price || ''}
              onChange={(e) =>
                updateFilter('min_price', e.target.value ? Number(e.target.value) : undefined)
              }
            />
            <Input
              type="number"
              placeholder="Max"
              value={filters.max_price || ''}
              onChange={(e) =>
                updateFilter('max_price', e.target.value ? Number(e.target.value) : undefined)
              }
            />
          </div>
        </div>

        {isExpanded && (
          <>
            {/* Bedrooms */}
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Minimum Bedrooms</Label>
              <Select
                value={filters.min_bedrooms?.toString() || undefined}
                onValueChange={(value) =>
                  updateFilter('min_bedrooms', value === 'any' ? undefined : Number(value))
                }
              >
                <SelectTrigger id="bedrooms" className="bg-white">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}+
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Bathrooms */}
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Minimum Bathrooms</Label>
              <Select
                value={filters.min_bathrooms?.toString() || undefined}
                onValueChange={(value) =>
                  updateFilter('min_bathrooms', value === 'any' ? undefined : Number(value))
                }
              >
                <SelectTrigger id="bathrooms" className="bg-white">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {[1, 1.5, 2, 2.5, 3].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}+
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Max Guests */}
            <div className="space-y-2">
              <Label htmlFor="guests">Minimum Guests</Label>
              <Select
                value={filters.max_guests?.toString() || undefined}
                onValueChange={(value) =>
                  updateFilter('max_guests', value === 'any' ? undefined : Number(value))
                }
              >
                <SelectTrigger id="guests" className="bg-white">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {[1, 2, 4, 6, 8, 10].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}+
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Amenities */}
            <div className="space-y-2">
              <Label>Amenities</Label>
              <div className="space-y-2">
                {COMMON_AMENITIES.map((amenity) => (
                  <div key={amenity} className="flex items-center space-x-2">
                    <Checkbox
                      id={`amenity-${amenity}`}
                      checked={filters.amenities?.includes(amenity)}
                      onCheckedChange={() => toggleAmenity(amenity)}
                    />
                    <Label
                      htmlFor={`amenity-${amenity}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {amenity}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* More/Less Button - Hidden in mobile fullscreen */}
        {!isMobileFullscreen && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline font-medium"
            >
              {isExpanded ? 'Show Less' : 'Show More'}
            </button>
          </div>
        )}

        <Button 
          onClick={onApply} 
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-md"
          size="lg"
        >
          Apply Filters
        </Button>
      </CardContent>
    </Card>
  );
}

