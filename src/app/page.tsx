import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Calendar, DollarSign } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
        <div className="container relative mx-auto px-4 py-24 md:py-32 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white animate-fade-in">
              Find Your Dream Property
            </h1>
            <p className="text-lg md:text-xl text-blue-50 mb-8 max-w-2xl mx-auto">
              Discover thousands of verified properties worldwide with advanced search, real-time availability, and dynamic pricing
            </p>
            <Link href="/search">
              <Button 
                size="lg" 
                className="text-lg px-8 py-6 bg-white text-blue-600 hover:bg-gray-100 shadow-2xl font-semibold"
              >
                <Search className="w-5 h-5 mr-2" />
                Start Your Search
              </Button>
            </Link>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-300/20 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 bg-white">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything You Need to Find the Perfect Stay
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Powerful tools and features designed to make your property search effortless
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
            <CardContent className="pt-6">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <Search className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-blue-600 transition-colors">Advanced Filters</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Refine your search by type, price, bedrooms, bathrooms, amenities, and more
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
            <CardContent className="pt-6">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <MapPin className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-green-600 transition-colors">Smart Geolocation</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Interactive maps with location-based search and precise distance filtering
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
            <CardContent className="pt-6">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-purple-600 transition-colors">Live Availability</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Real-time availability calendar with visual blocked dates and instant booking
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
            <CardContent className="pt-6">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-orange-600 transition-colors">Dynamic Pricing</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Smart pricing with seasonal variations and transparent cost breakdowns
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white border-0 shadow-2xl">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
          <CardContent className="relative py-16 px-6">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Find Your Perfect Place?
              </h2>
              <p className="text-lg md:text-xl mb-8 text-blue-50">
                Join thousands of satisfied users and discover your ideal property today
              </p>
              <Link href="/search">
                <Button 
                  size="lg" 
                  variant="secondary" 
                  className="text-lg px-10 py-6 bg-white text-blue-600 hover:bg-gray-100 shadow-xl font-semibold"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Explore Properties
                </Button>
              </Link>
            </div>
            
            {/* Decorative circles */}
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-300/20 rounded-full blur-3xl"></div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
