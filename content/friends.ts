import type { Friend } from "@/lib/friends";

/**
 * 友链数据，按数组顺序展示。
 *
 * 示例：
 * {
 *   name: "朋友的名字",
 *   url: "https://example.com",
 *   description: "一句话介绍。",
 *   avatar: "https://example.com/avatar.png",
 * },
 *
 * avatar 可以省略，也可以使用站内路径，例如 "/icon.jpg"。
 */
export const friends = [
    {
        name: "YukiLog",
        url: "https://blog.yeastar.xin",
        description: "这里分享她所热爱的技术、思考，以及情绪、挣扎",
        avatar: "https://q1.qlogo.cn/g?b=qq&nk=1303028790&s=640"
    },
    {
        name: "Zengyanbin",
        url: "https://www.luogu.com.cn/user/1390480",
        description: "zengyanbin",
        avatar: "https://cdn.luogu.com.cn/upload/usericon/1390480.png",
    },
] satisfies Friend[];
