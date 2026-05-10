import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Tour {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  duration_days: number;
  price: number;
  currency: string;
  image_url: string | null;
  difficulty_level: string;
  region?: { name: string; slug: string } | null;
  destination?: { name: string; location: string } | null;
}

interface Region {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  tours_count?: number;
}

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: currency === 'IDR' ? 'IDR' : 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}

async function getTours(): Promise<Tour[]> {
  const { data, error } = await supabase
    .from('tours')
    .select(`*, region:regions(name, slug), destination:destinations(name, location)`)
    .eq('is_active', true)
    .order('featured', { ascending: false })
    .limit(6);
  if (error) return [];
  return data ?? [];
}

async function getRegions(): Promise<Region[]> {
  const { data, error } = await supabase
    .from('regions')
    .select('id, name, slug, image_url, tours_count')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
    .limit(6);
  if (error) return [];
  return data ?? [];
}

const FALLBACK_HERO = 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1920&q=80';
const FALLBACK_TOUR = 'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800&q=80';

export const revalidate = 3600;

export default async function HomePage() {
  const [tours, regions] = await Promise.all([getTours(), getRegions()]);

  return (
    <div className="min-h-screen">
      {/* ───────── NAVBAR ───────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ background: '#e63946' }}
              >
                P
              </div>
              <span className="font-bold text-xl" style={{ color: '#1d3557' }}>
                PATHOUR
              </span>
            </Link>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-8">
              {[
                { label: 'Home', href: '/' },
                { label: 'Tours', href: '/tours' },
                { label: 'Destinations', href: '/destinations' },
                { label: 'About', href: '#about' },
                { label: 'Contact', href: '#contact' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-gray-600 hover:text-red-500 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <Link
              href="/tours"
              className="hidden md:inline-flex items-center px-5 py-2 rounded-full text-sm font-semibold text-white transition-colors"
              style={{ background: '#e63946' }}
            >
              Book a Trip
            </Link>
          </div>
        </div>
      </nav>

      {/* ───────── HERO ───────── */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center">
        {/* Background image */}
        <div className="absolute inset-0">
          <Image
            src={FALLBACK_HERO}
            alt="Indonesia landscape"
            fill
            className="object-cover"
            priority
            unoptimized
          />
          <div className="hero-overlay absolute inset-0" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-sm uppercase tracking-[0.3em] text-red-300 mb-4 font-medium">
            Welcome to PATHOUR
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight mb-6">
            Authentic Small Group
            <span className="block" style={{ color: '#f4a261' }}>
              Trips in Indonesia
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-200 mb-10 max-w-2xl mx-auto leading-relaxed">
            Travel to the any corner of the world, without going around in circles.
            Explore Indonesia together — safely, meaningfully, with lasting connections.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/tours"
              className="px-8 py-4 rounded-full font-semibold text-white text-lg transition-all hover:scale-105"
              style={{ background: '#e63946' }}
            >
              Explore Tours
            </Link>
            <Link
              href="#destinations"
              className="px-8 py-4 rounded-full font-semibold text-white text-lg border-2 border-white/50 backdrop-blur-sm hover:bg-white/10 transition-all"
            >
              View Destinations
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ───────── SEARCH BAR ───────── */}
      <section className="bg-white shadow-xl -mt-8 relative z-20 mx-4 sm:mx-8 lg:mx-auto lg:max-w-5xl rounded-2xl">
        <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
          {[
            { icon: '🧭', label: 'Where to?', placeholder: 'Search destination...' },
            { icon: '📅', label: 'When?', placeholder: 'Choose month...' },
            { icon: '🎒', label: 'Type?', placeholder: 'Travel type...' },
          ].map((field) => (
            <div key={field.label} className="flex-1 px-6 py-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                {field.icon} {field.label}
              </p>
              <input
                type="text"
                placeholder={field.placeholder}
                className="w-full text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent"
              />
            </div>
          ))}
          <div className="flex items-center px-6 py-4">
            <button
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90"
              style={{ background: '#e63946' }}
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* ───────── FEATURES ───────── */}
      <section className="py-20 bg-gray-50 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-sm uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: '#e63946' }}>
              Travel Together, Discover Indonesia
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: '#1d3557' }}>
              Pathour, Your Journey Starts Here
            </h2>
            <p className="mt-4 text-gray-500 max-w-xl mx-auto">
              Pathour connects solo travelers into vibrant group adventures across Indonesia.
              From beaches to temples — safely, meaningfully, with lasting connections.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                emoji: '🏄',
                title: 'Exciting Activities',
                text: 'Handpicked adventures for every kind of explorer.',
                color: '#e63946',
              },
              {
                emoji: '🗺️',
                title: 'Travel Arrangements',
                text: 'We organize everything so you can enjoy more.',
                color: '#457b9d',
              },
              {
                emoji: '👤',
                title: 'Private Guides',
                text: 'Local experts to lead your way.',
                color: '#2a9d8f',
              },
              {
                emoji: '📍',
                title: 'Best Destinations',
                text: 'Trusted trips to the best places in Indonesia.',
                color: '#f4a261',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="bg-white rounded-2xl p-8 text-center shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
                  style={{ background: feat.color + '18' }}
                >
                  {feat.emoji}
                </div>
                <h3 className="font-bold text-gray-800 mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feat.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── DESTINATIONS (REGIONS) ───────── */}
      {regions.length > 0 && (
        <section id="destinations" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-sm uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: '#e63946' }}>
                Destination
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: '#1d3557' }}>
                Explore Indonesia by Region
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4">
              {regions.map((region) => (
                <Link
                  key={region.id}
                  href={`/destinations/${region.slug}`}
                  className="img-zoom relative rounded-2xl overflow-hidden group"
                  style={{ aspectRatio: '4/3' }}
                >
                  <Image
                    src={region.image_url ?? FALLBACK_TOUR}
                    alt={region.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <h3 className="font-bold text-lg leading-tight">{region.name}</h3>
                    {region.tours_count ? (
                      <p className="text-xs text-white/75 mt-1">{region.tours_count} tours</p>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────── POPULAR TOURS ───────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: '#e63946' }}>
                Tour Destination
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: '#1d3557' }}>
                Popular Tours
              </h2>
            </div>
            <Link
              href="/tours"
              className="inline-flex items-center gap-2 text-sm font-semibold hover:gap-3 transition-all"
              style={{ color: '#e63946' }}
            >
              View All Tours
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {tours.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-4">🗺️</p>
              <p>No tours available yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tours.map((tour) => (
                <Link key={tour.id} href={`/tours/${tour.slug}`} className="tour-card block">
                  <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
                    {/* Image */}
                    <div className="img-zoom relative h-52">
                      <Image
                        src={tour.image_url ?? FALLBACK_TOUR}
                        alt={tour.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-bold" style={{ color: '#e63946' }}>
                        {formatPrice(tour.price, tour.currency)}
                      </div>
                      <div className="absolute top-3 left-3">
                        <span
                          className="px-2 py-1 rounded-full text-white text-xs font-medium"
                          style={{ background: '#1d3557' }}
                        >
                          {tour.duration_days}D
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        {tour.destination?.name ?? tour.region?.name ?? 'Indonesia'}
                      </div>
                      <h3 className="font-bold text-gray-800 text-base leading-snug mb-2 line-clamp-2">
                        {tour.title}
                      </h3>
                      {tour.description && (
                        <p className="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                          {tour.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            {tour.difficulty_level}
                          </span>
                          {tour.region && (
                            <span className="flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                              </svg>
                              {tour.region.name}
                            </span>
                          )}
                        </div>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: '#e63946' }}
                        >
                          View Details →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ───────── STATS ───────── */}
      <section className="py-16" style={{ background: '#1d3557' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center text-white">
            {[
              { value: '50+', label: 'Tours Available' },
              { value: '20+', label: 'Destinations' },
              { value: '1000+', label: 'Happy Travelers' },
              { value: '5+', label: 'Years Experience' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-4xl sm:text-5xl font-bold" style={{ color: '#f4a261' }}>
                  {stat.value}
                </p>
                <p className="text-sm text-blue-200 mt-2 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── ABOUT ───────── */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Image grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="img-zoom rounded-2xl overflow-hidden h-64">
                <Image
                  src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80"
                  alt="Bali rice fields"
                  width={300}
                  height={256}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>
              <div className="img-zoom rounded-2xl overflow-hidden h-64 mt-8">
                <Image
                  src="https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=600&q=80"
                  alt="Raja Ampat"
                  width={300}
                  height={256}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>
              <div className="img-zoom rounded-2xl overflow-hidden h-48">
                <Image
                  src="https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&q=80"
                  alt="Borobudur"
                  width={300}
                  height={192}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>
              <div className="img-zoom rounded-2xl overflow-hidden h-48 mt-8">
                <Image
                  src="https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=600&q=80"
                  alt="Komodo"
                  width={300}
                  height={192}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>
            </div>

            {/* Text */}
            <div>
              <p className="text-sm uppercase tracking-[0.25em] font-semibold mb-4" style={{ color: '#e63946' }}>
                About Pathour
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={{ color: '#1d3557' }}>
                We Make Indonesia
                <span className="block">Accessible to Everyone</span>
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Pathour connects solo travelers into vibrant group adventures across Indonesia.
                From the beaches of Bali to the jungles of Kalimantan, you'll explore together —
                safely, meaningfully, and with lasting connections.
              </p>
              <p className="text-gray-600 leading-relaxed mb-8">
                Join a community where travel is more than a trip — it's a shared story.
                Our local guides, curated itineraries, and small group format ensure you
                experience Indonesia the authentic way.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { icon: '✅', text: 'Professional local guides' },
                  { icon: '✅', text: 'Small group (max 12 pax)' },
                  { icon: '✅', text: 'All-inclusive packages' },
                  { icon: '✅', text: '24/7 trip support' },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-2 text-sm text-gray-600">
                    <span>{item.icon}</span>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>

              <Link
                href="/tours"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-white transition-all hover:opacity-90"
                style={{ background: '#e63946' }}
              >
                Start Your Journey
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── TESTIMONIALS ───────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: '#e63946' }}>
              Testimonials
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: '#1d3557' }}>
              What Our Travelers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Sarah M.',
                origin: 'Singapore',
                text: 'The Bali tour was absolutely magical! Small group made it feel personal and the guide was incredibly knowledgeable.',
                rating: 5,
                avatar: '👩',
                tour: 'Bali Heritage Tour',
              },
              {
                name: 'David K.',
                origin: 'Australia',
                text: 'Raja Ampat blew my mind. Crystal clear water, incredible marine life. Pathour made everything seamless.',
                rating: 5,
                avatar: '👨',
                tour: 'Raja Ampat Dive',
              },
              {
                name: 'Yuki T.',
                origin: 'Japan',
                text: 'Yogyakarta tour was perfectly planned. Borobudur at sunrise — a memory I will never forget.',
                rating: 5,
                avatar: '👩',
                tour: 'Yogyakarta Heritage',
              },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-yellow-400 text-lg">★</span>
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ background: '#f0f4f8' }}
                  >
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.origin} · {t.tour}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA SECTION ───────── */}
      <section
        className="py-24 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1d3557 0%, #457b9d 100%)' }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center text-white relative z-10">
          <h2 className="text-3xl sm:text-5xl font-bold mb-6">
            Ready for Your Indonesian Adventure?
          </h2>
          <p className="text-blue-200 text-lg mb-10 max-w-xl mx-auto">
            Join hundreds of travelers who discovered Indonesia's magic with Pathour.
            Small groups, big memories.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/tours"
              className="px-8 py-4 rounded-full font-bold text-lg transition-all hover:scale-105"
              style={{ background: '#e63946', color: 'white' }}
            >
              Browse All Tours
            </Link>
            <Link
              href="#contact"
              className="px-8 py-4 rounded-full font-bold text-lg border-2 border-white/40 hover:bg-white/10 transition-all"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── FOOTER ───────── */}
      <footer id="contact" className="bg-gray-900 text-gray-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ background: '#e63946' }}
                >
                  P
                </div>
                <span className="font-bold text-xl text-white">PATHOUR</span>
              </div>
              <p className="text-sm leading-relaxed max-w-xs mb-6">
                Authentic small group trips across Indonesia. Travel together, discover more.
              </p>
              <div className="flex gap-3">
                {['Instagram', 'Facebook', 'TikTok', 'WhatsApp'].map((social) => (
                  <div
                    key={social}
                    className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer hover:bg-red-500 transition-colors text-xs font-bold"
                    style={{ background: '#374151' }}
                    title={social}
                  >
                    {social[0]}
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wide">
                Quick Links
              </h4>
              <ul className="space-y-2">
                {['Home', 'Tours', 'Destinations', 'About', 'Blog', 'Contact'].map((item) => (
                  <li key={item}>
                    <Link
                      href={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                      className="text-sm hover:text-red-400 transition-colors"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wide">
                Contact Us
              </h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span>📍</span>
                  <span>Jakarta, Indonesia</span>
                </li>
                <li className="flex items-center gap-2">
                  <span>📧</span>
                  <span>hello@pathour.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <span>📱</span>
                  <span>+62 812 3456 7890</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <p>© 2025 Pathour. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
