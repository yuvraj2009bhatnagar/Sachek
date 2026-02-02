"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface GlitchTextProps {
    text: string;
    className?: string;
    speed?: 'slow' | 'normal' | 'fast';
}

export const GlitchText = ({ text, className, speed = 'normal' }: GlitchTextProps) => {
    const speedClass = {
        slow: 'animate-glitch-slow',
        normal: 'animate-glitch',
        fast: 'animate-glitch-fast'
    }[speed];

    return (
        <div className={cn("relative inline-block group", className)}>
            <span className="relative z-10">{text}</span>
            <span className={cn(
                "absolute top-0 left-0 -z-10 w-full h-full text-blue-500 opacity-0 group-hover:opacity-70 group-hover:animate-glitch translate-x-[-2px] mix-blend-screen",
                speedClass
            )}>
                {text}
            </span>
            <span className={cn(
                "absolute top-0 left-0 -z-10 w-full h-full text-red-500 opacity-0 group-hover:opacity-70 group-hover:animate-glitch-delayed translate-x-[2px] mix-blend-screen",
                speedClass
            )}>
                {text}
            </span>
        </div>
    );
};
