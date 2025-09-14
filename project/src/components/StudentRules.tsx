import React from 'react';
import { Shield, Clock, Users, Zap, Wifi, Car } from 'lucide-react';

function StudentRules() {
  const ruleCategories = [
    {
      title: 'General Conduct',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      rules: [
        'Maintain discipline and decorum within the hostel premises at all times',
        'Respect fellow residents, staff members, and hostel property',
        'No smoking, drinking, or substance abuse is permitted within the hostel',
        'Loud music or noise that disturbs others is strictly prohibited',
        'Students must carry their ID cards at all times within the hostel'
      ]
    },
    {
      title: 'Timing Regulations',
      icon: Clock,
      color: 'bg-green-100 text-green-600',
      rules: [
        'Hostel gates close at 10:30 PM on weekdays and 11:00 PM on weekends',
        'Late entry requires prior permission from the warden',
        'Mess timings: Breakfast (7:30-9:30 AM), Lunch (12:00-2:00 PM), Dinner (7:00-9:00 PM)',
        'Common room facilities are available until 10:00 PM',
        'Study hours are from 7:00 PM to 10:00 PM (noise restrictions apply)'
      ]
    },
    {
      title: 'Room & Maintenance',
      icon: Shield,
      color: 'bg-purple-100 text-purple-600',
      rules: [
        'Keep your room clean and well-maintained at all times',
        'Report any damages or maintenance issues immediately',
        'Room inspection will be conducted periodically by hostel staff',
        'Personal belongings should be kept secure; hostel is not responsible for theft',
        'No alterations to room fixtures or furniture without permission'
      ]
    },
    {
      title: 'Utilities & Internet',
      icon: Wifi,
      color: 'bg-orange-100 text-orange-600',
      rules: [
        'Wi-Fi usage is monitored; inappropriate content access is prohibited',
        'Power consumption should be reasonable; avoid overloading electrical points',
        'Report internet connectivity issues through the proper channels',
        'Personal routers or network devices require prior approval',
        'Electricity wastage (lights, fans on when not present) will incur penalties'
      ]
    },
    {
      title: 'Security Guidelines',
      icon: Zap,
      color: 'bg-red-100 text-red-600',
      rules: [
        'Do not share room keys or access cards with unauthorized persons',
        'Lock your room when leaving, even for short periods',
        'Report suspicious activities or unknown persons to security immediately',
        'Emergency contact numbers should be accessible to hostel administration',
        'CCTV cameras are installed for security purposes in common areas'
      ]
    },
    {
      title: 'Visitor & Vehicle Policy',
      icon: Car,
      color: 'bg-teal-100 text-teal-600',
      rules: [
        'Visitors must be registered at the main gate with proper identification',
        'Visitor hours: 10:00 AM to 8:00 PM (weekdays), 10:00 AM to 9:00 PM (weekends)',
        'Overnight stays by visitors are not permitted without special permission',
        'Vehicle parking is available in designated areas only',
        'Two-wheelers and bicycles must be parked in the designated parking zone'
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Hostel Rules & Regulations</h1>
        <p className="text-gray-600 mt-2">
          Please read and follow all hostel regulations to ensure a harmonious living environment for everyone.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {ruleCategories.map((category, index) => (
          <div key={index} className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${category.color} mr-4`}>
                  <category.icon className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{category.title}</h2>
              </div>
            </div>
            <div className="p-6">
              <ul className="space-y-3">
                {category.rules.map((rule, ruleIndex) => (
                  <li key={ruleIndex} className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="text-gray-700 text-sm leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Shield className="h-6 w-6 text-yellow-600" />
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-semibold text-yellow-800">Important Notice</h3>
            <p className="mt-2 text-yellow-700">
              Violation of any hostel rules may result in disciplinary action including warnings, fines, 
              or in severe cases, termination of hostel accommodation. For any clarifications or concerns 
              regarding these rules, please contact the hostel warden or administration office.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentRules;
