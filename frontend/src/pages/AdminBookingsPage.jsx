import React, { useState, useEffect } from 'react';
import useBookings from '../hooks/useBookings';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import BookingFilters from '../components/bookings/BookingFilters';
import RejectModal from '../components/bookings/RejectModal';
import AdminBookingReplyModal from '../components/bookings/AdminBookingReplyModal';
import bookingService from '../services/bookingService';
import resourceService from '../services/resourceService';

/**
 * AdminBookingsPage Component - Admin view for managing all resource bookings.
 * Provides filtering, approval/rejection actions, edit, delete, and pagination.
 */
const AdminBookingsPage = () => {
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [filters, setFilters] = useState({ status: '', resourceId: '', date: '' });
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [replyBooking, setReplyBooking] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const {
    bookings,
    loading,
    error,
    page,
    totalPages,
    setPage,
    refresh,
  } = useBookings('admin', filters, 0, 10, 25000);

  // Fetch resources for filter dropdown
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

  /**
   * Handles filter changes from the filter component.
   */
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(0);
  };

  /**
   * Approves a pending booking.
   */
  const handleApprove = async (bookingId) => {
    setProcessingId(bookingId);
    setActionError(null);
    try {
      await bookingService.approveBooking(bookingId);
      refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  /**
   * Opens the reject modal for a booking.
   */
  const handleRejectClick = (booking) => {
    setRejectingBooking(booking);
    setActionError(null);
  };

  /**
   * Closes the reject modal.
   */
  const handleRejectClose = () => {
    setRejectingBooking(null);
  };

  /**
   * Called after successful rejection to refresh list.
   */
  const handleRejected = () => {
    refresh();
    setRejectingBooking(null);
  };

  /**
   * Handles delete booking with confirmation.
   */
  const handleDelete = async (bookingId) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) {
      return;
    }
    setDeletingId(bookingId);
    setActionError(null);
    try {
      await bookingService.cancelBooking(bookingId);
      refresh();
      setDeletingId(null);
    } catch (err) {
      setActionError(err.message);
      setDeletingId(null);
    }
  };

  /**
   * Formats time range for display.
   */
  const formatTimeRange = (start, end) => `${start} - ${end}`;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Manage Resources</h1>
          <p className="mt-2 text-gray-600">View all resource bookings and manage requests</p>
        </div>

        {/* Action Error */}
        {actionError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{actionError}</p>
            <button
              onClick={() => setActionError(null)}
              className="mt-2 text-sm text-red-600 hover:text-red-800"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filters */}
        <BookingFilters
          onFilterChange={handleFilterChange}
          currentFilters={filters}
          resources={resources}
        />

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={refresh}
              className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Bookings Table */}
        {!loading && !error && (
          <>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Resource
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Purpose
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Admin note
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          #{booking.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {booking.userName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>{booking.resourceName}</div>
                          <div className="text-xs text-gray-500">{booking.resourceLocation}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>{booking.date}</div>
                          <div className="text-xs text-gray-500">
                            {formatTimeRange(booking.startTime, booking.endTime)}
                          </div>
                          {booking.expectedAttendees && (
                            <div className="text-xs text-gray-500">
                              {booking.expectedAttendees} attendees
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                          <p className="truncate" title={booking.purpose}>
                            {booking.purpose}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <BookingStatusBadge status={booking.status} />
                          {booking.status === 'REJECTED' && booking.rejectionReason && (
                            <p className="mt-1 text-xs text-red-600 max-w-xs truncate">
                              {booking.rejectionReason}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                          {booking.adminMessage ? (
                            <p className="text-xs line-clamp-3" title={booking.adminMessage}>
                              {booking.adminMessage}
                            </p>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex flex-wrap gap-2">
                            {booking.status === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => handleApprove(booking.id)}
                                  disabled={processingId === booking.id}
                                  className={`px-3 py-1 rounded text-sm ${
                                    processingId === booking.id
                                      ? 'bg-green-200 text-green-700 cursor-not-allowed'
                                      : 'bg-green-600 text-white hover:bg-green-700'
                                  }`}
                                >
                                  {processingId === booking.id ? 'Processing...' : 'Approve'}
                                </button>
                                <button
                                  onClick={() => handleRejectClick(booking)}
                                  disabled={processingId === booking.id}
                                  className="px-3 py-1 rounded text-sm bg-red-600 text-white hover:bg-red-700"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            
                            {(booking.status === 'PENDING' || booking.status === 'APPROVED') && (
                              <button
                                type="button"
                                onClick={() => setReplyBooking(booking)}
                                className="px-3 py-1 rounded text-sm bg-indigo-600 text-white hover:bg-indigo-700"
                              >
                                Reply
                              </button>
                            )}

                            {/* Edit Button - Available for all bookings */}
                            <button
                              onClick={() => setEditingBooking(booking)}
                              className="px-3 py-1 rounded text-sm bg-blue-600 text-white hover:bg-blue-700"
                            >
                              Edit
                            </button>

                            {/* Delete Button - Available for all bookings */}
                            <button
                              onClick={() => handleDelete(booking.id)}
                              disabled={deletingId === booking.id}
                              className={`px-3 py-1 rounded text-sm ${
                                deletingId === booking.id
                                  ? 'bg-red-200 text-red-700 cursor-not-allowed'
                                  : 'bg-red-600 text-white hover:bg-red-700'
                              }`}
                            >
                              {deletingId === booking.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Empty State */}
              {bookings.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No bookings found matching your filters</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-8 space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 0}
                  className={`px-4 py-2 rounded-md ${
                    page === 0
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Previous
                </button>
                <span className="text-gray-700">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages - 1}
                  className={`px-4 py-2 rounded-md ${
                    page >= totalPages - 1
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Reject Modal */}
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

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="sticky top-0 bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Edit Booking</h2>
              <button
                onClick={() => setEditingBooking(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Booking ID</label>
                  <input type="text" value={`#${editingBooking.id}`} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">User</label>
                  <input type="text" value={editingBooking.userName} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Resource</label>
                  <input type="text" value={editingBooking.resourceName} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date</label>
                  <input type="text" value={editingBooking.date} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Time</label>
                  <input type="text" value={editingBooking.startTime} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Time</label>
                  <input type="text" value={editingBooking.endTime} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Purpose</label>
                  <textarea value={editingBooking.purpose} disabled rows="2" className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <input type="text" value={editingBooking.status} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Expected Attendees</label>
                  <input type="text" value={editingBooking.expectedAttendees || '—'} disabled className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
                <button
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingsPage;
