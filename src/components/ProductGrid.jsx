const FLOWER_SHOP_URL = 'https://flowershop.arquesstudios.com';
const ASCATA_URL = 'https://apps.apple.com/us/app/ascata/id6751079885';
const SABER_URL = 'https://arques-studios.itch.io/saber';
const WHITE_PAPER = '/publications/Cent%20Isle%20White%20Paper.pdf';

const PRODUCTS = [
  {
    id: 'flower-shop',
    featured: true,
    title: 'The Flower Shop',
    accent: '#ffab2b',
    chips: ['Web', 'Virtual bouquet'],
    paragraphs: [
      'You build a virtual bouquet, write a card, and send it by text or link.',
      'Sending is free. No app to install.',
    ],
    image: {
      src: '/images/flower-shop.webp',
      width: 1600,
      height: 900,
      alt: 'Storefront icon for The Flower Shop',
    },
    cta: {
      href: FLOWER_SHOP_URL,
      label: 'Visit The Flower Shop',
      external: true,
    },
  },
  {
    id: 'one-second',
    title: 'One Second: Issue #1',
    accent: '#bf3a5b',
    chips: ['PC & Console'],
    status: 'Coming soon',
    paragraphs: [
      'One second is all it takes. Race through a living 3D comic book, rescuing civilians and outsmarting criminals. Issue #1 is coming soon.',
    ],
    image: {
      src: '/images/OneSecond.webp',
      width: 1200,
      height: 675,
      alt: 'Title art for One Second: Issue #1',
    },
  },
  {
    // Leave this card's copy and artwork as they are. No store link.
    id: 'handborne',
    title: 'Handborne',
    accent: '#d2504c',
    chips: ['PC', 'Platformer'],
    artFit: 'contain',
    paragraphs: [
      <>
        <strong>Handborne</strong> is an experimental platformer controlled through physical hand
        gestures captured by an ordinary webcam. Walk with two fingers. Jump with the motion of your
        hand.
      </>,
      'The game is the first public demonstration of MotionCore, a gesture-input system designed to translate physical movement into responsive gameplay. Handborne exists to test that mechanism in a real game and to explore how new forms of input can inspire new forms of game design.',
    ],
    image: {
      src: '/images/Handborne.webp',
      width: 1260,
      height: 1000,
      alt: 'Title art for Handborne',
    },
  },
  {
    id: 'the-sanctuary',
    title: 'The Sanctuary',
    accent: '#c0703a',
    chips: ['macOS'],
    status: 'Personal project',
    paragraphs: ['A personal co-op wildlife clinic project.'],
    image: {
      src: '/images/sanctuary.webp',
      width: 1600,
      height: 900,
      alt: 'Title art for The Sanctuary, a two-giraffe wildlife rescue clinic',
    },
  },
  {
    id: 'ascata',
    title: 'Ascata',
    accent: '#f08050',
    chips: ['iOS'],
    paragraphs: [
      'Ascata is an endless vertical platformer on iOS. Jump through factories, cityscapes, and forests.',
    ],
    image: {
      src: '/images/ascata.webp',
      width: 1600,
      height: 900,
      alt: 'Two screenshots of Ascata, an endless vertical platformer',
    },
    cta: {
      href: ASCATA_URL,
      label: 'Download on the App Store',
      external: true,
    },
  },
  {
    id: 'cent-isle',
    title: 'Cent Isle',
    accent: '#d4a820',
    chips: ['Mobile'],
    status: 'Coming soon',
    paragraphs: ['A financial literacy game about the intuition behind investing.'],
    image: {
      src: '/images/cent-isle.webp',
      width: 1600,
      height: 900,
      alt: 'Cent Isle scene with stacked blocks on a wooden platform',
    },
    cta: {
      href: WHITE_PAPER,
      label: 'Read the white paper',
      external: true,
    },
  },
  {
    id: 'crownlands',
    title: 'Crownlands',
    accent: '#4e9466',
    chips: ['Web'],
    status: 'Temporarily unavailable',
    paragraphs: [
      'A procedural map tool for players and dungeon masters. The generator is temporarily unavailable.',
    ],
    image: {
      src: '/images/crownlands.webp',
      width: 1600,
      height: 900,
      alt: 'A generated map from Crownlands',
    },
  },
  {
    id: 'saber',
    title: 'Saber',
    accent: '#ffab2b',
    chips: ['macOS'],
    status: 'In development',
    paragraphs: ['A downloadable tool for macOS. In development.'],
    image: {
      src: '/images/saber.webp',
      width: 1600,
      height: 900,
      alt: 'Saber, a macOS tool marked in development',
    },
    cta: {
      href: SABER_URL,
      label: 'View on itch.io',
      external: true,
    },
  },
];

function ProductCta({ cta }) {
  if (!cta) return null;
  if (!cta.external) {
    return (
      <a className="button button--primary" href={cta.href}>
        {cta.label}
      </a>
    );
  }
  return (
    <a className="button button--primary" href={cta.href} target="_blank" rel="noopener noreferrer">
      {cta.label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function ProductCard({ product }) {
  const hasAction = Boolean(product.status || product.cta);
  return (
    <article
      className={`product-card${product.featured ? ' product-card--featured' : ''}`}
      data-product={product.id}
      style={{ '--game-accent': product.accent }}
    >
      <div className={`product-art${product.artFit ? ` product-art--${product.artFit}` : ''}`}>
        <img
          src={product.image.src}
          width={product.image.width}
          height={product.image.height}
          alt={product.image.alt}
          decoding="async"
          loading="lazy"
        />
      </div>
      <div className="product-body">
        <h3>{product.title}</h3>
        <div className="game-meta">
          {product.chips.map((chip) => (
            <span className="badge" key={`${product.id}-${chip}`}>
              {chip}
            </span>
          ))}
        </div>
        {product.paragraphs.map((paragraph, index) => (
          <p key={`${product.id}-p-${index}`}>{paragraph}</p>
        ))}
        {hasAction && (
          <div className="product-action">
            {product.status && <p className="status-label">{product.status}</p>}
            <ProductCta cta={product.cta} />
          </div>
        )}
      </div>
    </article>
  );
}

function ProductGrid() {
  return (
    <section id="games" className="games" aria-labelledby="work-heading">
      <div className="section-heading" data-animate="">
        <h2 id="work-heading">Games and other work</h2>
        <p className="section-intro">Games, tools, and The Flower Shop.</p>
      </div>
      <div className="product-grid">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default ProductGrid;
