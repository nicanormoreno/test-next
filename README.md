# Property Rental Application

A modern, full-featured property rental/relocation application built with Next.js 16, TypeScript, and shadcn/ui. This application allows users to search, filter, and view property listings with advanced features including calendar availability, geolocation, and dynamic pricing.

## 🚀 Features

### Search & Filtering
- **Advanced Filters**: Filter properties by type, price range, bedrooms, bathrooms, amenities, and location
- **Real-time Search**: Instant property updates as filters are applied
- **Date Range Selection**: Visual date picker for check-in and check-out dates
- **Pagination**: Navigate through property listings efficiently

### Geolocation & Mapping
- **Interactive Maps**: Leaflet-powered maps showing property locations
- **Geolocation Search**: "Use My Location" feature to find nearby properties
- **Radius-based Search**: Search within a specific distance from any location
- **Map Markers**: Clickable property markers with preview information
- **Distance Display**: Shows distance from search center

### Property Details
- **Image Galleries**: Multiple property images with responsive layouts
- **Comprehensive Information**: Bedrooms, bathrooms, guest capacity, amenities
- **Location Maps**: Individual property location display
- **Availability Calendar**: Visual calendar showing blocked and available dates
- **Seasonal Pricing**: Dynamic pricing rules based on dates

### Dynamic Pricing
- **Date-based Pricing**: Prices adjust based on selected dates
- **Price Multipliers**: Seasonal rate variations (e.g., 1.5x during peak season)
- **Daily Breakdown**: Detailed view of pricing for each night
- **Total Calculation**: Automatic total price calculation with averages
- **Real-time Updates**: Prices update as dates are selected

### Booking System
- **Online Reservations**: Create bookings directly from property pages
- **Guest Information**: Capture guest name and email
- **Booking Confirmation**: Success notifications and confirmations
- **Availability Validation**: Prevents double-booking

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS 4
- **Maps**: Leaflet & React Leaflet
- **Date Handling**: date-fns & react-day-picker
- **Form Validation**: react-hook-form + zod
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx               # Root layout with metadata
│   ├── page.tsx                 # Homepage
│   ├── search/                  # Search page
│   │   └── page.tsx
│   └── properties/              # Property details pages
│       └── [id]/
│           └── page.tsx
├── components/
│   ├── ui/                      # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── calendar.tsx
│   │   └── ... (other UI components)
│   ├── properties/              # Property-specific components
│   │   ├── PropertyCard.tsx               # Property listing card
│   │   ├── PropertyFilters.tsx            # Filter sidebar
│   │   ├── PropertyMap.tsx                # Leaflet map component
│   │   ├── PropertyMapContainer.tsx       # Map wrapper (SSR-safe)
│   │   ├── PropertyDetailContent.tsx      # Property detail page content
│   │   ├── PropertyAvailabilityCalendar.tsx  # Availability calendar
│   │   ├── BookingPanel.tsx               # Booking form & pricing
│   │   └── DateRangePicker.tsx            # Date range selector
│   └── search/
│       └── SearchPageContent.tsx          # Search page logic
├── actions/                     # Server Actions
│   ├── properties.ts           # Property-related API calls
│   ├── bookings.ts             # Booking-related API calls
│   └── auth.ts                 # Authentication API calls
├── lib/
│   ├── api-client.ts           # API client utility
│   └── utils.ts                # Utility functions
└── types/
    └── api.ts                  # TypeScript type definitions
```

## 🏗️ Architecture

### Server Components & Server Actions
- Uses Next.js Server Components for optimal performance
- Server Actions handle all API communications
- Client components only where interactivity is needed

### Container/Presentation Pattern
- Separates logic from UI
- Components are modular and reusable
- Clear separation of concerns

### Compound Pattern
- Prevents prop drilling
- Related components work together naturally
- Better component composition

### Security (OWASP Top 10)
- Input validation on all forms
- XSS prevention through React's built-in escaping
- CSRF protection via Server Actions
- Secure API communication
- No sensitive data in client-side code

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Django backend running on `http://localhost:8000`

### Installation

1. **Clone the repository**
   ```bash
   cd test-next
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📡 API Integration

This application integrates with the Django REST API backend. The API client is configured in `src/lib/api-client.ts` and uses Server Actions for all API calls.

### API Endpoints Used

- `GET /properties/` - List properties with filters
- `GET /properties/{id}/` - Get property details
- `GET /properties/search-by-location/` - Geolocation search
- `GET /properties/{id}/availability/` - Get availability calendar
- `POST /properties/calculate-price/` - Calculate pricing
- `POST /bookings/` - Create booking
- `GET /bookings/` - List bookings
- `POST /auth/login/` - User login
- `POST /users/` - User registration

### Error Handling

The API client includes comprehensive error handling:
- Network errors
- Validation errors
- Authentication errors
- Conflict errors (e.g., property not available)

## 🎨 UI/UX Features

### Mobile-First Design
- Responsive layouts for all screen sizes
- Touch-friendly interactive elements
- Mobile-optimized navigation

### Visual Feedback
- Loading states for all async operations
- Success/error notifications
- Skeleton loaders
- Hover effects and transitions

### Accessibility
- Semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- Screen reader friendly

## 🔧 Development

### Running in Development
```bash
npm run dev
```

### Building for Production
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

## 📝 Key Components

### PropertyCard
Displays property information in a card layout with images, pricing, and amenities.

### PropertyFilters
Advanced filtering sidebar with collapsible sections and multiple filter types.

### PropertyMap
Interactive Leaflet map with property markers, geolocation, and radius search.

### PropertyAvailabilityCalendar
Visual calendar showing available and blocked dates with pricing information.

### BookingPanel
Booking form with dynamic pricing calculation and guest information collection.

### DateRangePicker
Date range selector integrated with property availability.

## 🔐 Security Considerations

- API calls are made through Server Actions to keep sensitive logic server-side
- Input validation using zod schemas
- CORS configuration on backend
- JWT token management
- Secure password requirements
- XSS prevention through proper escaping

## 🤝 Code Style

This project follows:
- TypeScript strict mode
- ESLint configuration
- Consistent naming conventions
- Clear component organization
- Comprehensive TypeScript types

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Leaflet Documentation](https://leafletjs.com/reference.html)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 🐛 Known Issues

- Leaflet requires dynamic import to avoid SSR issues (handled with `PropertyMapContainer`)
- Map markers may cluster at high zoom levels (can be enhanced with marker clustering)
- Date picker requires two-month view for better UX

## 🚀 Future Enhancements

- User authentication flow
- Favorite/saved properties
- Property comparison feature
- Review and rating system
- Multi-language support
- Property owner dashboard
- Advanced search with natural language
- Email notifications
- Payment integration
- Photo upload and management

## 📄 License

This project is for demonstration purposes.

---

Built with ❤️ using Next.js and TypeScript
