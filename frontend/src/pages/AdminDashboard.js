import React, { useState, useEffect } from 'react';
import { resourceService, userService } from '../services/api';
import { 
  Users, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  Ban,
  Loader2,
  TrendingUp,
  Activity,
  UserPlus,
  Search,
  Shield,
  Wrench,
  School,
  FlaskConical,
  UsersRound,
  Monitor,
  BarChart3
} from 'lucide-react';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState({
    totalResources: 0,
    activeResources: 0,
    outOfServiceResources: 0,
    lectureHalls: 0,
    labs: 0,
    meetingRooms: 0,
    equipmentCount: 0
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingUser, setUpdatingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, usersRes] = await Promise.all([
        resourceService.getAnalytics(),
        userService.getAll()
      ]);
      
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUser(userId);
    try {
      await userService.updateRole(userId, newRole);
      fetchData();
    } catch (err) {
      setError('Failed to update role');
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleDeactivate = async (userId) => {
    if (window.confirm('Deactivate this user?')) {
      try {
        await userService.deactivate(userId);
        fetchData();
      } catch (err) {
        setError('Failed to deactivate user');
      }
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[600px]">
        <Loader2 size={40} className="text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-end justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Overview</h1>
          <p className="text-slate-500 mt-1 text-sm">System statistics and active metrics.</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-medium border border-indigo-100">
          <BarChart3 size={16} />
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-50 text-red-700 p-4 rounded-xl border border-red-200">
          <AlertCircle size={20} />
          <span className="font-medium text-sm flex-1">{error}</span>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-800 text-xs font-semibold">Dismiss</button>
        </div>
      )}

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Resources */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Building2 size={24} className="text-white" />
            </div>
            <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2.5 py-1 rounded-full text-xs font-bold">
              <TrendingUp size={12} />
              <span>+12%</span>
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Resources</p>
          <p className="text-3xl font-black text-slate-800 tracking-tight">{analytics.totalResources}</p>
        </div>

        {/* Active Resources */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <CheckCircle2 size={24} className="text-white" />
            </div>
            <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2.5 py-1 rounded-full text-xs font-bold">
              <Activity size={12} />
              <span>Active</span>
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Active Resources</p>
          <p className="text-3xl font-black text-slate-800 tracking-tight">{analytics.activeResources}</p>
        </div>

        {/* Out of Service */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <AlertCircle size={24} className="text-white" />
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Out of Service</p>
          <p className="text-3xl font-black text-slate-800 tracking-tight">{analytics.outOfServiceResources}</p>
        </div>

        {/* Total Users */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Users size={24} className="text-white" />
            </div>
            <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-2.5 py-1 rounded-full text-xs font-bold">
              <UserPlus size={12} />
              <span>{users.length}</span>
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Users</p>
          <p className="text-3xl font-black text-slate-800 tracking-tight">{users.length}</p>
        </div>
      </div>

      {/* Resource Breakdown */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800">Resource Breakdown</h2>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-4 p-4 rounded-xl border border-blue-100 bg-blue-50/50">
            <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center text-white"><School size={18} /></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Lecture Halls</p>
              <p className="text-xl font-bold text-slate-800">{analytics.lectureHalls || 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl border border-pink-100 bg-pink-50/50">
            <div className="w-10 h-10 rounded-lg bg-pink-500 flex items-center justify-center text-white"><FlaskConical size={18} /></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Laboratories</p>
              <p className="text-xl font-bold text-slate-800">{analytics.labs || 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl border border-green-100 bg-green-50/50">
            <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center text-white"><UsersRound size={18} /></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Meeting Rooms</p>
              <p className="text-xl font-bold text-slate-800">{analytics.meetingRooms || 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl border border-amber-100 bg-amber-50/50">
            <div className="w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center text-white"><Monitor size={18} /></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Equipment</p>
              <p className="text-xl font-bold text-slate-800">{analytics.equipmentCount || 0}</p>
            </div>
          </div>
        </div>
      </div>

      
    </div>
  );
};

export default AdminDashboard;
