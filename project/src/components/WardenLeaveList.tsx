import React, { useState } from 'react';
import { wardenAPI } from '../services/api';
import { Calendar, Clock, CheckCircle, X, User, Phone, Edit3 } from 'lucide-react';

interface WardenLeaveListProps {
  leaves: any[];
  onUpdate: (updatedLeave: any) => void;
}

const WardenLeaveList: React.FC<WardenLeaveListProps> = ({ leaves, onUpdate }) => {
  const [editingLeave, setEditingLeave] = useState<any>(null);
  const [updateData, setUpdateData] = useState({
    status: '',
    wardenNotes: ''
  });
  const [loading, setLoading] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <X className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const calculateDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleEdit = (leave: any) => {
    setEditingLeave(leave);
    setUpdateData({
      status: leave.status,
      wardenNotes: leave.wardenNotes || ''
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await wardenAPI.updateLeave(
        editingLeave._id || editingLeave.id,
        updateData
      );
      onUpdate(response.data);
      setEditingLeave(null);
    } catch (error) {
      console.error('Failed to update leave:', error);
    } finally {
      setLoading(false);
    }
  };

  if (leaves.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No leave applications to review.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {leaves.map((leave) => (
        <div key={leave._id || leave.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{leave.leaveType}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(leave.status)}`}>
                    <span className="flex items-center space-x-1">
                      {getStatusIcon(leave.status)}
                      <span>{leave.status}</span>
                    </span>
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    {leave.studentId?.name || leave.studentName || 'Unknown'}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {calculateDuration(leave.startDate, leave.endDate)} day(s)
                  </span>
                  <span>
                    Applied: {new Date(leave.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleEdit(leave)}
                className="text-green-600 hover:text-green-700 transition-colors duration-300"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Start Date</p>
                  <p className="text-sm text-gray-600">{new Date(leave.startDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">End Date</p>
                  <p className="text-sm text-gray-600">{new Date(leave.endDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Reason</p>
                <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded">{leave.reason}</p>
              </div>

              {leave.emergencyContact && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Emergency Contact</p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Phone className="w-4 h-4 mr-1" />
                    {leave.emergencyContact}
                  </p>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Student Details</p>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Email: {leave.studentId?.email || leave.studentEmail || 'N/A'}</p>
                  <p>Room: {leave.studentId?.roomNumber || 'N/A'}</p>
                </div>
              </div>

              {leave.wardenNotes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Warden Notes</p>
                  <p className="text-sm text-gray-600 bg-green-50 p-3 rounded border border-green-200">{leave.wardenNotes}</p>
                </div>
              )}

              {leave.approvedAt && (
                <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
                  ✅ Approved on {new Date(leave.approvedAt).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Update Modal */}
      {editingLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Review Leave Application</h2>
              <button
                onClick={() => setEditingLeave(null)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Decision</label>
                <select
                  value={updateData.status}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Warden Notes</label>
                <textarea
                  rows={3}
                  value={updateData.wardenNotes}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, wardenNotes: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Add notes about your decision..."
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingLeave(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300 disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardenLeaveList;