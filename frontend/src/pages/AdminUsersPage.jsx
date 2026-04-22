import React, { useState, useEffect, useCallback } from 'react';
import userService from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Search, 
  Shield, 
  Wrench, 
  ChevronDown, 
  Ban, 
  CheckCircle2, 
  Trash2,
  Loader2,
  UserCheck,
  UserX,
  Edit2
} from 'lucide-react';

const EditUserModal = ({ isOpen, onClose, user, onUserUpdated }) => {
  const [formData, setFormData] = useState({ name: '', email: '', role: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({ name: user.name || '', email: user.email || '', role: user.role || '' });
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.role) {
      alert("All fields are required");
      return;
    }

    setLoading(true);
    try {
      await userService.updateUserDetails(user.id, formData);
      onUserUpdated?.();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update user details');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-1">Edit User Details</h3>
          <p className="text-sm text-slate-500 mb-6">
            Change details and role for <span className="font-bold text-slate-700">{user?.name}</span>.
          </p>

          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 font-medium py-2.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              placeholder="John Doe"
            />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 font-medium py-2.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              placeholder="john@example.com"
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Select Role
            </label>
            <div className="relative">
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 font-medium py-3 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              >
                <option value="USER">User</option>
                <option value="TECHNICIAN">Technician</option>
                <option value="ADMIN">Admin</option>
              </select>
              <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`px-5 py-2.5 text-sm font-bold text-white rounded-xl transition-colors ${
                loading
                  ? 'bg-violet-400 cursor-not-allowed'
                  : 'bg-violet-600 hover:bg-violet-700 shadow-lg shadow-violet-500/30'
              }`}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', enabled: '' });
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [updatingUser, setUpdatingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleModalUser, setRoleModalUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const enabledFilter = filters.enabled === '' ? null : filters.enabled === 'true';
      const data = await userService.getAllUsers(
        { role: filters.role, enabled: enabledFilter },
        page,
        50 // Load more at once for the dashboard view
      );
      setUsers(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUser(userId);
    try {
      await userService.updateUserRole(userId, newRole);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleStatusToggle = async (user) => {
    if (user.id === currentUser?.id) {
      alert('You cannot disable your own account');
      return;
    }
    setUpdatingUser(user.id);
    try {
      await userService.updateUserStatus(user.id, !user.enabled);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleDelete = async (user) => {
    if (user.id === currentUser?.id) {
      alert('You cannot delete your own account');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete ${user.name}? This cannot be undone.`)) {
      return;
    }
    setUpdatingUser(user.id);
    try {
      await userService.deleteUser(user.id);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setUpdatingUser(null);
    }
  };

  const getRoleConfig = (role) => {
    switch (role) {
      case 'ADMIN':
        return {
          color: '#8b5cf6',
          bgColor: 'rgba(139, 92, 246, 0.1)',
          borderColor: 'rgba(139, 92, 246, 0.2)',
          icon: Shield,
          label: 'Administrator'
        };
      case 'TECHNICIAN':
        return {
          color: '#06b6d4',
          bgColor: 'rgba(6, 182, 212, 0.1)',
          borderColor: 'rgba(6, 182, 212, 0.2)',
          icon: Wrench,
          label: 'Technician'
        };
      default:
        return {
          color: '#22c55e',
          bgColor: 'rgba(34, 197, 94, 0.1)',
          borderColor: 'rgba(34, 197, 94, 0.2)',
          icon: Users,
          label: 'User'
        };
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-200 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20 text-white">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">User Management</h1>
            <p className="text-slate-500 mt-1 text-sm">View, edit roles, and manage access for all users.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="USER">Users</option>
            <option value="ADMIN">Admins</option>
            <option value="TECHNICIAN">Technicians</option>
          </select>

          <select
            value={filters.enabled}
            onChange={(e) => setFilters({ ...filters, enabled: e.target.value })}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Disabled</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[500px]">
        
        {/* Search Bar */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200 transition-all w-full max-w-md shadow-sm">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder:text-slate-400"
            />
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
            {filteredUsers.length} Users
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
              <Loader2 size={40} className="text-violet-500 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Loading users...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User Profile</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Account Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Last Login</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.map((user) => {
                  const roleConfig = getRoleConfig(user.role);
                  const isBusy = updatingUser === user.id;
                  
                  return (
                    <tr key={user.id} className={`hover:bg-slate-50/80 transition-colors group ${isBusy ? 'opacity-50 pointer-events-none' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-sm"
                               style={{ background: `linear-gradient(135deg, ${roleConfig.color} 0%, ${roleConfig.color}dd 100%)` }}>
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                              {user.name}
                              {user.id === currentUser?.id && (
                                <span className="bg-slate-100 text-slate-500 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-slate-200">You</span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span 
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold"
                          style={{
                            background: roleConfig.bgColor,
                            color: roleConfig.color,
                            border: `1px solid ${roleConfig.borderColor}`
                          }}
                        >
                          {roleConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                          user.enabled 
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}>
                          {user.enabled ? <CheckCircle2 size={14} className="text-emerald-500"/> : <Ban size={14} className="text-slate-400"/>}
                          {user.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-600 font-medium">
                          {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Never'}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {user.id !== currentUser?.id && (
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            {/* Edit Role */}
                            <button
                              onClick={() => setRoleModalUser(user)}
                              className="p-2 rounded-lg border border-violet-200 bg-violet-50 text-violet-600 hover:bg-violet-100 hover:border-violet-300 transition-colors"
                              title="Edit Role"
                            >
                              <Edit2 size={16} />
                            </button>
                            
                            {/* Toggle Status */}
                            <button
                              onClick={() => handleStatusToggle(user)}
                              className={`p-2 rounded-lg border transition-colors ${
                                user.enabled 
                                  ? 'bg-amber-50 border-amber-200 text-amber-600 hover:bg-amber-100 hover:border-amber-300'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-300'
                              }`}
                              title={user.enabled ? "Disable User" : "Enable User"}
                            >
                              {user.enabled ? <UserX size={16} /> : <UserCheck size={16} />}
                            </button>
                            
                            {/* Delete */}
                            <button
                              onClick={() => handleDelete(user)}
                              className="p-2 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:border-red-300 transition-colors"
                              title="Permanently Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && !loading && (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <Search size={32} className="mb-3 opacity-20" />
                        <p className="text-sm font-medium text-slate-500">No users found matching your criteria</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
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
      <EditUserModal
        isOpen={!!roleModalUser}
        onClose={() => setRoleModalUser(null)}
        user={roleModalUser}
        onUserUpdated={fetchUsers}
      />
    </div>
  );
};

export default AdminUsersPage;
