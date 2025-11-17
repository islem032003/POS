import React from 'react';
import { cn } from '@/lib/utils';

export const Table = React.forwardRef(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto">
    <table className={cn('w-full caption-bottom text-sm', className)} ref={ref} {...props} />
  </div>
));

export const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead className={cn('[&_tr]:border-b', className)} ref={ref} {...props} />
));

export const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody className={cn('[&_tr:last-child]:border-0', className)} ref={ref} {...props} />
));

export const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr className={cn('border-b transition-colors hover:bg-muted/50', className)} ref={ref} {...props} />
));

export const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th className={cn('h-12 px-4 text-left align-middle font-medium', className)} ref={ref} {...props} />
));

export const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td className={cn('p-4 align-middle', className)} ref={ref} {...props} />
));