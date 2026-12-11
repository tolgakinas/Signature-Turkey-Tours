import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, MessageSquare, Phone, ChevronRight, CheckCircle2, Edit2, Plus, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, doc, updateDoc, addDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { TOURS_DATA } from '../data/toursData';

interface TravelerDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenConcierge: () => void;
}

export const TravelerDashboard: React.FC<TravelerDashboardProps> = ({ isOpen, onClose, onOpenConcierge }) => {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [editTravelers, setEditTravelers] = useState<number>(2);
  const [editDate, setEditDate] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      fetchBookings();
    }
  }, [isOpen, user]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', user!.uid)
      );
      const querySnapshot = await getDocs(q);
      const fetchedBookings: any[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBookings(fetchedBookings.sort((a, b) => {
        const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return bTime - aTime;
      }));
    } catch (error) {
      console.error("Error fetching bookings", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDemoBooking = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const newBooking = {
        userId: user.uid,
        tourName: TOURS_DATA[0].title,
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
        status: 'Pending',
        travelers: 2,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'bookings'), newBooking);
      fetchBookings();
    } catch (error) {
      console.error("Error creating booking", error);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (bookingId: string) => {
    setSaving(true);
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, {
        travelers: editTravelers,
        date: editDate,
      });
      setEditingBookingId(null);
      fetchBookings();
    } catch (error) {
      console.error("Error updating booking", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
        setSaving(true);
        try {
            const bookingRef = doc(db, 'bookings', bookingId);
            await deleteDoc(bookingRef);
            fetchBookings();
        } catch (error) {
            console.error("Error deleting booking", error);
        } finally {
            setSaving(false);
        }
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-stone-900/80 backdrop-blur-sm">
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden border border-stone-200 dark:border-stone-800 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950">
          <div>
            <h2 className="text-2xl font-bold font-display-royal text-stone-900 dark:text-white">
              Traveler Dashboard
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
              Welcome back, {user.displayName}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Priority Concierge Banner */}
          <div className="bg-gradient-to-r from-amber-600/10 to-amber-400/10 border border-amber-500/20 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <h3 className="font-bold text-amber-700 dark:text-amber-400 text-sm">Priority Concierge Access</h3>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 max-w-lg">
                As a registered traveler, you have priority access to our 24/7 concierge team. Need to modify your itinerary, add a balloon flight, or request a restaurant reservation?
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              <button 
                onClick={() => { onClose(); onOpenConcierge(); }}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-lg text-xs font-bold transition-colors shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Live Chat
              </button>
              <a 
                href="https://wa.me/905448362845" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-white rounded-lg text-xs font-medium transition-colors border border-stone-200 dark:border-stone-700"
              >
                <Phone className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* My Bookings */}
          <div>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-stone-900 dark:text-white">Your Upcoming Journeys</h3>
                <button 
                    onClick={handleCreateDemoBooking}
                    disabled={saving}
                    className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300"
                >
                    {saving && bookings.length === 0 ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Book a New Tour
                </button>
            </div>
            
            {loading ? (
              <div className="text-center py-8 text-stone-500 flex flex-col items-center">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                Loading your itineraries...
              </div>
            ) : bookings.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="border border-stone-200 dark:border-stone-800 rounded-xl p-5 hover:border-amber-500/30 transition-colors group">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            {booking.status}
                          </span>
                          <span className="text-xs text-stone-500 font-mono">ID: {booking.id.slice(0, 8)}</span>
                        </div>
                        <h4 className="font-bold text-lg text-stone-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {booking.tourName}
                        </h4>
                        
                        {editingBookingId === booking.id ? (
                            <div className="flex flex-wrap items-center gap-4 mt-3 bg-stone-50 dark:bg-stone-950 p-3 rounded-lg border border-stone-200 dark:border-stone-800">
                                <div>
                                    <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Date</label>
                                    <input 
                                        type="date" 
                                        value={editDate}
                                        onChange={(e) => setEditDate(e.target.value)}
                                        className="bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded px-2 py-1 text-sm focus:outline-none focus:border-amber-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Travelers</label>
                                    <input 
                                        type="number" 
                                        min="1" max="20"
                                        value={editTravelers}
                                        onChange={(e) => setEditTravelers(parseInt(e.target.value))}
                                        className="bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded px-2 py-1 text-sm focus:outline-none focus:border-amber-500 w-20"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-stone-600 dark:text-stone-400">
                                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-stone-400" /> {booking.date}</span>
                                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-stone-400" /> {booking.travelers} Travelers</span>
                            </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col sm:flex-row items-center gap-2 md:gap-3 shrink-0 md:pt-4">
                        {editingBookingId === booking.id ? (
                            <>
                                <button 
                                    onClick={() => setEditingBookingId(null)}
                                    className="px-4 py-2 text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 text-xs font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => handleSaveEdit(booking.id)}
                                    disabled={saving}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                                >
                                    {saving && <Loader2 className="w-3 h-3 animate-spin" />}
                                    Save Changes
                                </button>
                            </>
                        ) : (
                            <>
                                <button 
                                    onClick={() => handleCancelBooking(booking.id)}
                                    className="px-3 py-2 text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-medium transition-colors"
                                >
                                    Cancel Tour
                                </button>
                                <button 
                                    onClick={() => {
                                        setEditDate(booking.date);
                                        setEditTravelers(booking.travelers);
                                        setEditingBookingId(booking.id);
                                    }}
                                    className="px-4 py-2 border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 rounded-lg text-xs font-medium text-stone-700 dark:text-stone-300 transition-colors flex items-center gap-1.5"
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                    Modify
                                </button>
                                <button className="px-4 py-2 bg-stone-900 dark:bg-white text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1">
                                    Itinerary
                                    <ChevronRight className="w-3 h-3" />
                                </button>
                            </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-stone-50 dark:bg-stone-950 rounded-xl border border-dashed border-stone-300 dark:border-stone-700">
                <MapPin className="w-8 h-8 text-stone-400 mx-auto mb-3" />
                <h4 className="text-stone-900 dark:text-white font-medium mb-1">No upcoming trips</h4>
                <p className="text-stone-500 text-sm mb-4">You haven't booked any tours yet.</p>
                <button 
                  onClick={handleCreateDemoBooking}
                  disabled={saving}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 mx-auto"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Book a Signature Tour
                </button>
              </div>
            )}
          </div>

        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 flex justify-between items-center text-xs text-stone-500">
          <span>Signed in as {user.email}</span>
          <button 
            onClick={() => { logout(); onClose(); }}
            className="hover:text-stone-900 dark:hover:text-white underline"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
