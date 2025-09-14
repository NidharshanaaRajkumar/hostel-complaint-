import React from 'react';
import { Calendar, Clock, CheckCircle, X, Phone } from 'lucide-react';

interface LeaveListProps {
  leaves: any[];
}

const LeaveList: React.FC<LeaveListProps> = ({ leaves }) => {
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

  if (leaves.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No leave applications submitted yet.</p>
        <p className="text-sm text-gray-500 mt-2">Your leave requests will appear here.</p>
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
                    <Calendar className="w-4 h-4 mr-1" />
                    {calculateDuration(leave.startDate, leave.endDate)} day(s)
                  </span>
                  <span>
                    Applied: {new Date(leave.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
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
                <p className="text-gray-600 text-sm leading-relaxed">{leave.reason}</p>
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

              {leave.wardenNotes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Warden Notes</p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{leave.wardenNotes}</p>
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
    </div>
  );
};

export default LeaveList;