import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { wardenAPI } from '../services/api';
import WardenComplaintList from '../components/WardenComplaintList';
import WardenLeaveList from '../components/WardenLeaveList';
import DashboardHeader from '../components/DashboardHeader';
import { FileText, Calendar, Users, Home, Clock } from 'lucide-react';

const WardenDashboard: React.FC = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState<'overview' | 'complaints' | 'leaves'>('overview');
  const [complaints, setComplaints] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('newComplaint', (newComplaint) => {
        setComplaints(prev => [newComplaint, ...prev]);
      });

      socket.on('newLeave', (newLeave) => {
        setLeaves(prev => [newLeave, ...prev]);
      });

      return () => {
        socket.off('newComplaint');
        socket.off('newLeave');
      };
    }
  }, [socket]);

  const loadData = async () => {
    try {
      const [complaintsRes, leavesRes] = await Promise.all([
        wardenAPI.getComplaints(),
        wardenAPI.getLeaves() // <-- This fetches leave data from the database
      ]);
      setComplaints(complaintsRes.data);
      setLeaves(leavesRes.data); // <-- This sets the leave data for display
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintUpdate = (updatedComplaint: any) => {
    setComplaints(prev => prev.map(c => 
      (c._id || c.id) === (updatedComplaint._id || updatedComplaint.id) ? updatedComplaint : c
    ));
  };

  const handleLeaveUpdate = (updatedLeave: any) => {
    setLeaves(prev => prev.map(l => 
      (l._id || l.id) === (updatedLeave._id || updatedLeave.id) ? updatedLeave : l
    ));
  };

  const stats = {
    totalComplaints: complaints.length,
    pendingComplaints: complaints.filter(c => c.status === 'Pending').length,
    resolvedComplaints: complaints.filter(c => c.status === 'Resolved').length,
    totalLeaves: leaves.length,
    pendingLeaves: leaves.filter(l => l.status === 'Pending').length,
    approvedLeaves: leaves.filter(l => l.status === 'Approved').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <DashboardHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white mb-8">
          <h1 className="text-2xl font-bold">Welcome, {user?.name}!</h1>
          <p className="opacity-90">Warden Dashboard | Manage hostel complaints and leave applications</p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-8">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Home className="w-5 h-5 inline mr-2" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('complaints')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'complaints'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText className="w-5 h-5 inline mr-2" />
              Complaints ({stats.totalComplaints})
            </button>
            <button
              onClick={() => setActiveTab('leaves')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'leaves'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Calendar className="w-5 h-5 inline mr-2" />
              Leave Applications ({stats.totalLeaves})
            </button>
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Complaints</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalComplaints}</p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Complaints</p>
                    <p className="text-2xl font-bold text-orange-600">{stats.pendingComplaints}</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Resolved Complaints</p>
                    <p className="text-2xl font-bold text-green-600">{stats.resolvedComplaints}</p>
                  </div>
                  <FileText className="w-8 h-8 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Leave Applications</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalLeaves}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-purple-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Leave Applications</p>
                    <p className="text-2xl font-bold text-orange-600">{stats.pendingLeaves}</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Approved Leaves</p>
                    <p className="text-2xl font-bold text-green-600">{stats.approvedLeaves}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </div>

            {/* Priority Items */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-red-600" />
                  High Priority Complaints
                </h3>
                {complaints.filter(c => c.priority === 'High' && c.status === 'Pending').length === 0 ? (
                  <p className="text-gray-500">No high priority complaints pending</p>
                ) : (
                  <div className="space-y-3">
                    {complaints
                      .filter(c => c.priority === 'High' && c.status === 'Pending')
                      .slice(0, 3)
                      .map((complaint) => (
                      <div key={complaint._id || complaint.id} className="border-l-4 border-red-400 pl-4">
                        <p className="font-medium text-gray-900">{complaint.title}</p>
                        <p className="text-sm text-gray-600">
                          Room {complaint.roomNumber} • {complaint.category}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-orange-600" />
                  Recent Leave Applications
                </h3>
                {leaves.filter(l => l.status === 'Pending').length === 0 ? (
                  <p className="text-gray-500">No pending leave applications</p>
                ) : (
                  <div className="space-y-3">
                    {leaves
                      .filter(l => l.status === 'Pending')
                      .slice(0, 3)
                      .map((leave) => (
                      <div key={leave._id || leave.id} className="border-l-4 border-orange-400 pl-4">
                        <p className="font-medium text-gray-900">
                          {leave.studentId?.name || leave.studentName} - {leave.leaveType}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Manage Complaints</h2>
            </div>
            <WardenComplaintList complaints={complaints} onUpdate={handleComplaintUpdate} />
          </div>
        )}

        {/* Leaves Tab */}
        {activeTab === 'leaves' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Manage Leave Applications</h2>
            </div>
            <WardenLeaveList leaves={leaves} onUpdate={handleLeaveUpdate} /> {/* <-- This displays the leave data */}
          </div>
        )}
      </div>
    </div>
  );
};

export default WardenDashboard;