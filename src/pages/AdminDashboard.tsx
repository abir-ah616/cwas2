import React, { useState } from 'react';
import { LogOut, BarChart3, BookOpen, Users, Hash, Plus, Award } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../contexts/ThemeContext';
import AdminOverview from '../components/admin/AdminOverview';
import AdminStories from '../components/admin/AdminStories';
import AdminAuthors from '../components/admin/AdminAuthors';
import AdminCategories from '../components/admin/AdminCategories';
import AdminCreateStory from '../components/admin/AdminCreateStory';
import AdminCreateAuthor from '../components/admin/AdminCreateAuthor';
import AdminModerators from '../components/admin/AdminModerators';
import AdminApprovals from '../components/admin/AdminApprovals';
import AdminAuditLogs from '../components/admin/AdminAuditLogs';

type Tab = 'overview' | 'stories' | 'authors' | 'categories' | 'create-story' | 'create-author' | 'moderators' | 'approvals' | 'audit-logs';

export default function AdminDashboard() {
  const { theme } = useTheme();
  const { signOut, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Update document title
  React.useEffect(() => {
    document.title = 'Admin Dashboard | মাহিয়ানের গল্পকথা';
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: BarChart3 },
    { id: 'stories' as Tab, label: 'Manage Stories', icon: BookOpen },
    { id: 'authors' as Tab, label: 'Manage Authors', icon: Users },
    { id: 'categories' as Tab, label: 'Manage Categories', icon: Hash },
    { id: 'create-story' as Tab, label: 'Create Story', icon: Plus },
    { id: 'create-author' as Tab, label: 'Create Author', icon: Plus },
    ...(isAdmin ? [
      { id: 'moderators' as Tab, label: 'Moderators', icon: Users },
      { id: 'approvals' as Tab, label: 'Approvals', icon: Award },
    ] : []),
    { id: 'audit-logs' as Tab, label: 'Audit Logs', icon: BarChart3 },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview showMessage={showMessage} />;
      case 'stories':
        return <AdminStories showMessage={showMessage} />;
      case 'authors':
        return <AdminAuthors showMessage={showMessage} />;
      case 'categories':
        return <AdminCategories showMessage={showMessage} />;
      case 'create-story':
        return <AdminCreateStory showMessage={showMessage} onSuccess={() => setActiveTab('stories')} />;
      case 'create-author':
        return <AdminCreateAuthor showMessage={showMessage} onSuccess={() => setActiveTab('authors')} />;
      case 'moderators':
        return isAdmin ? <AdminModerators showMessage={showMessage} /> : null;
      case 'approvals':
        return isAdmin ? <AdminApprovals showMessage={showMessage} /> : null;
      case 'audit-logs':
        return <AdminAuditLogs showMessage={showMessage} />;
      default:
        return <AdminOverview showMessage={showMessage} />;
    }
  };

  return (
    <div className="min-h-screen py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Admin Dashboard
            </h1>
            <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
              Manage your stories, authors, and content
            </p>
          </div>
          
          <button
            onClick={signOut}
            className="flex items-center space-x-2 text-red-400 hover:text-red-300 transition-colors mt-4 sm:mt-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-500/10 border-green-500/20 text-green-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {message.text}
          </div>
        )}

        {/* Tab Navigation */}
        <div className={`rounded-2xl p-4 mb-8 border transition-all duration-300 ${
          theme === 'dark' 
            ? 'bg-dark-800 border-dark-700' 
            : 'bg-white border-gray-200 shadow-lg'
        }`}>
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                    activeTab === tab.id
                      ? 'bg-primary-500 text-white'
                      : theme === 'dark'
                      ? 'bg-dark-700 text-gray-300 hover:bg-primary-500/20'
                      : 'bg-gray-100 text-gray-700 hover:bg-primary-500/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className={`rounded-2xl p-4 md:p-6 border transition-all duration-300 ${
          theme === 'dark' 
            ? 'bg-dark-800 border-dark-700' 
            : 'bg-white border-gray-200 shadow-lg'
        }`}>
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}