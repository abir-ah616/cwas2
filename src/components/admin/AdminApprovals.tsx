import React, { useState } from 'react';
import { useModerators } from '../../hooks/useModerators';
import { useTheme } from '../../contexts/ThemeContext';
import RejectionModal from './RejectionModal';
import ConfirmationModal from './ConfirmationModal';

interface AdminApprovalsProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AdminApprovals({ showMessage }: AdminApprovalsProps) {
  const { theme } = useTheme();
  const { pendingStories, pendingAuthors, pendingStoryParts, approvePendingStory, approvePendingAuthor, approvePendingStoryPart, rejectPendingItem } = useModerators();
  const [loading, setLoading] = useState(false);
  const [rejectingItem, setRejectingItem] = useState<{
    type: 'pending_stories' | 'pending_authors' | 'pending_story_parts';
    id: string;
    title?: string;
  } | null>(null);
  const [expandedContent, setExpandedContent] = useState<Set<string>>(new Set());
  const [confirmAction, setConfirmAction] = useState<{
    type: 'approve-story' | 'approve-author' | 'approve-part';
    id: string;
    title: string;
    isOpen: boolean;
  } | null>(null);

  const toggleContentExpansion = (id: string) => {
    setExpandedContent(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleApprovePendingStory = async (id: string) => {
    await executeApproval(() => approvePendingStory(id), 'Story approved successfully!');
  };

  const handleApprovePendingAuthor = async (id: string) => {
    await executeApproval(() => approvePendingAuthor(id), 'Author approved successfully!');
  };

  const handleApprovePendingStoryPart = async (id: string) => {
    await executeApproval(() => approvePendingStoryPart(id), 'Story part approved successfully!');
  };

  const executeApproval = async (approvalFunction: () => Promise<any>, successMessage: string) => {
    setLoading(true);
    try {
      const { error } = await approvalFunction();
      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', successMessage);
      }
    } catch (err) {
      showMessage('error', 'Failed to approve item');
    } finally {
      setLoading(false);
    }
    
    setConfirmAction(null);
  };

  const handleRejectItem = async (reason: string) => {
    if (!rejectingItem || !reason.trim()) return;

    setLoading(true);
    try {
      const { error } = await rejectPendingItem(
        rejectingItem.type,
        rejectingItem.id,
        reason
      );
      
      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Item rejected successfully!');
        setRejectingItem(null);
      }
    } catch (err) {
      showMessage('error', 'Failed to reject item');
    } finally {
      setLoading(false);
    }
  };

  // Function to render formatted text preview
  const renderFormattedText = (text: string) => {
    let formattedText = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/~(.*?)~/g, '<span style="opacity: 0.7;">$1</span>')
      .replace(/^> (.*$)/gm, '<blockquote style="border-left: 3px solid #F59E0B; padding-left: 12px; margin: 8px 0; opacity: 0.8;">$1</blockquote>')
      .replace(/^# (.*$)/gm, '<h3 style="font-size: 1.2em; font-weight: bold; margin: 12px 0;">$1</h3>')
      .replace(/\n/g, '<br>');

    return { __html: formattedText };
  };

