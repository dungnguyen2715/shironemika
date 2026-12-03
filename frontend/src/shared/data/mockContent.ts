import type { AchievementItem, EventItem, NewsItem, SiteContent } from '../types';

export const initialSiteContent: SiteContent = {
  heroEyebrow: {
    vi: 'VIRTUAL TALENT · CA HÁT · SÁNG TẠO',
    en: 'VIRTUAL TALENT · VOCALIST · CREATOR',
  },
  heroTitle: 'Shirone Mika',
  heroJapaneseName: '白音ミカ',
  heroTagline: {
    vi: 'Ánh sao tuyết lặng lẽ ngân vang giữa bầu trời đêm. Cùng Mika chia sẻ âm nhạc, những buổi trò chuyện ấm áp và các vật phẩm kỷ niệm được chăm chút tỉ mỉ.',
    en: 'A quiet snow-star melody resonating across the night sky. Join Mika for heartfelt music, cozy late-night streams, and thoughtfully crafted official goods.',
  },
  heroStatusBadge: {
    vi: 'Đang hoạt động · Debut 25.07.2023',
    en: 'Active · Debuted July 25, 2023',
  },
  aboutIntro: {
    vi: 'Xin chào, mình là Shirone Mika — một VTuber độc lập yêu thích ca hát, kể chuyện và sáng tạo những trải nghiệm nghệ thuật mang sắc màu ánh sao tuyết.',
    en: 'Hello, I am Shirone Mika — an independent VTuber passionate about singing, storytelling, and crafting starlit creative experiences.',
  },
  aboutLoreTitle: {
    vi: 'Câu chuyện nhân vật',
    en: 'Character Lore',
  },
  aboutLore: {
    vi: 'Sinh ra từ một mảnh tinh vân tuyết rơi lạc xuống thư viện cổ trên đỉnh đồi sao băng, Shirone Mika lưu giữ những giai điệu bị lãng quên trong chiếc đèn lồng pha lê. Mỗi buổi phát sóng là một trang nhật ký mới nơi Mika lắng nghe câu chuyện của khán giả và dệt nên ký ức chung dưới ánh trăng.',
    en: 'Born from a drifting snow-nebula shard that settled inside an observatory library, Shirone Mika preserves forgotten melodies inside a crystal lantern. Each broadcast opens a new journal page where Mika listens to her community and weaves shared memories under starlight.',
  },
  aboutGoalsTitle: {
    vi: 'Mục tiêu & Định hướng',
    en: 'Goals & Direction',
  },
  aboutGoals: {
    vi: 'Mục tiêu dài hạn của Mika là phát hành các sản phẩm âm nhạc nguyên bản, tổ chức mini-concert trực tuyến định kỳ và xây dựng không gian giao lưu thân thiện, nơi mọi người có thể tìm thấy sự bình yên sau một ngày dài.',
    en: 'Mika’s long-term vision centers on releasing original music projects, hosting seasonal virtual mini-concerts, and nurturing a welcoming space where listeners can unwind after a long day.',
  },
  aboutDirection: {
    vi: 'Nội dung trọng tâm xoay quanh các buổi Acoustic Singing, Music Cover song ngữ Việt – Nhật – Anh, trò chuyện đêm muộn (Zatsudan), trải nghiệm game cốt truyện nhẹ nhàng và tham gia giao lưu tại các lễ hội cộng đồng VTuber.',
    en: 'Core activities center around Acoustic Singing sessions, Vietnamese–Japanese–English vocal covers, late-night Zatsudan chats, story-driven cozy games, and community appearances at VTuber festivals.',
  },
  characterMeta: {
    debutDate: '25 / 07 / 2023',
    birthday: '12 / 12',
    height: '156 cm',
    oshiMark: '✦❄',
    fanName: {
      vi: 'Mikazuki / Tinh Tú Nhỏ',
      en: 'Mikazuki / Little Stars',
    },
    languages: {
      vi: 'Tiếng Việt · Tiếng Anh · Tiếng Nhật (cơ bản)',
      en: 'Vietnamese · English · Basic Japanese',
    },
    affiliation: {
      vi: 'VTuber Độc Lập',
      en: 'Independent VTuber',
    },
  },
  contactEmail: 'contact@shironemika.mock',
  contactNote: {
    vi: 'Liên hệ công việc, tài trợ, hợp tác âm nhạc hoặc hỗ trợ đơn hàng merchandise qua email bên dưới. Mika sẽ phản hồi trong vòng 2–3 ngày làm việc.',
    en: 'For business inquiries, collaborations, music commissions, or merchandise support, please reach out via the email below. Replies typically arrive within 2–3 business days.',
  },
  socials: {
    youtube: 'https://www.youtube.com/@shironemika',
    x: 'https://x.com/shironemika',
    facebook: 'https://www.facebook.com/shironemika',
    tiktok: 'https://www.tiktok.com/@shironemika',
  },
};

