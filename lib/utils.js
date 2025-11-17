export function cn(...inputs) {
  let clsx = require('clsx');
  let { twMerge } = require('tailwind-merge');
  return twMerge(clsx(inputs));
}