  return (
    <>
      <div className="space-y-8">
        <h2 className={`text-2xl font-bold ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Pending Approvals
        </h2>

        {/* Pending Stories */}
        <div>
          <h3 className={`text-xl font-semibold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Pending Stories ({pendingStories.filter(s => s.status === 'pending').length})
          </h3>
          
          <div className="space-y-4">
            {pendingStories.filter(story => story.status === 'pending').map((story) => (
              <div
                key={story.id}
                className={`p-6 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-dark-700 border-dark-600' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className={`text-lg font-semibold mb-2 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {story.title}
                    </h4>
                    <p className={`text-sm mb-2 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      by {story.author?.display_name} • {story.parts?.length || 0} parts
                    </p>
                    
                    {/* Story Parts Preview */}
                    {story.parts && story.parts.length > 0 && (
                      <div className="mt-3">
                        <button
                          onClick={() => toggleContentExpansion(story.id)}
                          className={`text-sm font-medium transition-colors ${
                            theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-500'
                          }`}
                        >
                          {expandedContent.has(story.id) ? 'Hide Content' : 'Show Content'}
                        </button>
                        
                        {expandedContent.has(story.id) && (
                          <div className="mt-3 space-y-3 max-h-64 overflow-y-auto">
                            {story.parts.map((part: any) => (
                              <div key={part.id} className={`p-3 rounded border ${
                                theme === 'dark' ? 'bg-dark-800 border-dark-600' : 'bg-white border-gray-200'
                              }`}>
                                <h5 className={`font-medium mb-2 ${
                                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                                }`}>
                                  {part.title}
                                </h5>
                                <div 
                                  className={`text-sm max-h-32 overflow-y-auto ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                  }`}
                                  dangerouslySetInnerHTML={renderFormattedText(part.content.substring(0, 300) + (part.content.length > 300 ? '...' : ''))}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                    }`}>
                      Submitted by {story.created_by_type} on {new Date(story.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {story.cover_image && (
                    <img
                      src={story.cover_image}
                      alt={story.title}
                      className="w-20 h-20 rounded-lg object-cover ml-4"
                    />
                  )}
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setConfirmAction({
                      type: 'approve-story',
                      id: story.id,
                      title: story.title,
                      isOpen: true
                    })}
                    disabled={loading}
                    className="bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white px-4 py-2 rounded-lg transition-all duration-200"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setRejectingItem({ type: 'pending_stories', id: story.id, title: story.title })}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-200"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Story Parts */}
        <div>
          <h3 className={`text-xl font-semibold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Pending Story Parts ({pendingStoryParts.filter(p => p.status === 'pending').length})
          </h3>
          
          <div className="space-y-4">
            {pendingStoryParts.filter(part => part.status === 'pending').map((part) => (
              <div
                key={part.id}
                className={`p-6 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-dark-700 border-dark-600' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="mb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className={`text-lg font-semibold mb-1 ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        {part.title}
                      </h4>
                      <p className={`text-sm mb-2 ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Story: {part.live_story?.title || part.pending_story?.title} • Part {part.part_number}
                      </p>
                      <p className={`text-xs ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        Submitted by {part.created_by_type} on {new Date(part.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  {/* Content Preview */}
                  <div className="mt-3">
                    <button
                      onClick={() => toggleContentExpansion(part.id)}
                      className={`text-sm font-medium transition-colors ${
                        theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-500'
                      }`}
                    >
                      {expandedContent.has(part.id) ? 'Hide Content' : 'Show Content'}
                    </button>
                    
                    {expandedContent.has(part.id) && (
                      <div className={`mt-3 p-4 rounded border max-h-64 overflow-y-auto ${
                        theme === 'dark' ? 'bg-dark-800 border-dark-600' : 'bg-white border-gray-200'
                      }`}>
                        <div 
                          className={`text-sm leading-relaxed ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}
                          dangerouslySetInnerHTML={renderFormattedText(part.content)}
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setConfirmAction({
                      type: 'approve-part',
                      id: part.id,
                      title: part.title,
                      isOpen: true
                    })}
                    disabled={loading}
                    className="bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white px-4 py-2 rounded-lg transition-all duration-200"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setRejectingItem({ type: 'pending_story_parts', id: part.id, title: part.title })}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-200"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Authors */}
        <div>
          <h3 className={`text-xl font-semibold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Pending Authors ({pendingAuthors.filter(a => a.status === 'pending').length})
          </h3>
          
          <div className="space-y-4">
            {pendingAuthors.filter(author => author.status === 'pending').map((author) => (
              <div
                key={author.id}
                className={`p-6 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-dark-700 border-dark-600' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className={`text-lg font-semibold mb-2 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {author.display_name}
                    </h4>
                    <p className={`text-sm mb-2 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      @{author.username}
                    </p>
                    {author.bio && (
                      <div className="mt-2">
                        <button
                          onClick={() => toggleContentExpansion(author.id)}
                          className={`text-sm font-medium transition-colors ${
                            theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-500'
                          }`}
                        >
                          {expandedContent.has(author.id) ? 'Hide Bio' : 'Show Bio'}
                        </button>
                        
                        {expandedContent.has(author.id) && (
                          <div className={`mt-2 p-3 rounded border ${
                            theme === 'dark' ? 'bg-dark-800 border-dark-600' : 'bg-white border-gray-200'
                          }`}>
                            <p className={`text-sm ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              {author.bio}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Social Media Links */}
                    {(author.facebook_url || author.youtube_url) && (
                      <div className="mt-2 flex space-x-2">
                        {author.facebook_url && (
                          <a
                            href={author.facebook_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs bg-blue-500 text-white px-2 py-1 rounded"
                          >
                            Facebook
                          </a>
                        )}
                        {author.youtube_url && (
                          <a
                            href={author.youtube_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs bg-red-500 text-white px-2 py-1 rounded"
                          >
                            YouTube
                          </a>
                        )}
                      </div>
                    )}
                    
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                    }`}>
                      Submitted by {author.created_by_type} on {new Date(author.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {author.avatar && (
                    <img
                      src={author.avatar}
                      alt={author.display_name}
                      className="w-16 h-16 rounded-full object-cover ml-4"
                    />
                  )}
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setConfirmAction({
                      type: 'approve-author',
                      id: author.id,
                      title: author.display_name,
                      isOpen: true
                    })}
                    disabled={loading}
                    className="bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white px-4 py-2 rounded-lg transition-all duration-200"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setRejectingItem({ type: 'pending_authors', id: author.id, title: author.display_name })}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-200"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectingItem && (
        <RejectionModal
          onReject={handleRejectItem}
          onClose={() => setRejectingItem(null)}
          loading={loading}
        />
      )}

      {/* Approval Confirmation Modal */}
      {confirmAction && (
        <ConfirmationModal
          isOpen={confirmAction.isOpen}
          onClose={() => setConfirmAction(null)}
          onConfirm={() => {
            if (confirmAction.type === 'approve-story') {
              handleApprovePendingStory(confirmAction.id);
            } else if (confirmAction.type === 'approve-author') {
              handleApprovePendingAuthor(confirmAction.id);
            } else if (confirmAction.type === 'approve-part') {
              handleApprovePendingStoryPart(confirmAction.id);
            }
          }}
          title={
            confirmAction.type === 'approve-story'
              ? 'Approve Story'
              : confirmAction.type === 'approve-author'
              ? 'Approve Author'
              : 'Approve Story Part'
          }
          message={
            confirmAction.type === 'approve-story'
              ? `Are you sure you want to approve the story "${confirmAction.title}"? This will make it live and visible to all users.`
              : confirmAction.type === 'approve-author'
              ? `Are you sure you want to approve the author "${confirmAction.title}"? This will add them to the live authors list.`
              : `Are you sure you want to approve the story part "${confirmAction.title}"? This will add it to the live story.`
          }
          confirmText={
            confirmAction.type === 'approve-story'
              ? 'Approve Story'
              : confirmAction.type === 'approve-author'
              ? 'Approve Author'
              : 'Approve Part'
          }
          type="info"
          loading={loading}
        />
      )}
    </>
  );
}