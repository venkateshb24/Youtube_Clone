export const demoVideos = [
  {
    _id: 'demo-1',
    title: 'Build a YouTube Clone Dashboard in One Weekend',
    description:
      'A fast-paced walkthrough showing layout systems, upload flow design, and a polished creator dashboard concept.',
    category: 'technology',
    views: 18420,
    likesCount: 1240,
    dislikesCount: 18,
    createdAt: '2026-04-01T09:30:00.000Z',
    sourcePath: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    thumbnailPath: null,
    owner: {
      _id: 'demo-channel-1',
      channelName: 'Pixel Forge',
      subscribersCount: 18200,
      avatar: null,
    },
    variants: [
      {
        quality: '720p',
        path: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      },
    ],
  },
  {
    _id: 'demo-2',
    title: 'Ambient Coding Session for MERN Projects',
    description:
      'A calm focus session with project planning, terminal organization, and front-to-back implementation rhythm.',
    category: 'education',
    views: 9320,
    likesCount: 880,
    dislikesCount: 9,
    createdAt: '2026-03-30T18:00:00.000Z',
    sourcePath: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnailPath: null,
    owner: {
      _id: 'demo-channel-2',
      channelName: 'Code Atlas',
      subscribersCount: 9100,
      avatar: null,
    },
    variants: [
      {
        quality: '720p',
        path: 'https://www.w3schools.com/html/mov_bbb.mp4',
      },
    ],
  },
  {
    _id: 'demo-3',
    title: 'Studio Lighting and Thumbnail Framing Basics',
    description:
      'Creator tips for getting stronger thumbnails, better framing, and cleaner watch-page retention signals.',
    category: 'lifestyle',
    views: 12100,
    likesCount: 1030,
    dislikesCount: 14,
    createdAt: '2026-03-28T12:00:00.000Z',
    sourcePath: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    thumbnailPath: null,
    owner: {
      _id: 'demo-channel-3',
      channelName: 'Frame Theory',
      subscribersCount: 14300,
      avatar: null,
    },
    variants: [
      {
        quality: '1080p',
        path: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      },
    ],
  },
  {
    _id: 'demo-4',
    title: 'Gaming Highlights with Smooth Motion Cuts',
    description:
      'A creator-focused edit breakdown covering transitions, punch-ins, and pacing for short-form highlight reels.',
    category: 'gaming',
    views: 28100,
    likesCount: 2210,
    dislikesCount: 25,
    createdAt: '2026-03-26T16:40:00.000Z',
    sourcePath: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnailPath: null,
    owner: {
      _id: 'demo-channel-4',
      channelName: 'Respawn Lab',
      subscribersCount: 28000,
      avatar: null,
    },
    variants: [
      {
        quality: '720p',
        path: 'https://www.w3schools.com/html/mov_bbb.mp4',
      },
    ],
  },
];

export const demoComments = [
  {
    _id: 'demo-comment-1',
    content: 'This layout direction feels portfolio-ready already.',
    user: { channelName: 'UI Critique Daily' },
    replies: [{ _id: 'demo-reply-1', content: 'That was the goal.', user: { channelName: 'PulseTube Team' } }],
  },
  {
    _id: 'demo-comment-2',
    content: 'Love the studio-first angle instead of copying default YouTube styling.',
    user: { channelName: 'Build Better Products' },
    replies: [],
  },
];

export function getDemoVideo(videoId) {
  return demoVideos.find((item) => item._id === videoId) || null;
}
