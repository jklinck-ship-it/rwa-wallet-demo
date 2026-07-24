import {
  IconHome,
  IconTrendingUp,
  IconCoin,
  IconPlant2,
  IconDots,
  IconFingerprint,
  type IconProps,
} from '@tabler/icons-react'
import type { FC } from 'react'

const MAP: Record<string, FC<IconProps>> = {
  home: IconHome,
  'trending-up': IconTrendingUp,
  coin: IconCoin,
  plant: IconPlant2,
  dots: IconDots,
  fingerprint: IconFingerprint,
}

export function Icon({ name, ...props }: { name: string } & IconProps) {
  const C = MAP[name] ?? IconDots
  return <C stroke={1.6} {...props} />
}