export const initialNews: NewsItem[] = [
  {
    id: 'news-1',
    date: '2026-11-28',
    tag: { vi: 'Merchandise', en: 'Merchandise' },
    title: {
      vi: 'Mở bán chính thức Bộ sưu tập Starlight Winter 2026',
      en: 'Official Launch: Starlight Winter 2026 Collection',
    },
    summary: {
      vi: 'Mini album đầu tay, Acrylic Standee phiên bản Starlight và bộ tranh in nghệ thuật đã có mặt tại cửa hàng chính thức với số lượng có sẵn.',
      en: 'Mika’s debut mini-album, Starlight Acrylic Standee, and fine art prints are now in stock at the official boutique.',
    },
  },
  {
    id: 'news-2',
    date: '2026-11-12',
    tag: { vi: 'Âm nhạc', en: 'Music' },
    title: {
      vi: 'MV Cover mới "Snowflake Nocturne" cán mốc 50.000 lượt xem',
      en: 'New Cover MV "Snowflake Nocturne" Surpasses 50,000 Views',
    },
    summary: {
      vi: 'Cảm ơn các Tinh Tú Nhỏ đã lắng nghe và chia sẻ bản phối acoustic đặc biệt nhân dịp đầu đông.',
      en: 'Thank you Little Stars for listening and sharing this special early-winter acoustic arrangement.',
    },
  },
  {
    id: 'news-3',
    date: '2026-10-20',
    tag: { vi: 'Cập nhật', en: 'Update' },
    title: {
      vi: 'Ra mắt bản mẫu Website chính thức của Shirone Mika',
      en: 'Previewing the Official Shirone Mika Website Prototype',
    },
    summary: {
      vi: 'Không gian mới tập trung hóa hồ sơ nhân vật, thư viện YouTube và cửa hàng vật phẩm chính hãng.',
      en: 'A unified home bringing together character lore, YouTube archives, and official merchandise.',
    },
  },
];

export const initialAchievements: AchievementItem[] = [
  {
    id: 'ach-1',
    date: '2023-07-25',
    title: {
      vi: 'Debut chính thức trên YouTube',
      en: 'Official YouTube Debut',
    },
    description: {
      vi: 'Buổi phát sóng ra mắt đầu tiên thu hút hơn 1.200 người xem trực tiếp cùng bản cover mở màn.',
      en: 'First debut stream welcomed over 1,200 concurrent viewers alongside an opening vocal performance.',
    },
    imageLabel: 'DEBUT 2023',
    imageUrl: '/mock/mika-character.jpg',
  },
  {
    id: 'ach-2',
    date: '2024-03-15',
    title: {
      vi: 'Đạt cột mốc 10.000 người đăng ký',
      en: '10,000 Subscribers Milestone',
    },
    description: {
      vi: 'Tổ chức marathon ca hát 4 tiếng tri ân cộng đồng và ra mắt bộ sticker biểu cảm mới.',
      en: 'Celebrated with a 4-hour singing relay stream and unveiled a new custom emote set.',
    },
    imageLabel: '10K STARS',
    imageUrl: '/mock/celestial-stage.jpg',
  },
  {
    id: 'ach-3',
    date: '2025-07-25',
    title: {
      vi: 'Kỷ niệm 2 năm hoạt động & Trang phục Galaxy',
      en: '2nd Anniversary & Galaxy Outfit Reveal',
    },
    description: {
      vi: 'Giới thiệu tạo hình Live2D Galaxy Mode cùng mini showcase âm nhạc trực tuyến.',
      en: 'Unveiled the Galaxy Mode Live2D outfit during an anniversary virtual showcase.',
    },
    imageLabel: '2ND ANNIV',
    imageUrl: '/mock/merch-standee.jpg',
  },
  {
    id: 'ach-4',
    date: '2026-09-08',
    title: {
      vi: 'Vượt mốc 24.600 người đăng ký kênh',
      en: 'Surpassed 24.6K YouTube Subscribers',
    },
    description: {
      vi: 'Tiếp tục mở rộng chuỗi nội dung âm nhạc song ngữ và chuẩn bị phát hành album vật lý đầu tiên.',
      en: 'Expanded bilingual vocal releases and prepared the first physical mini-album release.',
    },
    imageLabel: '24.6K SUBS',
    imageUrl: '/mock/merch-album.jpg',
  },
];

