import { AvatarConfig, FarmLogEntry, MailItem } from '../types/game';
import { DEFAULT_AVATAR_CONFIG } from './avatarConfig';

export interface PlayerLookupResult {
  found: boolean;
  online: boolean;
  isSample?: boolean;
  userId: string;
  name?: string;
  level?: number;
  avatar?: string;
  avatarConfig?: AvatarConfig;
}

/**
 * Sample classmate directory used as fallback when offline / testing locally without live cloud record.
 */
export const SAMPLE_PLAYERS_DIRECTORY: Array<{
  userId: string;
  name: string;
  level: number;
  avatar: string;
  avatarConfig: AvatarConfig;
}> = [
  {
    userId: '10C8_MinhAnh',
    name: 'Minh Anh 10C8',
    level: 11,
    avatar: '👩‍🌾',
    avatarConfig: {
      ...DEFAULT_AVATAR_CONFIG,
      skin: 'fair',
      eyes: 'sparkle',
      eyeColor: 'dark_brown',
      mouth: 'smile',
      blush: true,
      hairStyle: 'ponytail',
      hairColor: 'chestnut',
      shirtColor: '#f472b6',
      hat: 'sunhat',
      scarf: 'mint',
    },
  },
  {
    userId: '10C8_GiaBao',
    name: 'Gia Bảo 10C8',
    level: 9,
    avatar: '👨‍🌾',
    avatarConfig: {
      ...DEFAULT_AVATAR_CONFIG,
      skin: 'warm',
      eyes: 'happy',
      eyeColor: 'espresso' as AvatarConfig['eyeColor'],
      mouth: 'grin',
      hairStyle: 'spiky',
      hairColor: 'black',
      shirtColor: '#38bdf8',
      hat: 'cap',
      scarf: 'red',
    },
  },
  {
    userId: '10C8_KhanhLinh',
    name: 'Khánh Linh 10C8',
    level: 14,
    avatar: '👧',
    avatarConfig: {
      ...DEFAULT_AVATAR_CONFIG,
      skin: 'ivory',
      eyes: 'gentle',
      eyeColor: 'violet',
      mouth: 'cat',
      blush: true,
      hairStyle: 'long',
      hairColor: 'sakura',
      shirtColor: '#a78bfa',
      hat: 'none',
      scarf: 'gold',
    },
  },
  {
    userId: '10C8_DucAnh',
    name: 'Đức Anh 10C8',
    level: 7,
    avatar: '🧑',
    avatarConfig: {
      ...DEFAULT_AVATAR_CONFIG,
      skin: 'tan',
      eyes: 'cool',
      eyeColor: 'amber',
      mouth: 'smirk',
      hairStyle: 'side_bangs',
      hairColor: 'blue_black',
      shirtColor: '#34d399',
      hat: 'straw',
      scarf: 'none',
    },
  },
  {
    userId: '10C8_NgocHa',
    name: 'Ngọc Hà 10C8',
    level: 16,
    avatar: '👩‍🦰',
    avatarConfig: {
      ...DEFAULT_AVATAR_CONFIG,
      skin: 'peach',
      eyes: 'wink',
      eyeColor: 'emerald',
      mouth: 'soft_smile',
      blush: true,
      hairStyle: 'bob',
      hairColor: 'auburn',
      shirtColor: '#fb923c',
      hat: 'sunhat',
      scarf: 'red',
    },
  },
];

// Fix invalid eyeColor fallback on GiaBao cleanly
SAMPLE_PLAYERS_DIRECTORY[1].avatarConfig.eyeColor = 'dark_brown';

