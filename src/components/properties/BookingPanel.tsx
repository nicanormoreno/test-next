'use client';

import { useState } from 'react';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { Property, PriceCalculation } from '@/types/api';
import { createBooking } from '@/actions/bookings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  Calendar, 
  DollarSign,
  Check,
  AlertCircle 
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface BookingPanelProps {
  property: Property;
  selectedDates?: DateRange;
  onDatesChange: (dates: DateRange | undefined) => void;
  priceCalculation: PriceCalculation | null;
  calculatingPrice: boolean;
}

export function BookingPanel({
  property,
  selectedDates,
  onDatesChange,
  priceCalculation,
  calculatingPrice,
}: BookingPanelProps) {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDates?.from || !selectedDates?.to) {
      setBookingError('Please select check-in and check-out dates');
      return;
    }

    if (!guestName || !guestEmail) {
      setBookingError('Please provide guest name and email');
      return;
    }

    try {
      setIsBooking(true);
      setBookingError(null);

      await createBooking({
        property_id: property.id,
        check_in: format(selectedDates.from, 'yyyy-MM-dd'),
        check_out: format(selectedDates.to, 'yyyy-MM-dd'),
        guest_name: guestName,
        guest_email: guestEmail,
      });

      setShowSuccessDialog(true);
      
      // Reset form
      setGuestName('');
      setGuestEmail('');
      onDatesChange(undefined);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create booking';
      setBookingError(errorMessage);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <>
      <Card className="sticky top-4">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Book This Property</span>
            <Badge variant="secondary" className="text-lg">
              ${property.base_price_per_night}/night
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleBooking} className="space-y-4">
            {/* Dates Summary */}
            {selectedDates?.from && selectedDates?.to ? (
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 text-sm mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="font-semibold">Selected Dates</span>
                </div>
                <div className="text-sm">
                  <div>Check-in: {format(selectedDates.from, 'MMM dd, yyyy')}</div>
                  <div>Check-out: {format(selectedDates.to, 'MMM dd, yyyy')}</div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 rounded-lg text-center text-sm text-muted-foreground">
                Select dates to see pricing
              </div>
            )}

            {/* Price Breakdown */}
            {priceCalculation && (
              <div className="space-y-3">
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>${priceCalculation.base_price_per_night} × {priceCalculation.num_nights} nights</span>
                    <span>${priceCalculation.total_price}</span>
                  </div>
                  
                  {/* Show daily breakdown if prices vary */}
                  {priceCalculation.daily_prices.some(
                    (day) => day.multiplier !== '1.0'
                  ) && (
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="font-semibold">Daily breakdown:</div>
                      {priceCalculation.daily_prices.map((day) => (
                        <div key={day.date} className="flex justify-between">
                          <span>
                            {format(new Date(day.date), 'MMM dd')}
                            {day.multiplier !== '1.0' && (
                              <Badge variant="secondary" className="ml-1 text-xs">
                                {day.multiplier}x
                              </Badge>
                            )}
                          </span>
                          <span>${day.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="flex items-center gap-1">
                    {calculatingPrice ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <DollarSign className="w-5 h-5" />
                    )}
                    {priceCalculation.total_price}
                  </span>
                </div>

                <div className="text-xs text-muted-foreground text-center">
                  Average ${priceCalculation.average_per_night} per night
                </div>
              </div>
            )}

            {/* Guest Information */}
            {selectedDates?.from && selectedDates?.to && (
              <>
                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="guest-name">Full Name *</Label>
                    <Input
                      id="guest-name"
                      placeholder="John Doe"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guest-email">Email Address *</Label>
                    <Input
                      id="guest-email"
                      type="email"
                      placeholder="john@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Error Message */}
            {bookingError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-sm text-red-800">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            {/* Book Button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={
                !selectedDates?.from || 
                !selectedDates?.to || 
                isBooking || 
                calculatingPrice ||
                !priceCalculation
              }
            >
              {isBooking ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Booking...
                </>
              ) : (
                'Reserve Now'
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              You won&apos;t be charged yet
            </p>
          </form>
        </CardContent>
      </Card>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="bg-white z-[9999]">
          <DialogHeader>
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-4">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <DialogTitle className="text-center">Booking Confirmed!</DialogTitle>
            <DialogDescription className="text-center">
              Your reservation for {property.name} has been successfully created.
              A confirmation email has been sent to {guestEmail}.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setShowSuccessDialog(false)} className="w-full">
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

