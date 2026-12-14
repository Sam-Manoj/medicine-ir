'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Pill, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: 'About IR', href: '/about-ir' },
    { name: 'Corpus', href: '/corpus' },
  ];

  return (
    <header className="floating-header">
      <nav className="floating-navbar">
        {/* Brand Identification */}
        <Link href="/" className="flex items-center space-x-3 group text-white">
          <div className="w-9 h-9 rounded-full bg-[#6D9773] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Pill className="w-5 h-5 text-[#FFBA00]" />
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-white block leading-none">
              Med<span className="text-[#FFBA00]">IR</span> Engine
            </span>
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#6D9773]">
              Symptom IR System
            </span>
          </div>
        </Link>

        {/* Navigation Links with Active Highlight */}
        <div className="hidden md:flex nav-links-wrapper">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`floating-nav-link transition-all ${
                  isActive 
                    ? 'text-[#FFBA00] font-bold bg-[#6D9773]/30 border-b-2 border-[#FFBA00]' 
                    : ''
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}