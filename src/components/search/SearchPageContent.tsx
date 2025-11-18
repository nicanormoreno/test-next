'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { DateRange } from 'react-day-picker';
import { Property, PropertyFilters, MapCluster, MapMarker, MapViewFilters } from '@/types/api';
import { getProperties, searchPropertiesByLocation, getMapView } from '@/actions/properties';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { PropertyFilters as PropertyFiltersComponent } from '@/components/properties/PropertyFilters';
import { PropertyMapClusteredContainer } from '@/components/properties/PropertyMapClusteredContainer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, Map, Grid3x3, AlertCircle, SlidersHorizontal, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { format } from 'date-fns';

type ViewMode = 'grid' | 'map';

export function SearchPageContent() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 20,
    total_pages: 1,
    total_items: 0,
    has_next: false,
    has_previous: false,
  });
  
  // Map view state
  const [mapClusters, setMapClusters] = useState<MapCluster[]>([]);
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
  const [mapZoom, setMapZoom] = useState(12);
  const [mapBounds, setMapBounds] = useState<{
    north: number;
    south: number;
    east: number;
    west: number;
  } | null>(null);
  
  // Debounce timer for map moves
  const mapMoveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastMapRequestRef = useRef<string>('');
  const isInitialMapLoadRef = useRef(true);
  const [isMapDebouncing, setIsMapDebouncing] = useState(false);
  const [hoveredMarker, setHoveredMarker] = useState<MapMarker | null>(null);

  // Fetch properties
  const fetchProperties = useCallback(async (currentFilters: PropertyFilters) => {
    setLoading(true);
    setError(null);

    try {
      // Add date filters if dates are selected
      const filtersWithDates = { ...currentFilters };
      if (dateRange?.from) {
        filtersWithDates.check_in = format(dateRange.from, 'yyyy-MM-dd');
      }
      if (dateRange?.to) {
        filtersWithDates.check_out = format(dateRange.to, 'yyyy-MM-dd');
      }

      // Check if we're doing a location search
      if (filtersWithDates.latitude && filtersWithDates.longitude) {
        const { latitude, longitude, radius_km, ...otherFilters } = filtersWithDates;
        const response = await searchPropertiesByLocation(
          latitude,
          longitude,
          radius_km || 10,
          otherFilters
        );
        setProperties(response.properties);
        setPagination(response.pagination);
      } else {
        const response = await getProperties(filtersWithDates);
        setProperties(response.properties);
        setPagination(response.pagination);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load properties');
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  // Initial load
  useEffect(() => {
    if (viewMode === 'grid') {
      fetchProperties(filters);
    }
    // Map data will be loaded when map triggers moveend event
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (mapMoveTimeoutRef.current) {
        clearTimeout(mapMoveTimeoutRef.current);
      }
    };
  }, []);

  // Handle filter application
  const handleApplyFilters = () => {
    const updatedFilters = { ...filters, page: 1 };
    setFilters(updatedFilters);
    
    // Reset last request key when filters change
    lastMapRequestRef.current = '';
    setIsMapDebouncing(false);
    
    if (viewMode === 'grid') {
      fetchProperties(updatedFilters);
    } else {
      // For map mode, fetch immediately with current bounds/zoom
      if (mapMoveTimeoutRef.current) {
        clearTimeout(mapMoveTimeoutRef.current);
      }
      fetchMapData(updatedFilters, mapZoom, mapBounds || undefined);
    }
  };

  // Handle date range change
  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
    // Auto-apply when dates are selected
    if (range?.from && range?.to) {
      const updatedFilters = { ...filters, page: 1 };
      setFilters(updatedFilters);
      
      // Reset last request key when filters change
      lastMapRequestRef.current = '';
      setIsMapDebouncing(false);
      
      if (viewMode === 'grid') {
        fetchProperties(updatedFilters);
      } else {
        // For map mode, fetch immediately with current bounds/zoom
        if (mapMoveTimeoutRef.current) {
          clearTimeout(mapMoveTimeoutRef.current);
        }
        fetchMapData(updatedFilters, mapZoom, mapBounds || undefined);
      }
    }
  };


  // Fetch map data for map view
  const fetchMapData = useCallback(async (currentFilters: PropertyFilters, zoom: number, bounds?: { north: number; south: number; east: number; west: number }) => {
    setLoading(true);
    setError(null);

    try {
      // Build map filters
      const mapFilters: MapViewFilters = {
        zoom,
        ...currentFilters,
      };

      // Add date filters if dates are selected
      if (dateRange?.from) {
        mapFilters.check_in = format(dateRange.from, 'yyyy-MM-dd');
      }
      if (dateRange?.to) {
        mapFilters.check_out = format(dateRange.to, 'yyyy-MM-dd');
      }

      // Add bounds if available
      if (bounds) {
        mapFilters.north = bounds.north;
        mapFilters.south = bounds.south;
        mapFilters.east = bounds.east;
        mapFilters.west = bounds.west;
      }

      // Remove page and page_size from map filters (destructure to exclude them)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { page: _, page_size: __, ...cleanMapFilters } = mapFilters as PropertyFilters & MapViewFilters;

      const response = await getMapView(cleanMapFilters as MapViewFilters);
      setMapClusters(response.clusters);
      setMapMarkers(response.markers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load map data');
      setMapClusters([]);
      setMapMarkers([]);
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  // Handle map move (for updating clusters) - with debounce
  const handleMapMove = useCallback((bounds: { north: number; south: number; east: number; west: number }, zoom: number) => {
    // Update state
    setMapZoom(zoom);
    setMapBounds(bounds);
    
    // Create a unique key for this request based on zoom and bounds
    const requestKey = `${zoom}-${bounds.north.toFixed(4)}-${bounds.south.toFixed(4)}-${bounds.east.toFixed(4)}-${bounds.west.toFixed(4)}`;
    
    // If this is the same request as last time, skip it
    if (requestKey === lastMapRequestRef.current) {
      return;
    }
    
    // Clear any existing timeout
    if (mapMoveTimeoutRef.current) {
      clearTimeout(mapMoveTimeoutRef.current);
    }
    
    // For initial load, fetch immediately
    if (isInitialMapLoadRef.current) {
      isInitialMapLoadRef.current = false;
      lastMapRequestRef.current = requestKey;
      setIsMapDebouncing(false);
      fetchMapData(filters, zoom, bounds);
      return;
    }
    
    // Set debouncing indicator
    setIsMapDebouncing(true);
    
    // Set a new timeout - debounce for 5 seconds to avoid rate limiting
    mapMoveTimeoutRef.current = setTimeout(() => {
      lastMapRequestRef.current = requestKey;
      setIsMapDebouncing(false);
      fetchMapData(filters, zoom, bounds);
    }, 5000);
  }, [filters, fetchMapData]);

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    const updatedFilters = { ...filters, page: newPage };
    setFilters(updatedFilters);
    fetchProperties(updatedFilters);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle view mode change
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    if (mode === 'map') {
      // Reset initial load flag and last request
      isInitialMapLoadRef.current = true;
      lastMapRequestRef.current = '';
      setIsMapDebouncing(false);
      
      // Switch to map view - load map data
      fetchMapData(filters, mapZoom, mapBounds || undefined);
    } else {
      // Switching to grid mode - clear any pending map requests
      if (mapMoveTimeoutRef.current) {
        clearTimeout(mapMoveTimeoutRef.current);
      }
      setIsMapDebouncing(false);
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 bg-gray-50 z-20 border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="mb-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Discover Properties
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Find your perfect stay from thousands of verified properties worldwide
            </p>
          </div>
          
          {/* Results Header - Fixed */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              {loading ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Searching properties...</span>
                </div>
              ) : (
                <div>
                  <h4 className="text-sm">
                    {pagination.total_items} Properties
                  </h4>
                  {dateRange?.from && dateRange?.to && (
                    <p className="text-sm text-muted-foreground">
                      {format(dateRange.from, 'MMM d')} - {format(dateRange.to, 'MMM d, yyyy')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* View Mode Buttons - Hidden on mobile, shown in content area */}
              <div className="hidden md:flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleViewModeChange('grid')}
                className="flex items-center gap-2"
              >
                <Grid3x3 className="w-4 h-4" />
                <span className="hidden sm:inline">Grid</span>
              </Button>
              <Button
                variant={viewMode === 'map' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleViewModeChange('map')}
                className="flex items-center gap-2"
              >
                <Map className="w-4 h-4" />
                <span className="hidden sm:inline">Map</span>
              </Button>
            </div>
          </div>
          </div>
        </div>


      {/* Scrollable Content Container */}
      <div className="flex-1 overflow-y-auto pt-[180px]">
        <div className="container mx-auto px-4 pb-8">
          <div className="relative lg:flex lg:gap-6">
            {/* Filters Sidebar */}
            <div className={`hidden lg:block lg:flex-shrink-0 lg:w-[300px] ${viewMode === 'map' ? 'lg:max-h-[calc(100vh-200px)] lg:overflow-y-auto' : ''}`}>
              <PropertyFiltersComponent
                filters={filters}
                onFiltersChange={setFilters}
                onApply={handleApplyFilters}
                dateRange={dateRange}
                onDateRangeChange={handleDateRangeChange}
              />
            </div>

            {/* Properties List/Map */}
            <div className="lg:flex-1 lg:min-w-0">
              {/* Mobile: Filter Button and View Mode Buttons */}
              <div className="lg:hidden flex items-center justify-between gap-2 mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="flex items-center gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filters</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
                
                {/* View Mode Buttons - Mobile */}
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleViewModeChange('grid')}
                    className="flex items-center gap-2"
                  >
                    <Grid3x3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'map' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleViewModeChange('map')}
                    className="flex items-center gap-2"
                  >
                    <Map className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              {/* Error State */}
              {error && (
                <Card className="p-6 mb-6 border-red-200 bg-red-50">
                  <div className="flex items-center gap-3 text-red-800">
                    <AlertCircle className="w-5 h-5" />
                    <div>
                      <h3 className="font-semibold">Error loading properties</h3>
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Map View */}
              {viewMode === 'map' && (
                <div className="relative w-full" style={{ height: 'calc(100vh - 180px - 2rem)' }}>
                  <PropertyMapClusteredContainer
                    clusters={mapClusters}
                    markers={mapMarkers}
                    onMapMove={handleMapMove}
                    onMarkerClick={(marker) => {
                      // Navigate to property detail
                      window.location.href = `/properties/${marker.id}`;
                    }}
                    onMarkerHover={(marker) => setHoveredMarker(marker)}
                    onMarkerLeave={() => setHoveredMarker(null)}
                    className="h-full w-full rounded-lg"
                  />
                  
                  {/* Overlay messages */}
                  {loading && (
                    <div className="absolute inset-0 bg-gray-100/80 backdrop-blur-sm flex items-center justify-center z-[1000] rounded-lg pointer-events-none">
                      <Card className="p-6 shadow-lg bg-white">
                        <div className="text-center">
                          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                          <p className="text-gray-600">Loading properties...</p>
                        </div>
                      </Card>
                    </div>
                  )}
                  
                  {!loading && mapClusters.length === 0 && mapMarkers.length === 0 && !error && !isMapDebouncing && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] pointer-events-none">
                      <Card className="p-4 shadow-lg bg-white/95 backdrop-blur">
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-700">
                            No properties in this area. Move the map or adjust filters.
                          </p>
                        </div>
                      </Card>
                    </div>
                  )}
                  
                  {isMapDebouncing && (
                    <div className="absolute top-4 left-1/2 lg:left-4 transform lg:transform-none -translate-x-1/2 lg:translate-x-0 z-[1000] pointer-events-none">
                      <Card className="p-3 shadow-lg bg-blue-500/95 backdrop-blur">
                        <div className="flex items-center gap-2 text-white">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <p className="text-sm font-medium">
                            Updating results...
                          </p>
                        </div>
                      </Card>
                    </div>
                  )}
                  
                  {/* Property Card on Hover - Floating overlay - Desktop only */}
                  {hoveredMarker && (
                    <div className="hidden lg:block absolute top-4 right-4 w-[380px] max-h-[calc(100%-2rem)] overflow-y-auto z-[1000] pointer-events-none">
                      <div className="pointer-events-auto shadow-2xl animate-slide-in-right bg-white rounded-lg">
                        <PropertyCard 
                          property={{
                            id: hoveredMarker.id,
                            name: hoveredMarker.name,
                            property_type: hoveredMarker.property_type,
                            city: hoveredMarker.city,
                            country: hoveredMarker.country,
                            base_price_per_night: hoveredMarker.price,
                            currency: hoveredMarker.currency,
                            bedrooms: hoveredMarker.bedrooms,
                            bathrooms: hoveredMarker.bathrooms,
                            max_guests: 0,
                            description: '',
                            amenities: [],
                            images: hoveredMarker.image ? [{ id: 1, image_url: hoveredMarker.image, is_primary: true }] : [],
                            primary_image: hoveredMarker.image ? { id: 1, image_url: hoveredMarker.image, is_primary: true } : null,
                            latitude: hoveredMarker.position.latitude,
                            longitude: hoveredMarker.position.longitude,
                            address: '',
                            created_at: '',
                            updated_at: ''
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Grid View */}
              {!loading && properties.length > 0 && viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
                  {properties.map((property) => (
                    <div 
                      key={property.id} 
                      id={`property-${property.id}`}
                      className="transition-all duration-300"
                    >
                      <PropertyCard property={property} />
                    </div>
                  ))}
                </div>
              )}

              {/* Empty State */}
              {!loading && properties.length === 0 && !error && (
                <Card className="p-12 text-center border-0 shadow-md bg-gradient-to-br from-blue-50 to-purple-50">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <Map className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">No properties found</h3>
                    <p className="text-muted-foreground mb-6">
                      We couldn&apos;t find any properties matching your criteria. Try adjusting your filters or exploring different locations.
                    </p>
                    <Button 
                      size="lg"
                      onClick={() => {
                        const clearedFilters = { page: 1 };
                        setFilters(clearedFilters);
                        setDateRange(undefined);
                        fetchProperties(clearedFilters);
                      }}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <SlidersHorizontal className="w-4 h-4 mr-2" />
                      Clear all filters
                    </Button>
                  </div>
                </Card>
              )}

              {/* Loading State */}
              {loading && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Card key={i} className="overflow-hidden border-0 shadow-md">
                      <div className="aspect-[4/3] bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" 
                        style={{
                          backgroundSize: '200% 100%',
                          animation: 'shimmer 1.5s infinite'
                        }}
                      />
                      <div className="p-4 space-y-3">
                        <div className="h-6 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse" />
                        <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-2/3 animate-pulse" />
                        <div className="flex gap-3">
                          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-20 animate-pulse" />
                          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-20 animate-pulse" />
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Pagination - Only for grid view */}
              {!loading && properties.length > 0 && pagination.total_pages > 1 && viewMode === 'grid' && (
                 <>
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      disabled={!pagination.has_previous}
                      onClick={() => handlePageChange(pagination.page - 1)}
                      className="font-medium"
                    >
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(pagination.total_pages, 5) }, (_, i) => {
                        let pageNum: number;
                        if (pagination.total_pages <= 5) {
                          pageNum = i + 1;
                        } else if (pagination.page <= 3) {
                          pageNum = i + 1;
                        } else if (pagination.page >= pagination.total_pages - 2) {
                          pageNum = pagination.total_pages - 4 + i;
                        } else {
                          pageNum = pagination.page - 2 + i;
                        }

                        return (
                          <Button
                            key={pageNum}
                            variant={pageNum === pagination.page ? 'default' : 'ghost'}
                            onClick={() => handlePageChange(pageNum)}
                            size="sm"
                            className={pageNum === pagination.page ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : ''}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>

                    <Button
                      variant="outline"
                      disabled={!pagination.has_next}
                      onClick={() => handlePageChange(pagination.page + 1)}
                      className="font-medium"
                    >
                      Next
                    </Button>
                  </div>
                  
                  <div className="text-center mt-3 text-sm text-muted-foreground">
                    Page {pagination.page} of {pagination.total_pages}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filters Dialog */}
      <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <DialogContent 
          showCloseButton={false}
          className="max-w-full h-full max-h-screen m-0 p-4 rounded-none top-0 left-0 translate-x-0 translate-y-0 w-full z-[9999] overflow-y-auto"
        >
          <PropertyFiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            onApply={() => {
              handleApplyFilters();
              setMobileFiltersOpen(false);
            }}
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
            isMobileFullscreen={true}
            onClose={() => setMobileFiltersOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

