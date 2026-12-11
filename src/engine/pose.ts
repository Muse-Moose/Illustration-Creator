import type { BodyPose } from './types';

/** Body poses where the person sits (lower hips, legs forward). */
export const isSeated = (b: BodyPose) => b === 'sit' || b === 'sitcross' || b === 'wheelchair';
