import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye, MessageCircle, ChevronDown, ChevronRight, BookOpen } from 'lucide-react';
import SkeletonLoader from '../components/SkeletonLoader';
import { useStories } from '../hooks/useStories';
import { useTheme } from '../contexts/ThemeContext';
import { formatNumber } from '../lib/supabase';

// Function to render formatted text
const renderFormattedText = (text: string) => {
  // Replace formatting markers with HTML
  let formattedText = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
    .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic
    .replace(/~(.*?)~/g, '<span style="opacity: 0.7; color: #9CA3AF;">$1</span>') // Light text
    .replace(/^> (.*$)/gm, '<blockquote style="border-left: 3px solid #F59E0B; padding-left: 12px; margin: 16px 0; opacity: 0.8; font-style: italic;">$1</blockquote>') // Quote
    .replace(/^# (.*$)/gm, '<h3 style="font-size: 1.3em; font-weight: bold; margin: 20px 0 12px 0; color: #F59E0B;">$1</h3>') // Heading
    .replace(/\n/g, '<br>'); // Line breaks

  return { __html: formattedText };
};

export default function StoryPage() {
  const { theme } = useTheme();
  const { slug, partNumber } = useParams<{ slug: string; partNumber?: string }>();
  const { getStoryBySlug, incrementViews, loading } = useStories();
  const [isDataReady, setIsDataReady] = useState(false);
  const [showPartsList, setShowPartsList] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  
  const story = slug ? getStoryBySlug(slug) : null;
  const currentPartNumber = partNumber ? parseInt(partNumber) : 1;
  const currentPart = story?.parts?.find(part => part.part_number === currentPartNumber);

  // Track when data becomes available
  useEffect(() => {
    if (!loading && story) {
      setIsDataReady(true);
    }
  }, [loading, story]);

  // Update document title
  React.useEffect(() => {
    if (story) {
      document.title = `${story.title} | মাহিয়ানের গল্পকথা`;
    }
  }, [story]);

  // Scroll to top when navigating to new page/part
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug, partNumber]);

  // Increment views when component mounts
  useEffect(() => {
    if (story && currentPart) {
      incrementViews(story.id, currentPart.id);
    }
  }, [story?.id, currentPart?.id]);

  // Reading progress tracking
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;

      const element = contentRef.current;
      const rect = element.getBoundingClientRect();
      const elementTop = rect.top;
      const elementHeight = rect.height;
      const windowHeight = window.innerHeight;

      // Calculate how much of the content is visible/read
      if (elementTop < windowHeight && elementTop + elementHeight > 0) {
        const visibleTop = Math.max(0, windowHeight - elementTop);
        const visibleHeight = Math.min(elementHeight, visibleTop);
        const progress = Math.min(100, (visibleHeight / elementHeight) * 100);
        setReadingProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial calculation

    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPart]);

  // Show skeleton while loading
  if (!isDataReady || !story) {
    return (
      <div className="min-h-screen">
        <div className="py-20 px-4">
          <div className="max-w-4xl mx-auto">
            {/* Back Button Skeleton */}
            <div className={`h-4 w-32 rounded mb-8 animate-pulse ${
              theme === 'dark' ? 'bg-dark-700' : 'bg-gray-200'
            }`} />
            
            {/* Story Header Skeleton */}
            <SkeletonLoader variant="story-header" />
            
            {/* Part Navigation Skeleton */}
            <div className={`rounded-2xl p-4 sm:p-6 mb-8 border ${
              theme === 'dark' 
                ? 'bg-dark-800 border-dark-700' 
                : 'bg-white border-gray-200 shadow-lg'
            }`}>
              <div className="flex items-center justify-between">
                <div className={`h-5 w-48 rounded animate-pulse ${
                  theme === 'dark' ? 'bg-dark-700' : 'bg-gray-200'
                }`} />
                <div className={`h-6 w-16 rounded animate-pulse ${
                  theme === 'dark' ? 'bg-dark-700' : 'bg-gray-200'
                }`} />
              </div>
            </div>
            
            {/* Story Content Skeleton */}
            <SkeletonLoader variant="story-content" />
            
            {/* Navigation Buttons Skeleton */}
            <div className={`flex justify-between items-center rounded-2xl p-4 sm:p-6 border mt-8 ${
              theme === 'dark' 
                ? 'bg-dark-800 border-dark-700' 
                : 'bg-white border-gray-200 shadow-lg'
            }`}>
              <div className={`h-10 w-32 rounded-lg animate-pulse ${
                theme === 'dark' ? 'bg-dark-700' : 'bg-gray-200'
              }`} />
              <div className={`h-10 w-32 rounded-lg animate-pulse ${
                theme === 'dark' ? 'bg-dark-700' : 'bg-gray-200'
              }`} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className={`text-2xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            গল্প পাওয়া যায়নি
          </h1>
          <p className={`mb-8 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            দুঃখিত, এই গল্পটি খুঁজে পাওয়া যায়নি।
          </p>
          <Link to="/series" className="btn-primary">
            সব গল্প দেখুন
          </Link>
        </div>
      </div>
    );
  }

  if (!currentPart) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className={`text-2xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            পর্ব পাওয়া যায়নি
          </h1>
          <p className={`mb-8 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            এই গল্পের পর্ব {currentPartNumber} পাওয়া যায়নি।
          </p>
          <Link to={`/story/${story.slug}`} className="btn-primary">
            প্রথম পর্বে যান
          </Link>
        </div>
      </div>
    );
  }

  const nextPart = story.parts?.find(part => part.part_number === currentPartNumber + 1);
  const prevPart = story.parts?.find(part => part.part_number === currentPartNumber - 1);

  return (
    <div className="min-h-screen">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 dark:bg-dark-700 z-50">
        <div 
          className="h-full bg-primary-500 transition-all duration-300 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <div className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link
            to="/series"
            className={`inline-flex items-center space-x-2 transition-colors mb-8 ${
              theme === 'dark'
                ? 'text-gray-400 hover:text-primary-400'
                : 'text-gray-600 hover:text-primary-600'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>সব গল্পে ফিরে যান</span>
          </Link>

          {/* Story Header */}
          {/* Cover Image - Raw without filters */}
          <div className="mb-8">
            <img
              src={story.cover_image || 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400'}
              alt={story.title}
              className="w-full h-48 sm:h-56 md:h-64 lg:h-80 object-cover rounded-2xl"
            />
          </div>

          {/* Story Info Box */}
          <div className={`rounded-2xl p-4 sm:p-6 mb-8 border transition-all duration-300 shadow-lg ${
            theme === 'dark' 
              ? 'bg-dark-800 border-dark-700 shadow-dark-900/20' 
              : 'bg-white border-gray-200 shadow-gray-200/50'
          }`}>
            {/* Categories */}
            <div className="flex flex-wrap gap-1 sm:gap-2 mb-4 sm:mb-6">
              {story.categories?.map((category, index) => {
                const categoryName = typeof category === 'string' ? category : category.name;
                return (
                  <span
                    key={index}
                    className={`text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-full font-medium ${
                      theme === 'dark'
                        ? 'bg-primary-500/15 text-primary-400'
                        : 'bg-primary-100 text-primary-700'
                    }`}
                  >
                    {categoryName}
                  </span>
                );
              })}
            </div>
            
            {/* Story Title */}
            <h1 className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6 leading-tight ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {story.title}
            </h1>
            
            {/* Author and Stats Container */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
              {/* Author Info */}
              <div className="flex items-center space-x-4 flex-1">
                <Link
                  to={`/author/${story.author?.username}`}
                  className="flex items-center space-x-3 group"
                >
                  <img
                    src={story.author?.avatar || 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150'}
                    alt={story.author?.display_name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-primary-500/20 group-hover:ring-primary-500/40 transition-all duration-300"
                  />
                  <div>
                    <p className={`font-semibold text-lg group-hover:text-primary-400 transition-colors ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {story.author?.display_name}
                    </p>
                    <p className={`text-xs sm:text-sm font-medium ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      @{story.author?.username}
                    </p>
                  </div>
                </Link>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-6">
                <div className={`text-center p-3 rounded-lg ${
                  theme === 'dark' ? 'bg-dark-700/50' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-center mb-1">
                    <Calendar className="w-4 h-4 text-primary-500" />
                  </div>
                  <p className={`text-xs font-medium mb-1 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    প্রকাশিত
                  </p>
                  <p className={`text-xs sm:text-sm font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {new Date(story.published_date).toLocaleDateString('bn-BD')}
                  </p>
                </div>
                
                <div className={`text-center p-3 rounded-lg ${
                  theme === 'dark' ? 'bg-dark-700/50' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-center mb-1">
                    <Eye className="w-4 h-4 text-primary-500" />
                  </div>
                  <p className={`text-xs font-medium mb-1 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    পড়া হয়েছে
                  </p>
                  <p className={`text-xs sm:text-sm font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {formatNumber(story.views)}
                  </p>
                </div>
                
                <div className={`text-center p-3 rounded-lg ${
                  theme === 'dark' ? 'bg-dark-700/50' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-center mb-1">
                    <MessageCircle className="w-4 h-4 text-primary-500" />
                  </div>
                  <p className={`text-xs font-medium mb-1 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    মন্তব্য
                  </p>
                  <p className={`text-xs sm:text-sm font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {story.comments}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Part Navigation */}
          <div className={`rounded-2xl p-4 sm:p-6 mb-8 border transition-all duration-300 ${
            theme === 'dark' 
              ? 'bg-dark-800 border-dark-700' 
              : 'bg-white border-gray-200 shadow-lg'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <h2 className={`text-sm sm:text-base font-semibold leading-tight ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {currentPart.title} ({currentPartNumber}/{story.parts?.length || 0})
                </h2>
              </div>
              
              <button
                onClick={() => setShowPartsList(!showPartsList)}
                className={`flex items-center space-x-1 transition-colors text-xs px-2 py-1 rounded hover:bg-primary-500/10 whitespace-nowrap ${
                  theme === 'dark' ? 'text-primary-400 hover:text-primary-300' : 'text-primary-600 hover:text-primary-500'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>সব&nbsp;পর্ব</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showPartsList ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Parts List */}
            {showPartsList && (
              <div className={`border-t pt-3 ${
                theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
              }`}>
                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-1 max-h-20 sm:max-h-24 overflow-y-auto">
                  {story.parts?.map((part) => (
                    <Link
                      key={part.id}
                      to={`/story/${story.slug}/part/${part.part_number}`}
                      className={`p-1 rounded text-center text-xs font-medium transition-colors min-h-[24px] sm:min-h-[28px] flex items-center justify-center ${
                        part.part_number === currentPartNumber
                          ? 'bg-primary-500 text-white'
                          : theme === 'dark'
                          ? 'bg-dark-700 text-gray-300 hover:bg-primary-500/20'
                          : 'bg-gray-100 text-gray-700 hover:bg-primary-500/10'
                      }`}
                    >
                      {part.part_number}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Story Content */}
          <div 
            ref={contentRef}
            className={`rounded-2xl p-4 sm:p-6 md:p-8 mb-8 border transition-all duration-300 ${
              theme === 'dark' 
                ? 'bg-dark-800 border-dark-700' 
                : 'bg-white border-gray-200 shadow-lg'
            }`}
          >
            <div className="prose prose-lg max-w-none">
              <div 
                className={`leading-relaxed text-base sm:text-lg ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}
                dangerouslySetInnerHTML={renderFormattedText(currentPart.content)}
              />
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 rounded-2xl p-4 sm:p-6 border transition-all duration-300 ${
            theme === 'dark' 
              ? 'bg-dark-800 border-dark-700' 
              : 'bg-white border-gray-200 shadow-lg'
          }`}>
            {prevPart ? (
              <Link
                to={`/story/${story.slug}/part/${prevPart.part_number}`}
                className={`flex items-center space-x-2 font-medium px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-all duration-200 text-sm sm:text-base ${
                  theme === 'dark'
                    ? 'bg-dark-700 hover:bg-primary-500 text-gray-300 hover:text-white'
                    : 'bg-gray-100 hover:bg-primary-500 text-gray-700 hover:text-white'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>পূর্ববর্তী পর্ব</span>
              </Link>
            ) : (
              <div className="hidden sm:block"></div>
            )}

            {nextPart ? (
              <Link
                to={`/story/${story.slug}/part/${nextPart.part_number}`}
                className="flex items-center space-x-2 bg-primary-500 hover:bg-primary-600 text-white font-medium px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-all duration-200 text-sm sm:text-base"
                onClick={() => {
                  // Scroll to story content section after navigation
                  setTimeout(() => {
                    const contentElement = document.querySelector('[data-story-content]');
                    if (contentElement) {
                      contentElement.scrollIntoView({ behavior: 'smooth' });
                    }
                  }, 100);
                }}
              >
                <span>পরবর্তী পর্ব</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <div className={`text-xs sm:text-sm ${
                theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
              }`}>
                শেষ পর্ব
              </div>
            )}
          </div>

          {/* Story Stats */}
          <div className="mt-8 text-center">
            <div className={`inline-flex items-center space-x-6 px-6 py-3 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-dark-800 border-dark-700' 
                : 'bg-white border-gray-200 shadow-lg'
            }`}>
              <div className={`flex items-center space-x-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                <Eye className="w-4 h-4" />
                <span className="text-sm">{formatNumber(currentPart.views)} পড়া</span>
              </div>
              <div className={`flex items-center space-x-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  {new Date(currentPart.published_date).toLocaleDateString('bn-BD')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}