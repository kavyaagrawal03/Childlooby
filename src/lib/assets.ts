import welcomeHeroKid from '@/src/assets/images/welcome_hero_kid_1798265580661.jpg';
import worldAlphabetGarden from '@/src/assets/images/world_alphabet_garden_1798265580623.jpg';
import worldNumberKingdom from '@/src/assets/images/world_number_kingdom_1798265580842.jpg';
import worldSciencePlanet from '@/src/assets/images/world_science_planet_1798265581046.jpg';
import worldReadingForest from '@/src/assets/images/world_reading_forest_1798265581067.jpg';
import worldCreativityStudio from '@/src/assets/images/world_creativity_studio_1798265581668.jpg';
import heroGirlStudent from '@/src/assets/images/hero_girl_student_1798267616536.jpg';
import heroBoyStudent from '@/src/assets/images/hero_boy_student_1798267616732.jpg';
import orbitCardMaths from '@/src/assets/images/orbit_card_maths_1798267617159.jpg';
import orbitCardReading from '@/src/assets/images/orbit_card_reading_1798267617535.jpg';
import orbitCardScience from '@/src/assets/images/orbit_card_science_1798267618085.jpg';
import type { GenderOption } from '@/src/types';

export const ASSETS = {
  welcomeHeroKid,
  worldAlphabetGarden,
  worldNumberKingdom,
  worldSciencePlanet,
  worldReadingForest,
  worldCreativityStudio,
  heroGirlStudent,
  heroBoyStudent,
  orbitCardMaths,
  orbitCardReading,
  orbitCardScience,
} as const;

export function getHeroCharacterSrc(gender?: GenderOption): string {
  return gender === 'boy' ? ASSETS.heroBoyStudent : ASSETS.heroGirlStudent;
}

export function getHeroCharacterLabel(gender?: GenderOption): string {
  return gender === 'boy' ? 'Boy Explorer' : 'Girl Explorer';
}

