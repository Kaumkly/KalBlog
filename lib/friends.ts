import { friends } from "@/content/friends";

export type Friend = {
    name: string;
    url: string;
    description?: string;
    avatar?: string;
};

function parseHttpUrl(value: string, name: string, field: string): string {
    let parsed: URL;
    try {
        parsed = new URL(value);
    } catch {
        throw new Error(`[friends] ${name}: ${field} 为非法 URL`);
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error(`[friends] ${name}: ${field} 必须以 http:// 或 https:// 开头`);
    }
    return parsed.toString();
}

function normalizeAvatar(value: string, name: string): string {
    if (value.startsWith("/")) {
        return value;
    }
    return parseHttpUrl(value, name, "avatar");
}

function normalizeFriend(friend: Friend): Friend {
    const name = friend.name.trim();
    if (!name) {
        throw new Error("[friends] 友链缺少 name");
    }
    const url = parseHttpUrl(friend.url.trim(), name, "url");
    const description = friend.description?.trim();
    const avatar = friend.avatar?.trim();
    return {
        name,
        url,
        ...(description ? { description } : {}),
        ...(avatar ? { avatar: normalizeAvatar(avatar, name) } : {}),
    };
}

export function getFriends(): Friend[] {
    const seen = new Set<string>();
    return friends.map((friend) => {
        const normalized = normalizeFriend(friend);
        if (seen.has(normalized.url)) {
            throw new Error(`[friends] 重复的友链地址: ${normalized.url}`);
        }
        seen.add(normalized.url);
        return normalized;
    });
}