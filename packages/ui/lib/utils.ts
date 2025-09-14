import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatPoints(points: number): string {
  if (points >= 1000000) {
    return `${(points / 1000000).toFixed(1)}M`
  }
  if (points >= 1000) {
    return `${(points / 1000).toFixed(1)}K`
  }
  return points.toString()
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date)
}

export function getWasteTypeColor(type: string): string {
  switch (type.toLowerCase()) {
    case 'wet':
    case 'organic':
      return 'text-green-600'
    case 'dry':
    case 'recyclable':
      return 'text-blue-600'
    case 'hazardous':
    case 'toxic':
      return 'text-red-600'
    default:
      return 'text-gray-600'
  }
}