import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  CalendarClock,
  Check,
  X,
  Reply,
  Loader2,
  Calendar as CalendarIcon
} from 'lucide-react';
import useBookings from '../hooks/useBookings';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import BookingFilters from '../components/bookings/BookingFilters';
import RejectModal from '../components/bookings/RejectModal';
import AdminBookingReplyModal from '../components/bookings/AdminBookingReplyModal';
import bookingService from '../services/bookingService';
import resourceService from '../services/resourceService';

const AdminBookingsPage = () => {
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [filters, setFilters] = useState({ status: '', resourceId: '', date: '' });
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [replyBooking, setReplyBooking] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const {
    bookings,
    loading,
    error,
    page,
    totalPages,
    setPage,
    refresh,
  } = useBookings('admin', filters, 0, 10, 25000);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setLoadingResources(true);
    try {
      const data = await resourceService.getAllResources({}, 0, 100);
      setResources(data.content || []);
    } catch (err) {
      console.error('Failed to load resources', err);
    } finally {
      setLoadingResources(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(0);
  };

  const handleApprove = async (bookingId) => {
    setProcessingId(bookingId);
    setActionError(null);
    setActionSuccess(null);
    try {
      await bookingService.approveBooking(bookingId);
      setActionSuccess('Booking approved! User has been notified.');
      setTimeout(() => setActionSuccess(null), 4000);
      refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectClick = (booking) => {
    setRejectingBooking(booking);
    setActionError(null);
  };

  const handleRejectClose = () => {
    setRejectingBooking(null);
  };

  const handleRejected = () => {
    setActionSuccess('Booking rejected! User has been notified with the reason.');
    setTimeout(() => setActionSuccess(null), 4000);
    refresh();
    setRejectingBooking(null);
  };

  const formatTimeRange = (start, end) => {
    if (!start || !end) return '';
    return `${start.substring(0, 5)} - ${end.substring(0, 5)}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-200 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
            <CalendarClock size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Manage Bookings</h1>
            <p className="text-slate-500 mt-1 text-sm">Review, approve, and respond to resource booking requests.</p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Bell size={20} />
          </div>
          <div>
            <h3 className="font-bold text-blue-900 mb-2">Automated Notifications</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-800 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-600" />
                <span>Approval alerts</span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle size={16} className="text-red-600" />
                <span>Rejection alerts w/ reasons</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare size={16} className="text-indigo-600" />
                <span>Direct admin replies</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {actionError && (
        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-center gap-3 text-red-700">
            <XCircle size={20} />
            <p className="text-sm font-medium">{actionError}</p>
          </div>
          <button onClick={() => setActionError(null)} className="text-red-500 hover:text-red-800 text-sm font-bold">Dismiss</button>
        </div>
      )}

      {actionSuccess && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
          <CheckCircle2 size={20} />
          <p className="text-sm font-medium">{actionSuccess}</p>
        </div>
      )}

      {/* Filters (Wrapped in a cleaner container) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2">
        <BookingFilters
          onFilterChange={handleFilterChange}
          currentFilters={filters}
          resources={resources}
        />
      </div>

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center flex flex-col items-center">
          <XCircle size={40} className="text-red-400 mb-3" />
          <p className="text-red-700 font-medium mb-4">{error}</p>
          <button onClick={refresh} className="px-5 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors shadow-sm">
            Retry Connection
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col min-h-[500px]">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <CalendarIcon size={18} className="text-slate-400" />
            Booking Requests
          </h2>
        </div>

        <div className="overflow-x-auto flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
              <Loader2 size={40} className="text-blue-500 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Loading bookings...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Requester</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Resource Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Schedule</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Purpose & Notes</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-500">
                      #{booking.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200">
                          {booking.userName?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <span className="text-sm font-bold text-slate-800">{booking.userName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-800">{booking.resourceName}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{booking.resourceLocation}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-800">{booking.date}</div>
                      <div className="text-xs text-indigo-600 font-semibold bg-indigo-50 inline-block px-2 py-0.5 rounded-md mt-1 border border-indigo-100">
                        {formatTimeRange(booking.startTime, booking.endTime)}
                      </div>
                      {booking.expectedAttendees && (
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                          {booking.expectedAttendees} expected
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <p className="text-sm text-slate-700 truncate" title={booking.purpose}>
                        {booking.purpose}
                      </p>
                      {booking.adminMessage && (
                        <div className="mt-1.5 flex items-start gap-1.5 p-1.5 bg-blue-50 rounded text-xs border border-blue-100">
                          <MessageSquare size={12} className="text-blue-500 mt-0.5 flex-shrink-0" />
                          <p className="text-blue-800 line-clamp-2" title={booking.adminMessage}>{booking.adminMessage}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <BookingStatusBadge status={booking.status} />
                      {booking.status === 'REJECTED' && booking.rejectionReason && (
                        <p className="mt-1.5 text-xs text-red-600 max-w-[150px] truncate" title={booking.rejectionReason}>
                          {booking.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {booking.status === 'PENDING' && (
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleApprove(booking.id)}
                            disabled={processingId === booking.id}
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-300 transition-colors disabled:opacity-50"
                            title="Approve Booking"
                          >
                            {processingId === booking.id ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                          </button>
                          <button
                            onClick={() => handleRejectClick(booking)}
                            disabled={processingId === booking.id}
                            className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:border-red-300 transition-colors disabled:opacity-50"
                            title="Reject Booking"
                          >
                            <X size={18} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyBooking(booking)}
                            className="p-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:border-indigo-300 transition-colors"
                            title="Reply / Add Note"
                          >
                            <Reply size={18} />
                          </button>
                        </div>
                      )}
                      {booking.status === 'APPROVED' && (
                        <div className="flex justify-end opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => setReplyBooking(booking)}
                            className="p-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:border-indigo-300 transition-colors flex items-center gap-1.5 px-3"
                            title="Reply / Add Note"
                          >
                            <Reply size={14} />
                            <span className="text-xs font-bold">Reply</span>
                          </button>
                        </div>
                      )}
                      {booking.status !== 'PENDING' && booking.status !== 'APPROVED' && (
                        <span className="text-slate-300 font-medium">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && !loading && !error && (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <CalendarClock size={32} className="mb-3 opacity-20" />
                        <p className="text-sm font-medium text-slate-500">No bookings found matching your filters</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="text-sm text-slate-500 font-medium">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
                className="px-4 py-2 rounded-lg text-sm font-bold border transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="px-4 py-2 rounded-lg text-sm font-bold border transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {rejectingBooking && (
        <RejectModal
          booking={rejectingBooking}
          isOpen={!!rejectingBooking}
          onClose={handleRejectClose}
          onRejected={handleRejected}
        />
      )}
      {replyBooking && (
        <AdminBookingReplyModal
          booking={replyBooking}
          isOpen={!!replyBooking}
          onClose={() => setReplyBooking(null)}
          onSent={refresh}
        />
      )}
    </div>
  );
};

export default AdminBookingsPage;