export function createDefaultSampleMailbox(toId: string): MailItem[] {
  const now = Date.now();
  return [
    {
      id: `mail_sys_welcome_${toId}`,
      fromId: 'system',
      fromName: 'Ban Quản Lý Nông Trại',
      fromLevel: 99,
      fromAvatar: '🏡',
      toId,
      type: 'system',
      title: 'Chào mừng đến với Hòm Thư Nông Trại!',
      content:
        'Giờ đây bạn có thể gửi tin nhắn cho bạn bè cùng lớp, kết bạn 2 chiều bằng ID, và mời nhau cùng hoàn thành đơn hàng hoặc nhiệm vụ hợp tác!',
      status: 'unread',
      createdAt: now - 1000 * 60 * 35,
    },
    {
      id: `mail_msg_minhanh_${toId}`,
      fromId: '10C8_MinhAnh',
      fromName: 'Minh Anh 10C8',
      fromLevel: 11,
      fromAvatar: '👩‍🌾',
      fromAvatarConfig: SAMPLE_PLAYERS_DIRECTORY[0].avatarConfig,
      toId,
      type: 'message',
      title: 'Ghé vườn dâu của mình nhé!',
      content: 'Hôm nay mình vừa mở thêm 2 ô Đất Đỏ và trồng đầy dâu tây, rảnh ghé qua chơi nha 🍓',
      status: 'unread',
      createdAt: now - 1000 * 60 * 18,
    },
    {
      id: `mail_req_giabao_${toId}`,
      fromId: '10C8_GiaBao',
      fromName: 'Gia Bảo 10C8',
      fromLevel: 9,
      fromAvatar: '👨‍🌾',
      fromAvatarConfig: SAMPLE_PLAYERS_DIRECTORY[1].avatarConfig,
      toId,
      type: 'friend_request',
      title: 'Lời mời kết bạn',
      content: 'Chào bạn! Kết bạn với mình để tưới cây giúp nhau và trao đổi nông sản nhé!',
      status: 'unread',
      createdAt: now - 1000 * 60 * 12,
    },
    {
      id: `mail_quest_khanhlinh_${toId}`,
      fromId: '10C8_KhanhLinh',
      fromName: 'Khánh Linh 10C8',
      fromLevel: 14,
      fromAvatar: '👧',
      fromAvatarConfig: SAMPLE_PLAYERS_DIRECTORY[2].avatarConfig,
      toId,
      type: 'quest_invite',
      title: 'Mời hợp tác: Bảng Đơn Hàng',
      content: 'Mình đang cần thêm người chạy đơn hàng buổi chiều để cùng nhận thưởng Vàng & XP!',
      payload: {
        kind: 'order_help',
        rewardHint: '+30 Vàng & +25 XP hợp tác',
        targetTab: 'orders',
      },
      status: 'unread',
      createdAt: now - 1000 * 60 * 5,
    },
  ];
}

export function createDefaultFarmLogs(): FarmLogEntry[] {
  const now = Date.now();
  return [
    {
      id: 'log_init_1',
      category: 'harvest',
      icon: '🌾',
      text: 'Chào mừng bạn bắt đầu nhật ký Nông Trại Ký Ức!',
      createdAt: now - 1000 * 60 * 40,
    },
    {
      id: 'log_init_2',
      category: 'help',
      icon: '💧',
      text: 'Bà Xã Nông Trại đã ghé thăm và khen vườn rau tươi tốt.',
      createdAt: now - 1000 * 60 * 22,
    },
    {
      id: 'log_init_3',
      category: 'dog',
      icon: '🐶',
      text: 'Cún Vàng đang canh gác cẩn thận trước cổng nông trại.',
      createdAt: now - 1000 * 60 * 8,
    },
  ];
}

// Local cross-account mailbox bus so testing two student IDs in the same browser works offline too
const SHARED_MAILBOX_KEY = 'ntku_shared_mailbox_v1';

export function pushToLocalSharedMailbox(mail: MailItem): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(SHARED_MAILBOX_KEY);
    const map: Record<string, MailItem[]> = raw ? JSON.parse(raw) : {};
    const targetKey = mail.toId.trim().toLowerCase();
    const list = Array.isArray(map[targetKey]) ? map[targetKey] : [];
    if (!list.some(m => m.id === mail.id)) {
      map[targetKey] = [mail, ...list].slice(0, 60);
      window.localStorage.setItem(SHARED_MAILBOX_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage errors
  }
}

export function readLocalSharedMailbox(userId: string): MailItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SHARED_MAILBOX_KEY);
    if (!raw) return [];
    const map: Record<string, MailItem[]> = JSON.parse(raw);
    const targetKey = userId.trim().toLowerCase();
    const results: MailItem[] = [];
    const seen = new Set<string>();
    for (const [k, items] of Object.entries(map)) {
      if (k.trim().toLowerCase() === targetKey && Array.isArray(items)) {
        for (const item of items) {
          if (item && item.id && !seen.has(item.id)) {
            seen.add(item.id);
            results.push(item);
          }
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}

export function updateLocalSharedMailStatus(
  userId: string,
  mailId: string,
  status: MailItem['status']
): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(SHARED_MAILBOX_KEY);
    if (!raw) return;
    const map: Record<string, MailItem[]> = JSON.parse(raw);
    const targetKey = userId.trim().toLowerCase();
    let changed = false;
    for (const [k, items] of Object.entries(map)) {
      if (k.trim().toLowerCase() === targetKey && Array.isArray(items)) {
        map[k] = items.map(m => (m.id === mailId ? { ...m, status } : m));
        changed = true;
      }
    }
    if (changed) {
      window.localStorage.setItem(SHARED_MAILBOX_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore
  }
}
