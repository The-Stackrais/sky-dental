import ar from './data/content.ar.json';
import en from './data/content.en.json';
import floors from './data/floors.json';
import doctors from './data/doctors.json';
import pages from './data/pages.json';
import reviews from './data/reviews.json';
import quotes from './data/quotes.json';
import stars from './data/stars.json';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export { floors, doctors, pages, quotes, reviews, stars };
export const content = { ar, en };

export const SITE = 'https://skydentalkw.com';
export const PHONE = '+96522085666';
export const PHONE_SHOWN = '+965 2208 5666';
export const EMAIL = 'info@skydentalkw.com';
export const INSTAGRAM = 'https://www.instagram.com/skydentalq8/';
export const LINKEDIN = 'https://www.linkedin.com/company/sky-dental-center-kuwait/';
export const GOOGLE = 'https://maps.google.com/?cid=16890357844599663788';
export const POINT = [29.3431868, 48.0795451];

// Turn on only after the clinic confirms the ministry allows it.
export const SHOW_INVISALIGN_BADGE = false;

export const pick = (item, key, lang) => item[key + (lang === 'ar' ? 'Ar' : 'En')];
export const url = (lang, slug = '', hash = '') => `/${lang === 'en' ? 'en/' : ''}${slug ? `${slug}/` : ''}${hash ? `#${hash}` : ''}`;
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
export const whatsapp = (message) => `https://wa.me/96522085666?text=${encodeURIComponent(message)}`;

// A photo appears by itself as soon as its file is in public/images. With a second file called name-sm.webp phones load the small one.
export const photo = (name) => (name && existsSync(resolve('public/images', name)) ? `/images/${name}` : null);
export const photoSet = (name, sizes) => {
  const small = photo(name.replace('.webp', '-sm.webp'));
  return small ? { srcSet: `${small} 760w, ${photo(name)} 1200w`, sizes } : {};
};
