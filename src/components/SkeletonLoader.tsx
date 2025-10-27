import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface SkeletonLoaderProps {
  variant?: 'story-card' | 'author-card' | 'carousel' | 'story-header' | 'story-content' | 'author-profile';
  count?: number;
  className?: string;
}

export default function SkeletonLoader({ variant = 'story-card', count = 1, className = '' }: SkeletonLoaderProps) {
  const { theme } = useTheme();

  const skeletonBase = `animate-pulse ${
    theme === 'dark' ? 'bg-dark-700' : 'bg-gray-200'
  }`;

  const renderStoryCardSkeleton = () => (
    <div className={`card overflow-hidden border ${
      theme === 'dark' 
        ? 'bg-dark-800 border-dark-700' 
        : 'bg-white border-gray-200 shadow-lg'
    }`}>
      {/* Cover Image Skeleton */}
      <div className={`h-48 rounded-t-xl ${skeletonBase}`} />
      
      {/* Content */}
      <div className="p-6">
        {/* Category Tags */}
        <div className="mb-3 flex gap-1">
          <div className={`h-5 w-16 rounded-full ${skeletonBase}`} />
          <div className={`h-5 w-20 rounded-full ${skeletonBase}`} />
        </div>

        {/* Author Info */}
        <div className="flex items-center space-x-3 mb-3">
          <div className={`w-8 h-8 rounded-full ${skeletonBase}`} />
          <div className={`h-4 w-24 rounded ${skeletonBase}`} />
        </div>

        {/* Title */}
        <div className="mb-4 space-y-2">
          <div className={`h-6 w-full rounded ${skeletonBase}`} />
          <div className={`h-6 w-3/4 rounded ${skeletonBase}`} />
        </div>

        {/* Stats */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex space-x-4">
            <div className={`h-4 w-12 rounded ${skeletonBase}`} />
            <div className={`h-4 w-12 rounded ${skeletonBase}`} />
            <div className={`h-4 w-12 rounded ${skeletonBase}`} />
          </div>
          <div className={`h-4 w-16 rounded ${skeletonBase}`} />
        </div>

        {/* Button */}
        <div className={`h-10 w-full rounded-lg ${skeletonBase}`} />
      </div>
    </div>
  );

  const renderAuthorCardSkeleton = () => (
    <div className={`card p-6 text-center h-80 flex flex-col border ${
      theme === 'dark' 
        ? 'bg-dark-800 border-dark-700' 
        : 'bg-white border-gray-200 shadow-lg'
    }`}>
      {/* Profile Image */}
      <div className="relative mb-6">
        <div className={`w-24 h-24 rounded-full mx-auto ${skeletonBase}`} />
      </div>

      {/* Author Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Name */}
          <div className="h-16 flex items-center justify-center mb-4">
            <div className={`h-6 w-32 rounded ${skeletonBase}`} />
          </div>

          {/* Stats */}
          <div className="flex justify-center space-x-6 mb-4">
            <div className="text-center">
              <div className={`h-4 w-8 rounded mx-auto mb-1 ${skeletonBase}`} />
              <div className={`h-3 w-6 rounded mx-auto ${skeletonBase}`} />
            </div>
            <div className="text-center">
              <div className={`h-4 w-8 rounded mx-auto mb-1 ${skeletonBase}`} />
              <div className={`h-3 w-6 rounded mx-auto ${skeletonBase}`} />
            </div>
            <div className="text-center">
              <div className={`h-4 w-8 rounded mx-auto mb-1 ${skeletonBase}`} />
              <div className={`h-3 w-6 rounded mx-auto ${skeletonBase}`} />
            </div>
          </div>
        </div>

        {/* Join Date */}
        <div className={`pt-3 border-t ${
          theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
        }`}>
          <div className={`h-3 w-24 rounded mx-auto ${skeletonBase}`} />
        </div>
      </div>
    </div>
  );

  const renderCarouselSkeleton = () => (
    <div className="relative w-full h-full max-w-2xl mx-auto">
      <div className="relative h-48 sm:h-56 md:h-64 lg:h-80 rounded-2xl overflow-hidden shadow-2xl">
        <div className={`w-full h-full ${skeletonBase}`} />
        
        {/* Content Overlay Skeleton */}
        <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-4 md:p-6">
          {/* Top Section */}
          <div className="flex justify-end">
            <div className={`h-4 w-20 rounded ${skeletonBase}`} />
          </div>

          {/* Bottom Section */}
          <div className="space-y-2">
            {/* Categories */}
            <div className="flex gap-1">
              <div className={`h-5 w-16 rounded ${skeletonBase}`} />
              <div className={`h-5 w-20 rounded ${skeletonBase}`} />
            </div>

            {/* Title */}
            <div className={`h-6 w-3/4 rounded ${skeletonBase}`} />

            {/* Author and Button */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-5 h-5 rounded-full ${skeletonBase}`} />
                <div className={`h-4 w-20 rounded ${skeletonBase}`} />
              </div>
              <div className={`h-8 w-24 rounded ${skeletonBase}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Dots */}
      <div className="mt-8 flex items-center justify-center space-x-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className={`w-3 h-3 rounded-full ${skeletonBase}`} />
        ))}
      </div>
    </div>
  );

  const renderStoryHeaderSkeleton = () => (
    <div className="space-y-8">
      {/* Cover Image */}
      <div className={`w-full h-48 sm:h-56 md:h-64 lg:h-80 rounded-2xl ${skeletonBase}`} />

      {/* Story Info Box */}
      <div className={`rounded-2xl p-4 sm:p-6 border ${
        theme === 'dark' 
          ? 'bg-dark-800 border-dark-700' 
          : 'bg-white border-gray-200 shadow-lg'
      }`}>
        {/* Categories */}
        <div className="flex gap-2 mb-4 sm:mb-6">
          <div className={`h-6 w-16 rounded-full ${skeletonBase}`} />
          <div className={`h-6 w-20 rounded-full ${skeletonBase}`} />
        </div>
        
        {/* Title */}
        <div className="space-y-2 mb-4 sm:mb-6">
          <div className={`h-8 w-full rounded ${skeletonBase}`} />
          <div className={`h-8 w-3/4 rounded ${skeletonBase}`} />
        </div>
        
        {/* Author and Stats */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
          {/* Author Info */}
          <div className="flex items-center space-x-4 flex-1">
            <div className={`w-12 h-12 rounded-full ${skeletonBase}`} />
            <div className="space-y-2">
              <div className={`h-5 w-32 rounded ${skeletonBase}`} />
              <div className={`h-4 w-24 rounded ${skeletonBase}`} />
            </div>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`text-center p-3 rounded-lg ${
                theme === 'dark' ? 'bg-dark-700/50' : 'bg-gray-50'
              }`}>
                <div className={`h-4 w-4 rounded mx-auto mb-2 ${skeletonBase}`} />
                <div className={`h-3 w-12 rounded mx-auto mb-1 ${skeletonBase}`} />
                <div className={`h-4 w-16 rounded mx-auto ${skeletonBase}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStoryContentSkeleton = () => (
    <div className={`rounded-2xl p-4 sm:p-6 md:p-8 border ${
      theme === 'dark' 
        ? 'bg-dark-800 border-dark-700' 
        : 'bg-white border-gray-200 shadow-lg'
    }`}>
      <div className="space-y-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className={`h-4 rounded ${
            i === 3 || i === 7 ? 'w-3/4' : 'w-full'
          } ${skeletonBase}`} />
        ))}
      </div>
    </div>
  );

  const renderAuthorProfileSkeleton = () => (
    <div className="space-y-8">
      {/* Author Profile Header */}
      <div className={`rounded-2xl p-8 border ${
        theme === 'dark' 
          ? 'bg-dark-800 border-dark-700' 
          : 'bg-white border-gray-200 shadow-lg'
      }`}>
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
          {/* Profile Image */}
          <div className={`w-32 h-32 rounded-full ${skeletonBase}`} />

          {/* Author Info */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div className={`h-8 w-48 rounded mx-auto md:mx-0 ${skeletonBase}`} />
            <div className={`h-5 w-32 rounded mx-auto md:mx-0 ${skeletonBase}`} />
            <div className="space-y-2">
              <div className={`h-4 w-full rounded ${skeletonBase}`} />
              <div className={`h-4 w-3/4 rounded mx-auto md:mx-0 ${skeletonBase}`} />
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center md:justify-start gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="text-center">
                  <div className={`h-6 w-12 rounded mx-auto mb-1 ${skeletonBase}`} />
                  <div className={`h-3 w-16 rounded mx-auto ${skeletonBase}`} />
                </div>
              ))}
            </div>

            {/* Join Date */}
            <div className={`h-4 w-40 rounded mx-auto md:mx-0 ${skeletonBase}`} />
          </div>
        </div>
      </div>

      {/* Stories Grid Skeleton */}
      <div>
        <div className={`h-8 w-48 rounded mb-8 ${skeletonBase}`} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i}>{renderStoryCardSkeleton()}</div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSkeleton = () => {
    switch (variant) {
      case 'story-card':
        return renderStoryCardSkeleton();
      case 'author-card':
        return renderAuthorCardSkeleton();
      case 'carousel':
        return renderCarouselSkeleton();
      case 'story-header':
        return renderStoryHeaderSkeleton();
      case 'story-content':
        return renderStoryContentSkeleton();
      case 'author-profile':
        return renderAuthorProfileSkeleton();
      default:
        return renderStoryCardSkeleton();
    }
  };

  if (count === 1) {
    return <div className={className}>{renderSkeleton()}</div>;
  }

  return (
    <div className={className}>
      {[...Array(count)].map((_, index) => (
        <div key={index}>{renderSkeleton()}</div>
      ))}
    </div>
  );
}