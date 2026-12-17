import { useLocale } from '../../i18n/LocaleContext';
import type { Locale } from '../../i18n/locale';

export type KovaPhotoId =
  | 'hero'
  | 'monolito'
  | 'patio'
  | 'galeria'
  | 'terracota'
  | 'estudio';

export interface KovaPhotoAsset {
  id: KovaPhotoId;
  src: string;
  fileName: string;
  width: number;
  height: number;
  aspectRatio: string;
  alt: string;
  altEn: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export const KOVA_PHOTOS: Record<KovaPhotoId, KovaPhotoAsset> = {
  hero: {
    id: 'hero',
    src: '/atelier-kova/hero-pavilion.webp',
    fileName: 'hero-pavilion.webp',
    width: 1600,
    height: 1226,
    aspectRatio: '16 / 9',
    alt: 'Pavilhão de concreto aparente envolto por estrutura de vidro sobre espelho d’água em luz diurna',
    altEn: 'Exposed concrete pavilion wrapped in glass over a reflecting pool in daylight',
    author: 'Till Niermann',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Langen_Foundation_2,_2021.jpg',
  },
  monolito: {
    id: 'monolito',
    src: '/atelier-kova/proj-monolito.webp',
    fileName: 'proj-monolito.webp',
    width: 1280,
    height: 853,
    aspectRatio: '16 / 10',
    alt: 'Volume arquitetônico monolítico em concreto aparente com aberturas circulares e faixa metálica',
    altEn: 'Monolithic exposed concrete architectural volume with circular openings and metal band',
    author: 'Samuel Zeller',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Concrete_slab_architecture_(Unsplash).jpg',
  },
  galeria: {
    id: 'galeria',
    src: '/atelier-kova/proj-galeria.webp',
    fileName: 'proj-galeria.webp',
    width: 960,
    height: 1344,
    aspectRatio: '3 / 4',
    alt: 'Galeria interna com claraboias zenitais, brises verticais de madeira e piso claro',
    altEn: 'Interior gallery with zenithal skylights, vertical timber louvers, and light stone floor',
    author: 'seier+seier',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Alvar_aalto,_nordjyllands_kunstmuseum,_1958-1972_(3534607484).jpg',
  },
  patio: {
    id: 'patio',
    src: '/atelier-kova/proj-patio.webp',
    fileName: 'proj-patio.webp',
    width: 1280,
    height: 853,
    aspectRatio: '4 / 3',
    alt: 'Pórtico em concreto e travertino natural voltado para espelho d’água contínuo',
    altEn: 'Concrete and raw travertine portico opening toward a continuous reflecting pool',
    author: 'Michael Barera',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Fort_Worth_Cultural_District_June_2016_13_(Kimbell_Art_Museum).jpg',
  },
  terracota: {
    id: 'terracota',
    src: '/atelier-kova/proj-terracota.webp',
    fileName: 'proj-terracota.webp',
    width: 1280,
    height: 853,
    aspectRatio: '16 / 10',
    alt: 'Pavilhão de alvenaria cerâmica aparente delimitando pátio aberto sob luz solar direta',
    altEn: 'Exposed ceramic brick pavilion framing an open courtyard under direct sunlight',
    author: 'Tan tagle',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:JM_Siza_ClayPavilion_.jpg',
  },
  estudio: {
    id: 'estudio',
    src: '/atelier-kova/estudio-pavilhao.webp',
    fileName: 'estudio-pavilhao.webp',
    width: 1280,
    height: 863,
    aspectRatio: '3 / 2',
    alt: 'Vista interna através de caixilhos escuros para pátio em concreto aparente com sombra diagonal',
    altEn: 'Interior view through dark frames toward an exposed concrete courtyard with diagonal shadow',
    author: 'Till Niermann',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vitra_Conference_Pavilion_1.jpg',
  },
};

export const KOVA_PHOTO_LIST: KovaPhotoAsset[] = Object.values(KOVA_PHOTOS);

function getPhotoAlt(asset: KovaPhotoAsset, locale: Locale): string {
  return locale === 'en' ? asset.altEn : asset.alt;
}

interface KovaPhotoFrameProps {
  photoId: KovaPhotoId;
  eager?: boolean;
  className?: string;
}

export function KovaPhotoFrame({
  photoId,
  eager = false,
  className = '',
}: KovaPhotoFrameProps) {
  const { locale } = useLocale();
  const asset = KOVA_PHOTOS[photoId];
  const altText = getPhotoAlt(asset, locale);

  return (
    <div
      className={`kova-media-slot ${className}`.trim()}
      data-photo-id={asset.id}
      style={{ aspectRatio: asset.aspectRatio }}
    >
      <div className="kova-media-placeholder-text">
        [img: {altText} — {asset.fileName}]
      </div>
      <img
        src={asset.src}
        alt={altText}
        width={asset.width}
        height={asset.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="kova-photo-img"
      />
    </div>
  );
}
