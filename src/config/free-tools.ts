/**
 * Free Tool Registry
 *
 * Static definitions for all free utility tools available on ToolHive.
 * These tools are NOT stored in the database — they are code-only,
 * client-side utilities that anyone can use without authentication.
 */

export type FreeToolCategory = 'development' | 'text' | 'design' | 'security' | 'generators';

export interface FreeToolDefinition {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: FreeToolCategory;
  icon: string; // lucide-react icon name
  accentColor: string; // Tailwind CSS color class (e.g. 'blue')
  keywords: string[];
  relatedSlugs: string[];
  faqs: { question: string; answer: string }[];
  isNew?: boolean;
  isFeatured?: boolean;
}

export const FREE_TOOL_CATEGORIES: Record<
  FreeToolCategory,
  { label: string; icon: string; color: string }
> = {
  development: { label: 'Development', icon: 'Code2', color: 'blue' },
  text: { label: 'Text & Writing', icon: 'Type', color: 'emerald' },
  design: { label: 'Design', icon: 'Palette', color: 'violet' },
  security: { label: 'Security', icon: 'Shield', color: 'rose' },
  generators: { label: 'Generators', icon: 'Sparkles', color: 'amber' },
};

export const FREE_TOOLS: FreeToolDefinition[] = [
  // ─── Security ───
  {
    slug: 'password-generator',
    name: 'Password Generator',
    tagline: 'Generate cryptographically secure passwords instantly',
    description:
      'Create strong, random passwords with customizable length and character types. Uses the Web Crypto API for true randomness. Includes a real-time strength meter and batch generation.',
    category: 'security',
    icon: 'KeyRound',
    accentColor: 'rose',
    keywords: ['password', 'generator', 'secure', 'random', 'strong password', 'crypto'],
    relatedSlugs: ['hash-generator', 'uuid-generator', 'base64-encoder-decoder'],
    isFeatured: true,
    faqs: [
      {
        question: 'Are the generated passwords truly random?',
        answer:
          'Yes. We use the Web Crypto API (crypto.getRandomValues) which provides cryptographically strong random values, making the passwords unpredictable and secure.',
      },
      {
        question: 'Is my password stored anywhere?',
        answer:
          'No. All password generation happens entirely in your browser. Nothing is sent to our servers. We never see, store, or log any generated passwords.',
      },
      {
        question: 'How long should my password be?',
        answer:
          'Security experts recommend at least 16 characters. Our generator supports up to 128 characters. Longer passwords with mixed character types are exponentially harder to crack.',
      },
      {
        question: 'What makes a password strong?',
        answer:
          'A strong password uses a mix of uppercase letters, lowercase letters, numbers, and symbols. It should be at least 12-16 characters long and not contain dictionary words or personal information.',
      },
    ],
  },
  {
    slug: 'hash-generator',
    name: 'Hash Generator',
    tagline: 'Generate MD5, SHA-1, SHA-256, and SHA-512 hashes',
    description:
      'Compute cryptographic hashes of any text input using multiple algorithms simultaneously. Uses the native Web Crypto API — your data never leaves your browser.',
    category: 'security',
    icon: 'Fingerprint',
    accentColor: 'rose',
    keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha512', 'checksum', 'crypto', 'digest'],
    relatedSlugs: ['password-generator', 'base64-encoder-decoder', 'uuid-generator'],
    faqs: [
      {
        question: 'What is a hash function?',
        answer:
          'A hash function converts any input data into a fixed-size string of characters. The same input always produces the same hash, but you cannot reverse-engineer the original data from the hash.',
      },
      {
        question: 'Which hash algorithm should I use?',
        answer:
          'SHA-256 is recommended for most use cases. MD5 and SHA-1 are considered weak for security purposes but are still useful for checksums and data integrity verification.',
      },
      {
        question: 'Is my data sent to a server?',
        answer:
          'No. All hashing is performed locally in your browser using the Web Crypto API. Your data never leaves your device.',
      },
    ],
  },

  // ─── Development ───
  {
    slug: 'json-formatter',
    name: 'JSON Formatter & Validator',
    tagline: 'Format, validate, and minify JSON with syntax highlighting',
    description:
      'Paste raw JSON to instantly format it with customizable indentation, validate its structure, or minify it for production. Highlights syntax errors with line numbers.',
    category: 'development',
    icon: 'Braces',
    accentColor: 'blue',
    keywords: ['json', 'formatter', 'validator', 'minify', 'beautify', 'parse', 'lint'],
    relatedSlugs: ['base64-encoder-decoder', 'uuid-generator', 'case-converter'],
    isFeatured: true,
    faqs: [
      {
        question: 'What is JSON?',
        answer:
          'JSON (JavaScript Object Notation) is a lightweight data interchange format. It is easy for humans to read and write, and easy for machines to parse and generate.',
      },
      {
        question: 'What does this tool do?',
        answer:
          'It takes your raw JSON input and formats it with proper indentation for readability, validates that the JSON is syntactically correct, and can minify it by removing all whitespace.',
      },
      {
        question: 'Can it fix invalid JSON?',
        answer:
          'This tool will tell you exactly where the error is (line and character position), but it cannot automatically fix invalid JSON. You will need to correct the syntax yourself.',
      },
    ],
  },
  {
    slug: 'base64-encoder-decoder',
    name: 'Base64 Encoder/Decoder',
    tagline: 'Encode and decode Base64 strings instantly',
    description:
      'Convert text to Base64 encoding or decode Base64 strings back to plain text. Supports UTF-8 characters. Useful for embedding data in URLs, APIs, and configuration files.',
    category: 'development',
    icon: 'Binary',
    accentColor: 'blue',
    keywords: ['base64', 'encode', 'decode', 'binary', 'text', 'conversion', 'data uri'],
    relatedSlugs: ['json-formatter', 'hash-generator', 'uuid-generator'],
    faqs: [
      {
        question: 'What is Base64 encoding?',
        answer:
          'Base64 is a binary-to-text encoding scheme that represents binary data in an ASCII string format. It is commonly used to embed binary data in text-based formats like JSON, XML, and HTML.',
      },
      {
        question: 'When should I use Base64?',
        answer:
          'Base64 is useful when you need to embed binary data (like images or files) in text-based formats, transmit data through text-only channels, or store binary data in databases that only support text.',
      },
      {
        question: 'Does Base64 encrypt my data?',
        answer:
          'No. Base64 is an encoding scheme, not encryption. Anyone can decode a Base64 string. Do not use it to protect sensitive information.',
      },
    ],
  },
  {
    slug: 'uuid-generator',
    name: 'UUID Generator',
    tagline: 'Generate unique UUIDs (v4) in bulk',
    description:
      'Generate one or many RFC 4122 compliant version 4 UUIDs instantly. Perfect for database primary keys, API identifiers, and unique tokens. Copy individual UUIDs or all at once.',
    category: 'development',
    icon: 'Hash',
    accentColor: 'blue',
    keywords: ['uuid', 'guid', 'unique id', 'identifier', 'random', 'v4', 'rfc4122'],
    relatedSlugs: ['password-generator', 'hash-generator', 'json-formatter'],
    isNew: true,
    faqs: [
      {
        question: 'What is a UUID?',
        answer:
          'A UUID (Universally Unique Identifier) is a 128-bit identifier that is unique across space and time. Version 4 UUIDs are generated using random numbers and are the most commonly used type.',
      },
      {
        question: 'Are the generated UUIDs truly unique?',
        answer:
          'Yes. The probability of generating a duplicate UUID v4 is astronomically low — about 1 in 2^122 (5.3 × 10^36). You would need to generate 1 billion UUIDs per second for 86 years to have a 50% chance of one collision.',
      },
      {
        question: 'What format do the UUIDs follow?',
        answer:
          'The generated UUIDs follow the RFC 4122 version 4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx, where x is a random hex digit and y is one of 8, 9, a, or b.',
      },
    ],
  },
  {
    slug: 'case-converter',
    name: 'Case Converter',
    tagline: 'Convert text between camelCase, snake_case, kebab-case, and more',
    description:
      'Instantly convert text between 10 different case formats: UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and dot.case.',
    category: 'development',
    icon: 'CaseSensitive',
    accentColor: 'blue',
    keywords: [
      'case',
      'converter',
      'camelCase',
      'snake_case',
      'kebab-case',
      'PascalCase',
      'uppercase',
      'lowercase',
    ],
    relatedSlugs: ['word-counter', 'lorem-ipsum-generator', 'json-formatter'],
    faqs: [
      {
        question: 'What are the supported case formats?',
        answer:
          'We support 10 formats: UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and dot.case.',
      },
      {
        question: 'When would I need a case converter?',
        answer:
          'Case converters are essential for developers who need to convert variable names between programming conventions (camelCase for JavaScript, snake_case for Python), format CSS class names (kebab-case), or create environment variable names (CONSTANT_CASE).',
      },
    ],
  },

  // ─── Text & Writing ───
  {
    slug: 'word-counter',
    name: 'Word & Character Counter',
    tagline: 'Count words, characters, sentences, and estimate reading time',
    description:
      'Get real-time statistics for any text: word count, character count (with and without spaces), sentence count, paragraph count, estimated reading time, and speaking time. Includes keyword density analysis.',
    category: 'text',
    icon: 'FileText',
    accentColor: 'emerald',
    keywords: [
      'word count',
      'character count',
      'reading time',
      'text statistics',
      'word counter',
      'letter count',
    ],
    relatedSlugs: ['lorem-ipsum-generator', 'case-converter'],
    isFeatured: true,
    faqs: [
      {
        question: 'How is reading time calculated?',
        answer:
          'Reading time is estimated at 200 words per minute (average adult reading speed). Speaking time is estimated at 130 words per minute.',
      },
      {
        question: 'Does it count whitespace characters?',
        answer:
          'The tool shows both: characters including spaces and characters excluding spaces. This helps when you have strict character limits.',
      },
    ],
  },
  {
    slug: 'lorem-ipsum-generator',
    name: 'Lorem Ipsum Generator',
    tagline: 'Generate placeholder text for your designs and layouts',
    description:
      'Generate paragraphs, sentences, or words of Lorem Ipsum placeholder text. Customize the output count and choose whether to start with the classic "Lorem ipsum dolor sit amet..." opening.',
    category: 'text',
    icon: 'AlignLeft',
    accentColor: 'emerald',
    keywords: ['lorem ipsum', 'placeholder text', 'dummy text', 'filler text', 'lipsum', 'design'],
    relatedSlugs: ['word-counter', 'case-converter'],
    faqs: [
      {
        question: 'What is Lorem Ipsum?',
        answer:
          'Lorem Ipsum is dummy text used in the printing and typesetting industry since the 1500s. It is used as placeholder text to demonstrate the visual form of a document without relying on meaningful content.',
      },
      {
        question: 'Why use Lorem Ipsum instead of real text?',
        answer:
          'Using placeholder text helps designers focus on layout and typography without being distracted by readable content. It also prevents stakeholders from reviewing text instead of design.',
      },
    ],
  },

  // ─── Design ───
  {
    slug: 'color-palette-generator',
    name: 'Color Palette Generator',
    tagline: 'Generate beautiful, harmonious color palettes',
    description:
      'Create stunning color palettes using color theory harmonies: complementary, analogous, triadic, split-complementary, and monochromatic. Lock individual colors and regenerate the rest. Copy colors in HEX, RGB, or HSL format.',
    category: 'design',
    icon: 'Palette',
    accentColor: 'violet',
    keywords: [
      'color',
      'palette',
      'generator',
      'design',
      'hex',
      'rgb',
      'hsl',
      'complementary',
      'harmonious',
    ],
    relatedSlugs: ['lorem-ipsum-generator', 'case-converter'],
    isFeatured: true,
    isNew: true,
    faqs: [
      {
        question: 'What are color harmonies?',
        answer:
          'Color harmonies are combinations of colors that are visually pleasing together. They are based on their positions on the color wheel: complementary (opposite), analogous (adjacent), triadic (equally spaced), and monochromatic (same hue, different saturation/lightness).',
      },
      {
        question: 'What does locking a color do?',
        answer:
          'When you lock a color, it stays fixed while the rest of the palette regenerates around it. This is useful when you have a brand color and need a harmonious palette built around it.',
      },
      {
        question: 'What color formats are supported?',
        answer:
          'You can copy colors in HEX (#FF5733), RGB (rgb(255, 87, 51)), or HSL (hsl(11, 100%, 60%)) format.',
      },
    ],
  },

  // ─── Generators ───
  {
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    tagline: 'Generate QR codes from any text or URL',
    description:
      'Create QR codes instantly from any text, URL, email, or phone number. Customize the size and error correction level. Download as PNG for print or digital use.',
    category: 'generators',
    icon: 'QrCode',
    accentColor: 'amber',
    keywords: ['qr code', 'qr', 'barcode', 'generator', 'scan', 'url', 'link'],
    relatedSlugs: ['uuid-generator', 'password-generator'],
    isNew: true,
    faqs: [
      {
        question: 'What is a QR code?',
        answer:
          'A QR (Quick Response) code is a two-dimensional barcode that can store text, URLs, and other data. It can be scanned by smartphone cameras to quickly access the encoded information.',
      },
      {
        question: 'What is error correction?',
        answer:
          'Error correction allows a QR code to be read even if it is partially damaged or obscured. Higher levels (H) can recover up to 30% of data but create denser codes. Lower levels (L) recover 7% but are simpler.',
      },
      {
        question: 'What size should I use?',
        answer:
          'For digital use (websites, emails), 256×256 pixels is sufficient. For print materials (posters, business cards), use 512×512 or larger to ensure the code remains scannable.',
      },
    ],
  },
];

