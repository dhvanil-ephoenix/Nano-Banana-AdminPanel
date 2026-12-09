'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icons } from '@/config/icons';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">

        {/* 404 Text */}
        <h1 className="text-8xl md:text-9xl font-bold text-primary font-heading mb-4">
          404
        </h1>

        {/* Error Message */}
        <h2 className="text-2xl md:text-3xl font-bold text-primary font-heading mb-4">
          Page Not Found
        </h2>
        <p className="text-base md:text-lg text-secondary font-body mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-lg font-medium transition-all duration-200 hover:bg-secondary/90 shadow-sm hover:shadow-md font-body"
          >
            <Icons.arrowLeft size={20} />
            <span>Go Back</span>
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-medium transition-all duration-200 hover:bg-accent/90 shadow-sm hover:shadow-md font-body"
          >
            <Icons.home size={20} />
            <span>Go to Dashboard</span>
          </Link>
        </div>

        {/* Decorative Element */}
        <div className="mt-12 flex justify-center gap-2">
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          <div className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '450ms' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '600ms' }}></div>
        </div>
      </div>
    </div>
  );
}
