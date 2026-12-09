'use client';

import { useAppSelector } from '@/lib/store/hooks';
import { useEffect, useState } from 'react';

interface DashboardHeaderProps { }

export default function DashboardHeader({ }: DashboardHeaderProps) {
  const { user } = useAppSelector((state) => state.auth);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      setGreeting('Good morning');
    } else if (hour >= 12 && hour < 17) {
      setGreeting('Good afternoon');
    } else if (hour >= 17 && hour < 21) {
      setGreeting('Good evening');
    } else {
      setGreeting('Good night');
    }
  }, []);

  const adminName = user?.name?.split(' ')[0] || 'Admin';

  return (
    <div>
      <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary font-heading">
        {greeting}, <span className='text-accent'>{adminName}!</span> Welcome to <span className='text-accent'>Fotoyan..</span>
      </h1>
      <p className="text-sm md:text-base text-secondary mt-2 font-body">
        Here's an overview of your application statistics
      </p>
    </div>
  );
}
