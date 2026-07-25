import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats a Thai character token for display in UI tiles or badges.
 * If the token consists solely of combining marks (upper/lower vowels or tone marks),
 * it prepends 'อ' (O-Ang) as a base consonant so the mark renders clearly and correctly aligned.
 */
export function formatDisplayToken(token: string): string {
  if (!token) return token
  // Check if token consists only of Thai combining characters (vowels / tone marks)
  if (/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]+$/.test(token)) {
    return `อ${token}`
  }
  return token
}

