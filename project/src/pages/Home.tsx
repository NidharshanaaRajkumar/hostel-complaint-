import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, Shield } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen relative"
      style={{
        backgroundImage: `url('https://architra.wordpress.com/wp-content/uploads/2013/06/c.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay for readability */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'rgba(44, 62, 80, 0.7)',
          zIndex: 1,
        }}
      />
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="text-center text-white mb-16">
          <Building2 className="w-16 h-16 mx-auto mb-4" />
          <h1 className="text-5xl font-bold mb-4">Hostel Management System</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Streamlined complaint management and leave applications for a better hostel experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Student Portal */}
          <div className="bg-white rounded-xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-300">
            <div className="text-center">
              <Users className="w-16 h-16 text-blue-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Student Portal</h2>
              <p className="text-gray-600 mb-8">
                Submit complaints, apply for leaves, and track your requests in real-time
              </p>
              <div className="space-y-4">
                <button
                  onClick={() => navigate('/student/login')}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-300"
                >
                  Student Login
                </button>
                <button
                  onClick={() => navigate('/student/register')}
                  className="w-full border-2 border-blue-600 text-blue-600 py-3 px-6 rounded-lg font-semibold hover:bg-blue-50 transition-colors duration-300"
                >
                  Student Register
                </button>
              </div>
            </div>
          </div>

          {/* Warden Portal */}
          <div className="bg-white rounded-xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-300">
            <div className="text-center">
              <Shield className="w-16 h-16 text-green-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Warden Portal</h2>
              <p className="text-gray-600 mb-8">
                Manage complaints, approve leave requests, and oversee hostel operations
              </p>
              <div className="space-y-4">
                <button
                  onClick={() => navigate('/warden/login')}
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors duration-300"
                >
                  Warden Login
                </button>
                <div className="text-sm text-gray-500 mt-4">
      
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center text-white">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div>
              <h3 className="text-xl font-semibold mb-2">Real-time Updates</h3>
              <p className="opacity-80">Get instant notifications on request status changes</p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Easy Management</h3>
              <p className="opacity-80">Simple interface for both students and wardens</p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Secure & Reliable</h3>
              <p className="opacity-80">Your data is protected with modern security practices</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;