import React from 'react';
import { Calendar, MapPin, AlertCircle, Clock, CheckCircle, X } from 'lucide-react';

interface ComplaintListProps {
  complaints: any[];
}

const ComplaintList: React.FC<ComplaintListProps> = ({ complaints }) => {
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
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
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

  if (complaints.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No complaints submitted yet.</p>
        <p className="text-sm text-gray-500 mt-2">Your maintenance requests will appear here.</p>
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
                  <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(complaint.status)}`}>
                    <span className="flex items-center space-x-1">
                      {getStatusIcon(complaint.status)}
                      <span>{complaint.status}</span>
                    </span>
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    Room {complaint.roomNumber}
                  </span>
                  <span className={`font-medium ${getPriorityColor(complaint.priority)}`}>
                    {complaint.priority} Priority
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(complaint.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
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
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{complaint.wardenNotes}</p>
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

              {complaint.resolvedAt && (
                <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
                  ✅ Resolved on {new Date(complaint.resolvedAt).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ComplaintList;