import { useState, useEffect } from 'react';
import { Image as ImageIcon, X, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import api from '../../services/api';

export default function Gallery() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchGallery();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedEvent) return;
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent, currentIndex]);

  const fetchGallery = async () => {
    try {
      const res = await api.get('/website/gallery');
      const galleryData = res.data;
      const grouped = galleryData.reduce((acc, item) => {
        const eventTitle = item.title || 'General';
        if (!acc[eventTitle]) {
          acc[eventTitle] = {
            title: eventTitle,
            date: item.date || item.createdAt,
            images: []
          };
        }
        if (item.image) {
          acc[eventTitle].images.push(item.image);
        }
        return acc;
      }, {});
      const galleryList = Object.values(grouped);
      setGallery(galleryList.length > 0 ? galleryList : [
        { title: 'Temple Visit', date: '2026-01-15', images: ['/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg'] },
        { title: 'Sports Day', date: '2026-02-20', images: ['/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg'] },
        { title: 'Cultural Program', date: '2026-03-01', images: ['/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg'] }
      ]);
    } catch (error) {
      console.error(error);
      setGallery([
        { title: 'Temple Visit', date: '2026-01-15', images: ['/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg'] },
        { title: 'Sports Day', date: '2026-02-20', images: ['/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg'] },
        { title: 'Cultural Program', date: '2026-03-01', images: ['/WhatsApp Image 2026-03-08 at 7.05.40 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.42 PM.jpeg', '/WhatsApp Image 2026-03-08 at 7.05.40 PM (2).jpeg', '/WhatsApp Image 2026-03-08 at 7.05.41 PM (1).jpeg'] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openEvent = (event, index = 0) => {
    setSelectedEvent(event);
    setCurrentIndex(index);
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setCurrentIndex(0);
  };

  const nextImage = () => {
    if (selectedEvent) {
      setCurrentIndex((prev) => (prev + 1) % selectedEvent.images.length);
    }
  };

  const prevImage = () => {
    if (selectedEvent) {
      setCurrentIndex((prev) => (prev - 1 + selectedEvent.images.length) % selectedEvent.images.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative py-32 bg-indigo-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <ImageIcon className="w-4 h-4" /> Our Memories
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Gallery</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Capturing moments of excellence, achievement, and togetherness
          </p>
        </div>
      </section>

      {/* Event Cards Grid */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          {gallery.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
                <ImageIcon className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-medium text-gray-600">No gallery events available</h3>
              <p className="text-gray-500 mt-2">Gallery will be updated soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {gallery.map((event, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 cursor-pointer group"
                  onClick={() => openEvent(event, 0)}
                >
                  {/* Cover Image */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={event.images[0]}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 p-3 rounded-full">
                        <ImageIcon className="w-6 h-6 text-indigo-600" />
                      </div>
                    </div>
                    {/* Photo Count Badge */}
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full">
                      {event.images.length} Photos
                    </div>
                    {/* Date Badge */}
                    <div className="absolute top-3 left-3 bg-indigo-600 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {event.date ? new Date(event.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : 'No Date'}
                    </div>
                  </div>
                  
                  {/* Event Info */}
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                      {event.title}
                    </h3>
                    {event.date && (
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(event.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Slider Modal */}
      {selectedEvent && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={closeModal}
        >
          {/* Close Button */}
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300 p-2 z-50"
            onClick={closeModal}
          >
            <X className="w-10 h-10" />
          </button>

          {/* Event Title */}
          <div className="absolute top-4 left-4 text-white z-50">
            <h3 className="text-xl font-bold">{selectedEvent.title}</h3>
            <p className="text-white/70 text-sm">{currentIndex + 1} / {selectedEvent.images.length}</p>
          </div>

          {/* Main Image Container */}
          <div 
            className="relative w-full h-full flex items-center justify-center p-16"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Previous Button */}
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-3 rounded-full transition-all z-50"
              onClick={prevImage}
            >
              <ChevronLeft className="w-8 h-8 text-white" />
            </button>

            {/* Image */}
            <div className="relative max-w-5xl max-h-full">
              <img
                src={selectedEvent.images[currentIndex]}
                alt={`${selectedEvent.title} - ${currentIndex + 1}`}
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
            </div>

            {/* Next Button */}
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-3 rounded-full transition-all z-50"
              onClick={nextImage}
            >
              <ChevronRight className="w-8 h-8 text-white" />
            </button>
          </div>

          {/* Thumbnail Strip */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-[90vw] p-2">
            {selectedEvent.images.map((img, idx) => (
              <button
                key={idx}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === currentIndex ? 'border-white ring-2 ring-indigo-500' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
