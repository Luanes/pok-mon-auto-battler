import type { Projectile } from '@/game/moves';

/** Pixel-like silhouettes, not recolored orbs. Orientation follows the attack direction. */
export function AttackProjectile({ shape, variant = 0 }: { shape: Projectile; variant?: number }) {
  const paths: Record<Exclude<Projectile,'bubble'>, string> = {
    flame: 'M3 17L9 13L6 6L18 12L22 4L25 13L38 16L29 22L20 25L9 23Z',
    crystal: 'M3 16L13 9L30 11L39 16L30 21L13 23ZM13 9L17 16L13 23M17 16H39',
    bolt: 'M2 10H18L12 17H27L21 24L40 13H24L30 7H10Z',
    waterjet: 'M1 13Q12 7 25 13L39 16L25 20Q12 26 1 20L9 17Z',
    thorn: 'M2 17L10 11L17 14L27 8L23 14L39 17L23 20L27 26L17 20L10 23Z',
    bat: 'M2 6L14 11L18 7L21 12L25 7L28 11L40 6L35 23L28 18L22 26L16 18L7 23Z',
    feather: 'M3 23L13 13L28 7L39 11L30 21L14 23ZM10 23L30 12M18 22L19 17M25 21L26 14',
    missile: 'M3 10L13 13L30 12L40 17L30 22L13 21L3 24L7 17ZM12 13V21M29 12V22',
    crescent: 'M7 3Q43 16 7 31Q25 16 7 3Z',
    sludge: 'M2 20Q2 10 10 15Q8 5 18 10Q24 5 29 14Q37 10 40 19L29 25L12 25Z',
    laser: 'M1 14H30L41 17L30 20H1ZM5 10H22M5 24H22',
    fish: 'M1 8L11 13Q25 5 39 17Q25 29 11 21L1 26L6 17ZM26 13L31 13M15 12L22 7',
    card: 'M8 4H33V29H8ZM12 8H29V25H12ZM20 11L26 17L20 23L14 17Z',
    star: 'M21 2L26 11L38 12L30 20L32 31L21 25L10 31L12 20L4 12L16 11Z',
  };
  return <svg viewBox="0 0 44 34" className={`attack-projectile projectile-${shape}`} aria-hidden="true" data-variant={variant % 3}>
    {shape === 'bubble' ? <><circle cx="28" cy="17" r="9"/><circle cx="11" cy="10" r="4"/><circle cx="7" cy="25" r="3"/><path d="M24 12Q28 8 32 12"/></> : <path d={paths[shape]}/>}
  </svg>;
}