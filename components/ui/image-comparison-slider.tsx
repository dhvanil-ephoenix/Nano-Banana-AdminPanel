'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';

interface ImageComparisonProps {
    beforeImage: string;
    afterImage: string;
    altBefore?: string;
    altAfter?: string;
    orientation?: 'horizontal' | 'vertical';
}

export const ImageComparison = ({ 
    beforeImage, 
    afterImage, 
    altBefore = 'Before', 
    altAfter = 'After',
    orientation = 'horizontal'
}: ImageComparisonProps) => {
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);

    const isHorizontal = orientation === 'horizontal';

    const handleMove = useCallback((clientX: number, clientY: number) => {
        if (!isDragging || !containerRef.current) return;
        
        const rect = containerRef.current.getBoundingClientRect();
        let newPosition = 0;

        if (isHorizontal) {
            newPosition = ((clientX - rect.left) / rect.width) * 100;
        } else {
            newPosition = ((clientY - rect.top) / rect.height) * 100;
        }

        newPosition = Math.max(0, Math.min(100, newPosition));
        setSliderPosition(newPosition);
    }, [isDragging, isHorizontal]);

    const handleMouseDown = () => setIsDragging(true);
    const handleMouseUp = useCallback(() => setIsDragging(false), []);
    const handleMouseMove = (e: React.MouseEvent) => handleMove(e.clientX, e.clientY);
    
    const handleTouchStart = () => setIsDragging(true);
    const handleTouchEnd = () => setIsDragging(false);
    const handleTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);

    useEffect(() => {
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseUp]);

    return (
        <div 
            ref={containerRef}
            className={`relative w-full h-full max-w-4xl mx-auto select-none rounded-lg overflow-hidden shadow-2xl ${isHorizontal ? 'cursor-ew-resize' : 'cursor-ns-resize'}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <div
                className="absolute z-10 top-0 left-0 h-full w-full overflow-hidden"
                style={{ clipPath: isHorizontal ? `inset(0 ${100 - sliderPosition}% 0 0)` : `inset(0 0 ${100 - sliderPosition}% 0)` }}
            >
                <img
                    src={afterImage}
                    alt={altAfter}
                    className="h-full w-full object-cover object-center"
                    draggable="false"
                />
            </div>

            <img
                src={beforeImage}
                alt={altBefore}
                className="block h-full w-full object-cover object-center"
                draggable="false"
            />

            <div
                className={`absolute z-20 bg-white flex items-center justify-center shadow-[0_0_10px_rgba(0,0,0,0.5)] ${isHorizontal ? 'top-0 bottom-0 w-[1px] -ml-[1px]' : 'left-0 right-0 h-[2px] -mt-[1px]'}`}
                style={isHorizontal ? { left: `calc(${sliderPosition}%)` } : { top: `calc(${sliderPosition}%)` }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
            >
                <div className={`bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-150 ease-in-out ${isHorizontal ? 'h-8 w-12' : 'h-5 w-10'} ${isDragging ? 'scale-110' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`text-gray-800 transition-transform ${!isHorizontal ? 'rotate-90' : ''}`}>
                        <polyline points="15 18 9 12 15 6"></polyline>
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                </div>
            </div>
        </div>
    );
};
