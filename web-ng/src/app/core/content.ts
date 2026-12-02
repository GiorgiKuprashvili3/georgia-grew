// All page copy lives in src/content/*.json, not in templates.
// Reason: etl/check_story_text.py reads the same files and fails the build if a number in the
// text isn't in story.json. One source for the words, checked by the same pipeline as the data.
import en from '../../content/en.json';
import ka from '../../content/ka.json';
import stepsJson from '../../content/steps.json';

export type Lang = 'en' | 'ka';
export type Content = typeof en;
export type HtmlKey = keyof Content['html'];
/** UI strings, minus `pr` (the slider preset labels, an array). */
export type UiKey = Exclude<keyof Content['ui'], 'pr'>;
export type NameSize = 'full' | 'short' | 'tiny';

// `satisfies Content` makes the compiler check that ka.json has every key en.json has,
// so a missing Georgian string fails `ng build`, not just the Python check.
export const CONTENT: Record<Lang, Content> = { en, ka: ka satisfies Content };

export type SceneId = 'bridge' | 'regions' | 'munis' | 'comp' | 'urban' | 'age' | 'cit' | 'proj';

/** One scroll step: which text block it shows, and which chart scene + sub-step it drives. */
export interface StepDef {
  key: HtmlKey;
  scene: SceneId;
  s: number;
}

export const STEPS = stepsJson as StepDef[];
