const PRODUCT_IMAGE_POOL: string[] = [
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=60', // watch / minimal gadget
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=60', // headphones
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=60', // shoes
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=60', // camera
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=60', // sofa / living
  'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=60', // perfume / bottle
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=60', // books
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=60', // phone
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=60', // laptop
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=60', // bag
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=60', // home decor
  'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=800&q=60', // apparel / shoe
];

const pickImageByTitle = (title: string): string => {
  const normalized = title.trim().toLowerCase();
  if (!normalized) return PRODUCT_IMAGE_POOL[0];

  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return PRODUCT_IMAGE_POOL[hash % PRODUCT_IMAGE_POOL.length];
};

export const getListingImage = (
  category = '',
  existingUrl?: string,
  type?: 'SERVICE' | 'PRODUCT',
  title = ''
): string => {
  if (existingUrl) return existingUrl;

  const titleKey = title.trim().toLowerCase();
  const catKey = category.trim().toLowerCase();
  const combined = `${titleKey} ${catKey}`;

  if (type === 'PRODUCT') {
    if (titleKey.includes('watch')) {
      return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('phone') || titleKey.includes('mobile')) {
      return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('laptop') || titleKey.includes('computer')) {
      return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('headphone') || titleKey.includes('earbud') || titleKey.includes('speaker')) {
      return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('camera')) {
      return 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('shoe') || titleKey.includes('sneaker')) {
      return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('bag') || titleKey.includes('backpack')) {
      return 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=60';
    }
    if (titleKey.includes('book') || titleKey.includes('study')) {
      return 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=60';
    }
    if (combined.includes('vacum') || combined.includes('vacuum') || combined.includes('cleaner')) {
      return 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=60';
    }
    if (combined.includes('sofa') || combined.includes('chair') || combined.includes('furniture')) {
      return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=60';
    }
    if (combined.includes('fashion') || combined.includes('apparel') || combined.includes('dress') || combined.includes('shirt')) {
      return 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=60';
    }

    return pickImageByTitle(titleKey || catKey);
  }

  // SERVICE images
  if (combined.includes('repair') || combined.includes('handyman') || combined.includes('plumb')) {
    return 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=60';
  }
  if (combined.includes('clean')) {
    return 'https://images.unsplash.com/photo-1581578949510-fa7315c4c350?auto=format&fit=crop&w=800&q=60';
  }
  if (combined.includes('creative') || combined.includes('decor') || combined.includes('craft')) {
    return 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=60';
  }
  if (combined.includes('tech') || combined.includes('support')) {
    return 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=60';
  }

  return 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=60';
};