export const initialEvents: EventItem[] = [
  {
    id: 'evt-1',
    name: {
      vi: 'Starlight Winter Acoustic Night 2026',
      en: 'Starlight Winter Acoustic Night 2026',
    },
    date: '2026-12-24',
    location: {
      vi: 'YouTube Live · Trực tuyến',
      en: 'YouTube Live · Online',
    },
    category: 'online',
    status: 'upcoming',
    description: {
      vi: 'Đêm nhạc Giáng Sinh ấm cúng với danh sách 12 ca khúc acoustic cùng khách mời bất ngờ.',
      en: 'A cozy Christmas Eve acoustic set featuring 12 live songs and surprise guest appearances.',
    },
    imageLabel: 'WINTER LIVE',
    imageUrl: '/mock/celestial-stage.jpg',
  },
  {
    id: 'evt-2',
    name: {
      vi: 'Vietnam VTuber Harmony Festival 2026',
      en: 'Vietnam VTuber Harmony Festival 2026',
    },
    date: '2026-08-17',
    location: {
      vi: 'TP. Hồ Chí Minh · Booth B12',
      en: 'Ho Chi Minh City · Booth B12',
    },
    category: 'festival',
    status: 'completed',
    description: {
      vi: 'Tham gia sân khấu cộng đồng, giao lưu trực tiếp qua màn hình LED và trưng bày standee mẫu.',
      en: 'Performed on the community stage, hosted a live LED meet-and-greet, and previewed merchandise prototypes.',
    },
    imageLabel: 'HARMONY FEST',
    imageUrl: '/mock/merch-standee.jpg',
  },
  {
    id: 'evt-3',
    name: {
      vi: 'Moonlit Melody Relay Collab',
      en: 'Moonlit Melody Relay Collab',
    },
    date: '2025-11-09',
    location: {
      vi: 'YouTube Relay · Trực tuyến',
      en: 'YouTube Relay · Online',
    },
    category: 'online',
    status: 'completed',
    description: {
      vi: 'Chương trình hát tiếp sức quy tụ 8 VTuber độc lập Việt Nam với chủ đề bầu trời đêm.',
      en: 'A collaborative singing relay uniting 8 Vietnamese independent VTubers around a night-sky theme.',
    },
    imageLabel: 'RELAY 2025',
    imageUrl: '/mock/merch-print.jpg',
  },
  {
    id: 'evt-4',
    name: {
      vi: 'Lễ kỷ niệm Debut 2 năm · Midnight Starlight Special',
      en: '2nd Debut Anniversary · Midnight Starlight Special',
    },
    date: '2025-07-25',
    location: {
      vi: 'YouTube Premiere · Trực tuyến',
      en: 'YouTube Premiere · Online',
    },
    category: 'online',
    status: 'completed',
    description: {
      vi: 'Buổi phát sóng đặc biệt nhìn lại hành trình 2 năm hoạt động cùng phần trình diễn bản phối mới và công bố mẫu Acrylic Standee kỷ niệm.',
      en: 'A 2nd anniversary celebration revisiting two years of streams with a newly arranged acoustic medley and commemorative standee reveal.',
    },
    imageLabel: '2ND ANNIV',
    imageUrl: '/mock/mika-character.jpg',
  },
];
