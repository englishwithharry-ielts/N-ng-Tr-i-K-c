import { AvatarConfig, FarmLogEntry, MailItem } from '../types/game';

export interface PlayerLookupResult {
  found: boolean;
  online: boolean;
  userId: string;
  name?: string;
  level?: number;
  xp?: number;
  avatar?: string;
  avatarConfig?: AvatarConfig;
}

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
        'Giờ đây bạn có thể gửi tin nhắn cho bạn bè cùng lớp, kết bạn 2 chiều bằng ID trên Google Sheets, và mời nhau cùng hoàn thành đơn hàng hoặc nhiệm vụ hợp tác!',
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
      createdAt: now - 1000 * 60 * 10,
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
