// frontend/src/components/Student/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  BriefcaseIcon, 
  AcademicCapIcon, 
  ChartBarIcon,
  UserCircleIcon 
} from '@heroicons/react/24/outline';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    profileCompleteness: 0,
    matchedInternships: 0,
    applications: 0,
    avgMatchScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch profile data
      const profileResponse = await api.get('/student/profile');
      const profile = profileResponse.data.data;

      // Calculate profile completeness
      let completeness = 0;
      if (profile.profile?.bio) completeness += 20;
      if (profile.skills?.length > 0) completeness += 20;
      if (profile.projects?.length > 0) completeness += 20;
      if (profile.experience?.length > 0) completeness += 20;
      if (profile.certifications?.length > 0) completeness += 20;

      // Fetch matched internships
      const matchesResponse = await api.get(`/matching/match-internships/${user.id}`);
      const matches = matchesResponse.data.matches;

      const avgScore = matches.length > 0
        ? matches.reduce((sum, m) => sum + m.matchScore, 0) / matches.length
        : 0;

      setStats({
        profileCompleteness: completeness,
        matchedInternships: matches.filter(m => m.matchScore >= 60).length,
        applications: 0, // This would come from applications API
        avgMatchScore: Math.round(avgScore)
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user.name}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's your dashboard overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<UserCircleIcon className="h-8 w-8" />}
          title="Profile Completeness"
          value={`${stats.profileCompleteness}%`}
          color="blue"
          link="/student/profile"
        />
        <StatCard
          icon={<BriefcaseIcon className="h-8 w-8" />}
          title="Matched Internships"
          value={stats.matchedInternships}
          color="green"
          link="/student/matches"
        />
        <StatCard
          icon={<AcademicCapIcon className="h-8 w-8" />}
          title="Applications"
          value={stats.applications}
          color="purple"
        />
        <StatCard
          icon={<ChartBarIcon className="h-8 w-8" />}
          title="Avg Match Score"
          value={`${stats.avgMatchScore}%`}
          color="yellow"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/student/profile"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <UserCircleIcon className="h-5 w-5" />
            <span>Update Profile</span>
          </Link>
          <Link
            to="/student/matches"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
          >
            <BriefcaseIcon className="h-5 w-5" />
            <span>View Matches</span>
          </Link>
          <Link
            to="/student/skills"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <AcademicCapIcon className="h-5 w-5" />
            <span>Add Skills</span>
          </Link>
        </div>
      </div>

      {/* Profile Completion Tips */}
      {stats.profileCompleteness < 100 && (
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-900 mb-2">
            Complete Your Profile
          </h3>
          <p className="text-yellow-700 mb-4">
            A complete profile increases your match scores with internships!
          </p>
          <div className="space-y-2">
            {!stats.profileCompleteness >= 20 && (
              <CompletionTip text="Add your bio and basic information" />
            )}
            {/* Add more completion tips based on missing data */}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value, color, link }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    purple: 'bg-purple-50 text-purple-700',
    yellow: 'bg-yellow-50 text-yellow-700'
  };

  const content = (
    <div className={`rounded-lg p-6 ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className="opacity-80">
          {icon}
        </div>
      </div>
    </div>
  );

  if (link) {
    return <Link to={link}>{content}</Link>;
  }

  return content;
};

const CompletionTip = ({ text }) => (
  <div className="flex items-center gap-2">
    <span className="text-yellow-500">•</span>
    <span className="text-yellow-700">{text}</span>
  </div>
);

export default StudentDashboard;
