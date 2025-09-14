import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { studentAPI } from '../services/api';
import ComplaintForm from '../components/ComplaintForm';
import LeaveForm from '../components/LeaveForm';
import ComplaintList from '../components/ComplaintList';
import LeaveList from '../components/LeaveList';
import DashboardHeader from '../components/DashboardHeader';
import StudentRules from '../components/StudentRules';
import MessMenu from '../components/MessMenu';
import { Plus, FileText, Calendar, Home, Shield, Utensils } from 'lucide-react';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState<'overview' | 'complaints' | 'leaves' | 'rules' | 'mess'>('overview');
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('complaintUpdated', (updatedComplaint) => {
        setComplaints(prev => prev.map(c => 
          (c._id || c.id) === (updatedComplaint._id || updatedComplaint.id) ? updatedComplaint : c
        ));
      });

      socket.on('leaveUpdated', (updatedLeave) => {
        setLeaves(prev => prev.map(l => 
          (l._id || l.id) === (updatedLeave._id || updatedLeave.id) ? updatedLeave : l
        ));
      });

      return () => {
        socket.off('complaintUpdated');
        socket.off('leaveUpdated');
      };
    }
  }, [socket]);

  const loadData = async () => {
    try {
      const [complaintsRes, leavesRes] = await Promise.all([
        studentAPI.getComplaints(),
        studentAPI.getLeaves() // <-- This fetches leave data from the database
      ]);
      setComplaints(complaintsRes.data);
      setLeaves(leavesRes.data); // <-- This sets the leave data for display
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintSubmit = (newComplaint: any) => {
    setComplaints(prev => [newComplaint, ...prev]);
    setShowComplaintForm(false);
  };

  const handleLeaveSubmit = (newLeave: any) => {
    setLeaves(prev => [newLeave, ...prev]);
    setShowLeaveForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': case 'resolved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'in progress': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const stats = {
    totalComplaints: complaints.length,
    pendingComplaints: complaints.filter(c => c.status === 'Pending').length,
    totalLeaves: leaves.length,
    pendingLeaves: leaves.filter(l => l.status === 'Pending').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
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
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white mb-8">
          <h1 className="text-2xl font-bold">Welcome back, {user?.name}!</h1>
          <p className="opacity-90">Room {user?.roomNumber} | Manage your complaints and leave applications</p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-8">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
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
                  ? 'border-blue-500 text-blue-600'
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
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Calendar className="w-5 h-5 inline mr-2" />
              Leave Applications ({stats.totalLeaves})
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'rules'
                  ? 'border-yellow-500 text-yellow-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Shield className="w-5 h-5 inline mr-2" />
              Rules
            </button>
            <button
              onClick={() => setActiveTab('mess')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'mess'
                  ? 'border-pink-500 text-pink-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Utensils className="w-5 h-5 inline mr-2" />
              Mess Menu
            </button>
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                    <p className="text-2xl font-bold text-yellow-600">{stats.pendingComplaints}</p>
                  </div>
                  <FileText className="w-8 h-8 text-yellow-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Leave Applications</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalLeaves}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Leaves</p>
                    <p className="text-2xl font-bold text-yellow-600">{stats.pendingLeaves}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-yellow-600" />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit New Complaint</h3>
                <p className="text-gray-600 mb-4">Report maintenance issues, facility problems, or other concerns</p>
                <button
                  onClick={() => setShowComplaintForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  New Complaint
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Apply for Leave</h3>
                <p className="text-gray-600 mb-4">Submit leave applications for vacations, emergencies, or other reasons</p>
                <button
                  onClick={() => setShowLeaveForm(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300 flex items-center"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Apply Leave
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Complaints</h3>
                {complaints.length === 0 ? (
                  <p className="text-gray-500">No complaints submitted yet</p>
                ) : (
                  <div className="space-y-3">
                    {complaints.slice(0, 3).map((complaint) => (
                      <div key={complaint._id || complaint.id} className="border-l-4 border-blue-400 pl-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                #{complaint.complaintId || complaint.referenceNumber || complaint._id || complaint.id}
                              </span>
                              <span className="font-medium text-gray-900">{complaint.title}</span>
                            </div>
                            <p className="text-sm text-gray-600">{complaint.category}</p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(complaint.status)}`}>
                            {complaint.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Leave Applications</h3>
                {leaves.length === 0 ? (
                  <p className="text-gray-500">No leave applications submitted yet</p>
                ) : (
                  <div className="space-y-3">
                    {leaves.slice(0, 3).map((leave) => (
                      <div key={leave._id || leave.id} className="border-l-4 border-green-400 pl-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">{leave.leaveType}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(leave.status)}`}>
                            {leave.status}
                          </span>
                        </div>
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
              <h2 className="text-2xl font-bold text-gray-900">My Complaints</h2>
              <button
                onClick={() => setShowComplaintForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                New Complaint
              </button>
            </div>
            <ComplaintList complaints={complaints} />
          </div>
        )}

        {/* Leaves Tab */}
        {activeTab === 'leaves' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">My Leave Applications</h2>
              <button
                onClick={() => setShowLeaveForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300 flex items-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                Apply Leave
              </button>
            </div>
            <LeaveList leaves={leaves} /> {/* <-- This displays the leave data */}
          </div>
        )}

        {/* Mess Menu Tab */}
        {activeTab === 'mess' && (
          <MessMenu />
        )}

        {/* Rules Tab */}
        {activeTab === 'rules' && (
          <StudentRules />
        )}
      </div>

      {/* Modals */}
      {showComplaintForm && (
        <ComplaintForm
          onClose={() => setShowComplaintForm(false)}
          onSubmit={handleComplaintSubmit}
        />
      )}

      {showLeaveForm && (
        <LeaveForm
          onClose={() => setShowLeaveForm(false)}
          onSubmit={handleLeaveSubmit}
        />
      )}
    </div>
  );
};

export default StudentDashboard;