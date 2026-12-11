// The contract every body part follows, so parts can be built and reviewed
// on their own and then assembled into people.
//
// 1. Views. Every part is drawn in two views:
//    - 'front': facing the viewer.
//    - 'turn':  a three-quarter turn, facing towards +x (the viewer's right).
//    A person facing left is the 'turn' view mirrored by the item flip.
// 2. Local space. Each part has its own origin at its connection point, in
//    scene units (an adult is about 300 units tall):
//    - head:  (0,0) is where the neck meets the chin; the head sits above.
//    - torso: (0,0) is the base of the neck; shoulders and hips are exported.
//    - arm:   shoulder, elbow and wrist points; drawn from shoulder down.
//    - leg:   hip, knee and ankle points; drawn from hip down.
//    - hand / shoe: (0,0) is the wrist / ankle.
// 3. Drawing. Flat fills, every shape inside <Outlined>, one line weight
//    (LINE), colours only from palette roles. No raw hex in parts except
//    pure white for teeth and eye highlights.

export type View = 'front' | 'turn';
export type Pt = readonly [number, number];

/** Where the facial features centre in each view (x offset). */
export const FACE_X: Record<View, number> = { front: 0, turn: 5 };
