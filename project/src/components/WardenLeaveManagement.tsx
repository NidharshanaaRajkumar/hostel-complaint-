import React, { useEffect, useState } from 'react';
import { wardenAPI } from '../services/api';

const WardenLeaveManagement: React.FC = () => {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const response = await wardenAPI.getLeaves();
        setLeaves(response.data);
      } catch (err: any) {
        setError('Failed to fetch leave applications');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaves();
  }, []);

  if (loading) return <div>Loading leave applications...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Leave Applications</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Student</th>
              <th className="px-4 py-2 border">Type</th>
              <th className="px-4 py-2 border">Start</th>
              <th className="px-4 py-2 border">End</th>
              <th className="px-4 py-2 border">Reason</th>
              <th className="px-4 py-2 border">Emergency Contact</th>
              <th className="px-4 py-2 border">Letter</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave, idx) => (
              <tr key={idx} className="border-t">
                <td className="px-4 py-2 border">{leave.studentName || leave.studentId}</td>
                <td className="px-4 py-2 border">{leave.leaveType}</td>
                <td className="px-4 py-2 border">{leave.startDate}</td>
                <td className="px-4 py-2 border">{leave.endDate}</td>
                <td className="px-4 py-2 border">{leave.reason}</td>
                <td className="px-4 py-2 border">{leave.emergencyContact}</td>
                <td className="px-4 py-2 border">
                  {leave.leaveLetterUrl ? (
                    <a href={leave.leaveLetterUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>
                  ) : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WardenLeaveManagement;
