// the browser rounds to a power of two and stops at 32, or at 8 when it is old. 8 therefore says nothing.
// 16 can be 16 or 24, 32 can be 32 to 512
export function suggest(reported: number | undefined, sizes: number[]): number | undefined {
  if (!reported || reported === 8 || reported < 4) return undefined;
  return sizes.filter(s => s <= reported).sort((a, b) => b - a)[0] ?? sizes[0];
}
export const words = (reported: number) => (reported >= 32 ? 'Your browser says 32 GB or more. More? Choose it.' : `Your browser says about ${reported} GB. Not right? Choose it.`);
