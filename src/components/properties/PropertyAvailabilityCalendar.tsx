'use client';

import { useState, useEffect } from 'react';
import { DateRange } from 'react-day-picker';
import { format, addMonths, startOfMonth, endOfMonth } from 'date-fns';
import { AvailabilityResponse } from '@/types/api';
import { getPropertyAvailability } from '@/actions/properties';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Info } from 'lucide-react';

interface PropertyAvailabilityCalendarProps {
  propertyId: number;
  selectedDates?: DateRange;
  onDatesChange: (dates: DateRange | undefined) => void;
}

export function PropertyAvailabilityCalendar({
  propertyId,
  selectedDates,
  onDatesChange,
}: PropertyAvailabilityCalendarProps) {
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth] = useState(new Date());

  // Fetch availability for current month
  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        setLoading(true);
        const startDate = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
        const endDate = format(endOfMonth(addMonths(currentMonth, 2)), 'yyyy-MM-dd');
        
        const data = await getPropertyAvailability(propertyId, startDate, endDate);
        setAvailability(data);
      } catch (err: unknown) {
        console.error('Failed to load availability:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [propertyId, currentMonth]);

  // Get disabled dates from availability
  const getDisabledDates = () => {
    if (!availability) return [];
    
    return availability.calendar
      .filter((day) => !day.available)
      .map((day) => new Date(day.date));
  };

  // Get price for a specific date (for future use)
  // const getPriceForDate = (date: Date): string | null => {
  //   if (!availability) return null;
  //   
  //   const dateStr = format(date, 'yyyy-MM-dd');
  //   const day = availability.calendar.find((d) => d.date === dateStr);
  //   
  //   return day ? day.price : null;
  // };

  // Custom day content showing price
  const modifiers = {
    booked: getDisabledDates(),
  };

  const modifiersStyles = {
    booked: {
      textDecoration: 'line-through',
      opacity: 0.5,
    },
  };

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="w-5 h-5" />
          Select Your Dates
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            <div className="w-full max-w-fit mx-auto">
              <Calendar
                mode="range"
                selected={selectedDates}
                onSelect={onDatesChange}
                numberOfMonths={2}
                disabled={[
                  { before: new Date() },
                  ...getDisabledDates(),
                ]}
                modifiers={modifiers}
                modifiersStyles={modifiersStyles}
                className="rounded-md border"
              />
            </div>

            {/* Legend - Horizontal Layout */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 md:gap-6">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 bg-blue-600 rounded" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 bg-gray-300 rounded opacity-50" />
                <span>Unavailable</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 bg-blue-100 border-2 border-blue-600 rounded" />
                <span>Selected</span>
              </div>
            </div>

            {/* Blocked Periods */}
            {availability && availability.blocked_periods.length > 0 && (
              <div className="mt-4 w-full self-start">
                <h4 className="font-semibold text-sm mb-2">Blocked Periods:</h4>
                <div className="space-y-1">
                  {availability.blocked_periods.map((period, index) => (
                    <div key={index} className="text-sm text-muted-foreground">
                      {format(new Date(period.check_in), 'MMM d')} -{' '}
                      {format(new Date(period.check_out), 'MMM d')}
                      <Badge variant="secondary" className="ml-2 text-xs">
                        {period.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