// ─── Helper Functions ───

/** Get a free tool definition by slug */
export function getFreeToolBySlug(slug: string): FreeToolDefinition | undefined {
  return FREE_TOOLS.find((t) => t.slug === slug);
}

/** Get all free tools in a specific category */
export function getFreeToolsByCategory(category: FreeToolCategory): FreeToolDefinition[] {
  return FREE_TOOLS.filter((t) => t.category === category);
}

/** Get related tools for a given tool slug */
export function getRelatedTools(slug: string): FreeToolDefinition[] {
  const tool = getFreeToolBySlug(slug);
  if (!tool) return [];
  return tool.relatedSlugs
    .map((s) => getFreeToolBySlug(s))
    .filter((t): t is FreeToolDefinition => t !== undefined);
}

/** Get all free tool slugs (for sitemap generation) */
export function getAllFreeToolSlugs(): string[] {
  return FREE_TOOLS.map((t) => t.slug);
}

/** Get featured free tools */
export function getFeaturedFreeTools(): FreeToolDefinition[] {
  return FREE_TOOLS.filter((t) => t.isFeatured);
}

/** Search free tools by query (fuzzy matching on name, tagline, keywords, category) */
export function searchFreeTools(query: string): FreeToolDefinition[] {
  if (!query.trim()) return FREE_TOOLS;
  const q = query.toLowerCase().trim();
  return FREE_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.tagline.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.toLowerCase().includes(q))
  ).sort((a, b) => {
    // Prioritize name matches
    const aNameMatch = a.name.toLowerCase().includes(q) ? 0 : 1;
    const bNameMatch = b.name.toLowerCase().includes(q) ? 0 : 1;
    return aNameMatch - bNameMatch;
  });
}
