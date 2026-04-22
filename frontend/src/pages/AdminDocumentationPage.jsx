import React, { useState } from 'react';
import { 
  FileText, 
  Users, 
  Calendar, 
  Ticket, 
  Box,
  Download,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import apiClient from '../config/axiosConfig';

const AdminDocumentationPage = () => {
  const [downloading, setDownloading] = useState(null);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const reports = [
    {
      id: 'users',
      title: 'System User Directory',
      description: 'Export a complete list of all registered users, including their roles and current account status.',
      icon: Users,
      color: 'from-blue-500 to-indigo-600',
      bgLight: 'bg-blue-50',
      iconColor: 'text-blue-500',
      endpoint: '/documentation/users/export',
      filename: 'users_directory.csv'
    },
    {
      id: 'resources',
      title: 'Asset & Resource Inventory',
      description: 'Download the full inventory of campus resources, including status, capacity, and financial details.',
      icon: Box,
      color: 'from-emerald-500 to-teal-600',
      bgLight: 'bg-emerald-50',
      iconColor: 'text-emerald-500',
      endpoint: '/documentation/resources/export',
      filename: 'resources_inventory.csv'
    },
    {
      id: 'bookings',
      title: 'Booking History Log',
      description: 'Generate a comprehensive report of all campus resource bookings, including user details and times.',
      icon: Calendar,
      color: 'from-violet-500 to-purple-600',
      bgLight: 'bg-violet-50',
      iconColor: 'text-violet-500',
      endpoint: '/documentation/bookings/export',
      filename: 'bookings_history.csv'
    },
    {
      id: 'tickets',
      title: 'Support Ticket Summary',
      description: 'Export all maintenance and support tickets along with their priorities, categories, and resolution statuses.',
      icon: Ticket,
      color: 'from-amber-500 to-orange-600',
      bgLight: 'bg-amber-50',
      iconColor: 'text-amber-500',
      endpoint: '/documentation/tickets/export',
      filename: 'support_tickets.csv'
    }
  ];

  const handleDownload = async (report) => {
    try {
      setDownloading(report.id);
      setError(null);
      setSuccess(null);

      const response = await apiClient.get(report.endpoint, {
        responseType: 'blob'
      });

      // Extract filename from header if possible, else use default
      let downloadFilename = report.filename;
      const contentDisposition = response.headers['content-disposition'];
      if (contentDisposition && contentDisposition.indexOf('attachment') !== -1) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(contentDisposition);
        if (matches != null && matches[1]) { 
          downloadFilename = matches[1].replace(/['"]/g, '');
        }
      }

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', downloadFilename);
      
      // Append to html link element page
      document.body.appendChild(link);
      
      // Start download
      link.click();
      
      // Clean up and remove the link
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setSuccess(`Successfully downloaded ${report.title}`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
      
    } catch (err) {
      console.error('Download failed:', err);
      setError(`Failed to download ${report.title}. Please try again.`);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
            <FileText size={22} />
          </div>
          Documentation & Reports
        </h1>
        <p className="mt-2 text-slate-600 max-w-2xl">
          Download essential system documentation and comprehensive data reports. These exports are available in CSV format for easy integration with spreadsheet software.
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
          <AlertCircle size={20} className="text-red-500" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
          <CheckCircle2 size={20} className="text-emerald-500" />
          <span className="font-medium">{success}</span>
        </div>
      )}

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {reports.map((report) => {
          const Icon = report.icon;
          const isDownloading = downloading === report.id;
          
          return (
            <div 
              key={report.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col h-full"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-inner ${report.bgLight}`}>
                  <Icon size={24} className={report.iconColor} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {report.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {report.description}
                  </p>
                </div>
              </div>
              
              <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                  CSV Export
                </span>
                <button
                  onClick={() => handleDownload(report)}
                  disabled={isDownloading}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200
                    ${isDownloading 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                      : `bg-gradient-to-r ${report.color} text-white hover:shadow-lg hover:-translate-y-0.5`
                    }
                  `}
                >
                  {isDownloading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      Download
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDocumentationPage;
