import { useState, useEffect } from 'react';
import { Calendar, MapPin, Image as ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from './services/api';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/website/events');
      setEvents(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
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
            <Calendar className="w-4 h-4" /> What's Happening
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Events</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Stay updated with the latest events and activities at our college
          </p>
        </div>
      </section>

      {/* Events List */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          {events.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
                <Calendar className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-medium text-gray-600">No events available</h3>
              <p className="text-gray-500 mt-2">Event information will be updated soon.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <div className="grid lg:grid-cols-5">
                    {/* Date Box */}
                    <div className="lg:col-span-1 bg-gradient-to-br from-indigo-600 to-purple-700 p-6 flex flex-col items-center justify-center text-white">
                      <div className="text-5xl font-bold">{new Date(event.date).getDate()}</div>
                      <div className="text-xl font-medium">{new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}</div>
                      <div className="text-indigo-200">{new Date(event.date).getFullYear()}</div>
                    </div>

                    {/* Event Details */}
                    <div className="lg:col-span-4 p-6 lg:p-8">
                      <h3 className="text-2xl font-bold text-gray-800 mb-3">{event.title}</h3>
                      <div className="flex flex-wrap gap-4 text-gray-600 mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-indigo-600" />
                          {new Date(event.date).toLocaleDateString('en-US', { 
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                      <p className="text-gray-600 mb-4 text-lg">{event.description}</p>
                      
                      {/* Event Images */}
                      {event.images?.length > 0 && (
                        <div className="flex gap-3 flex-wrap">
                          {event.images.slice(0, 4).map((img, idx) => (
                            <button
                              key={idx}
                              onClick={() => setSelectedEvent({ ...event, imageIndex: idx })}
                              className="w-24 h-24 rounded-xl overflow-hidden hover:opacity-80 transition-opacity"
                            >
                              <img src={img} alt="" className="w-full h-full object-cover" />
                            </button>
                          ))}
                          {event.images.length > 4 && (
                            <div className="w-24 h-24 rounded-xl bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-600 font-medium">+{event.images.length - 4}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Image Modal */}
      {selectedEvent && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <button
            className="absolute top-4 right-4 text-white text-2xl hover:text-gray-300 p-2"
            onClick={() => setSelectedEvent(null)}
          >
            <X className="w-8 h-8" />
          </button>
          {selectedEvent.images?.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setSelectedEvent({ ...selectedEvent, imageIndex: (selectedEvent.imageIndex - 1 + selectedEvent.images.length) % selectedEvent.images.length }) }} className="absolute left-4 p-3 bg-white/20 rounded-full">
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <button onClick={(e) => { e.stopPropagation(); setSelectedEvent({ ...selectedEvent, imageIndex: (selectedEvent.imageIndex + 1) % selectedEvent.images.length }) }} className="absolute right-4 p-3 bg-white/20 rounded-full">
                <ChevronRight className="w-6 h-6 text-white" />
              </button>
            </>
          )}
          <img
            src={selectedEvent.images[selectedEvent.imageIndex]}
            alt=""
            className="max-w-full max-h-[90vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
