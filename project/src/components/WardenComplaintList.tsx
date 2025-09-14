import React, { useState } from 'react';
import { wardenAPI } from '../services/api';
import { Calendar, MapPin, AlertCircle, Clock, CheckCircle, X, User, Edit3 } from 'lucide-react';

interface WardenComplaintListProps {
  complaints: any[];
  onUpdate: (updatedComplaint: any) => void;
}

const WardenComplaintList: React.FC<WardenComplaintListProps> = ({ complaints, onUpdate }) => {
  const [editingComplaint, setEditingComplaint] = useState<any>(null);
  const [updateData, setUpdateData] = useState({
    status: '',
    assignedTo: '',
    wardenNotes: ''
  });
  const [loading, setLoading] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'in progress': return <AlertCircle className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <X className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const handleEdit = (complaint: any) => {
    setEditingComplaint(complaint);
    setUpdateData({
      status: complaint.status,
      assignedTo: complaint.assignedTo || '',
      wardenNotes: complaint.wardenNotes || ''
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await wardenAPI.updateComplaint(
        editingComplaint._id || editingComplaint.id,
        updateData
      );
      onUpdate(response.data);
      setEditingComplaint(null);
    } catch (error) {
      console.error('Failed to update complaint:', error);
    } finally {
      setLoading(false);
    }
  };

  if (complaints.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No complaints to manage.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {complaints.map((complaint) => (
        <div key={complaint._id || complaint.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    #{complaint.complaintId || complaint.referenceNumber || complaint._id || complaint.id}
                  </span>
                  <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(complaint.status)}`}>
                    <span className="flex items-center space-x-1">
                      {getStatusIcon(complaint.status)}
                      <span>{complaint.status}</span>
                    </span>
                  </span>
                  <span className={`px-2 py-1 text-xs rounded border ${getPriorityColor(complaint.priority)}`}>
                    {complaint.priority} Priority
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    {complaint.studentId?.name || complaint.studentName || 'Unknown'}
                  </span>
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    Room {complaint.roomNumber}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(complaint.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleEdit(complaint)}
                className="text-blue-600 hover:text-blue-700 transition-colors duration-300"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Category</p>
                <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                  {complaint.category}
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Description</p>
                <p className="text-gray-600 text-sm leading-relaxed">{complaint.description}</p>
              </div>

              {complaint.assignedTo && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Assigned To</p>
                  <p className="text-sm text-gray-600">{complaint.assignedTo}</p>
                </div>
              )}

              {complaint.wardenNotes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Warden Notes</p>
                  <p className="text-sm text-gray-600 bg-green-50 p-3 rounded border border-green-200">{complaint.wardenNotes}</p>
                </div>
              )}

              {complaint.images && complaint.images.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Images</p>
                  <div className="flex space-x-2">
                    {complaint.images.map((image: string, index: number) => (
                      <img
                        key={index}
                        src={`http://localhost:5000/uploads/${image}`}
                        alt={`Complaint ${index + 1}`}
                        className="w-16 h-16 object-cover rounded border border-gray-200"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Update Modal */}
      {editingComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Update Complaint</h2>
              <button
                onClick={() => setEditingComplaint(null)}
                className="text-gray-500 hover:text-gray-700 transition-colors duration-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={updateData.status}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Assigned To</label>
                <input
                  type="text"
                  value={updateData.assignedTo}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, assignedTo: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Technician name..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Warden Notes</label>
                <textarea
                  rows={3}
                  value={updateData.wardenNotes}
                  onChange={(e) => setUpdateData(prev => ({ ...prev, wardenNotes: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Add notes about the complaint resolution..."
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingComplaint(null)}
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

export default WardenComplaintList;