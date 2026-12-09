'use client';

import NextTopLoader from 'nextjs-toploader';
import { useThemeContext } from '@/lib/context/ThemeContext';

/**
 * A dynamic wrapper for NextTopLoader that consumes the accent color
 * from the active theme/ThemeContext.
 */
export default function DynamicTopLoader() {
    const { accentColor } = useThemeContext();

    return (
        <NextTopLoader
            color={accentColor}
            height={3}
            showSpinner={false}
            shadow={`0 0 10px ${accentColor},0 0 5px ${accentColor}`}
        />
    );
}
