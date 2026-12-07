'use client';

import type { AriaAttributes, AriaRole } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps extends AriaAttributes {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  onClick?: () => void;
  id?: string;
  role?: AriaRole;
}

export function Card({ children, className, hoverable = false, onClick, id, role, ...ariaProps }: CardProps) {
  return (
    <motion.div
      id={id}
      role={role}
      {...ariaProps}
      className={cn(
        'dor101-card-surface bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-xl p-4',
        hoverable && 'dor101-card-interactive cursor-pointer hover:shadow-lg transition-shadow duration-200',
        className
      )}
      whileHover={hoverable ? { scale: 1.015, y: -2 } : undefined}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between mb-4', className)}>
      {children}
    </div>
  );
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <h3 className={cn('font-heading font-semibold text-lg', className)}>
      {children}
    </h3>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn('', className)}>{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div className={cn('mt-4 pt-4 border-t border-[var(--color-border)]', className)}>
      {children}
    </div>
  );
}

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function CardDescription({ children, className }: CardDescriptionProps) {
  return (
    <p className={cn('text-sm text-[var(--color-text-muted)] mt-1', className)}>
      {children}
    </p>
  );
}
