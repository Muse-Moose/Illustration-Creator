// Colour roles. Art never uses raw hex: every fill names a role, and the
// colour engine resolves roles to hex from the user's (up to) 3 colours.

export type AccentRole = 'a1' | 'a2' | 'a3';
export type NeutralRole = 'paper' | 'n1' | 'n2' | 'n3' | 'n4' | 'n5' | 'beige' | 'brown';
/** Roles a user can pick for things that "could be any colour" (clothes, props). */
export type PaintRole = AccentRole | NeutralRole;

export type SkinTone = 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
export type HairColour = 'black' | 'darkbrown' | 'brown' | 'grey' | 'white';

export interface Palette {
  ink: string;
  paper: string;
  n1: string; n2: string; n3: string; n4: string; n5: string;
  beige: string; brown: string;
  wood: string; woodDark: string;
  leaf: string; leafDark: string;
  a1: string; a2: string; a3: string;
  /** Light tints of each accent, for backgrounds and large quiet areas. */
  a1Soft: string; a2Soft: string; a3Soft: string;
  skin: Record<SkinTone, string>;
  skinShade: Record<SkinTone, string>;
  hair: Record<HairColour, string>;
}

// ---- Characters -----------------------------------------------------------

export type Age = 'child' | 'adult' | 'older';
export type BodyPose = 'stand' | 'stride' | 'walk' | 'sit' | 'sitcross' | 'wheelchair';
export type ArmPose = 'down' | 'wave' | 'hold' | 'talk' | 'present' | 'cross' | 'hips' | 'cheer' | 'think' | 'type' | 'lap';
export type Holding = 'none' | 'phone' | 'tablet' | 'document' | 'mic' | 'cup' | 'pen';
export type Expression = 'happy' | 'smile' | 'neutral' | 'talking' | 'thinking' | 'worried' | 'surprised';
export type HairStyle = 'short' | 'side' | 'curly' | 'bun' | 'long' | 'ponytail' | 'balding' | 'curlyshort' | 'buzz';
export type TopStyle = 'tee' | 'longsleeve' | 'collar' | 'blazer' | 'tunic' | 'blouse';
export type BottomStyle = 'trousers' | 'shorts' | 'skirt' | 'longskirt';

export interface CharacterConfig {
  age: Age;
  body: BodyPose;
  arms: ArmPose;
  holding: Holding;
  expression: Expression;
  skin: SkinTone;
  hairStyle: HairStyle;
  hairColour: HairColour;
  hijab: boolean;
  hijabColour: PaintRole;
  glasses: boolean;
  stick: boolean;
  lanyard: boolean;
  top: TopStyle;
  topColour: PaintRole;
  bottom: BottomStyle;
  bottomColour: PaintRole;
  shoeColour: PaintRole;
  holdColour: PaintRole;
}

// ---- Scene ----------------------------------------------------------------

export type PropId =
  | 'table' | 'chair' | 'laptop' | 'phoneBig' | 'document' | 'certificate' | 'signDoc'
  | 'mic' | 'speech' | 'speechWave' | 'summary' | 'sparkle' | 'shield' | 'lock'
  | 'calendar' | 'chart' | 'plant' | 'house' | 'rocket' | 'clipboard' | 'folder'
  | 'magnifier' | 'bush' | 'cloud' | 'arrow' | 'heart' | 'clock';

export interface PropConfig {
  prop: PropId;
  colour: PaintRole;
  colour2: PaintRole;
}

export type BackdropShape = 'none' | 'blob' | 'circle' | 'arch' | 'ground';

export interface ItemBase {
  id: string;
  x: number;
  y: number;
  scale: number;
  flip: boolean;
}

export type Item =
  | (ItemBase & { kind: 'character'; character: CharacterConfig })
  | (ItemBase & { kind: 'prop'; prop: PropConfig });

export interface Scene {
  id: string;
  name: string;
  width: number;
  height: number;
  backdrop: BackdropShape;
  backdropColour: 'a1Soft' | 'a2Soft' | 'a3Soft' | 'n1';
  items: Item[];
}

export interface SavedScene {
  scene: Scene;
  colours: string[];
  savedAt: number;
}
