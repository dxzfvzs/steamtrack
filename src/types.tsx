export interface Achievement {
    achieved: boolean,
    name?: string,
    description?: string,
}

export interface AchievementStats {
    total: number;
    achieved: number;
    progress: number;
    fullyLoaded: boolean;
}

export interface AchievementData {
    game: Game,
    achievementStats: AchievementStats,
    achievements: Achievement[],
}

export interface Game {
    appid: number;
    name: string;
    playtime_2weeks: number;
    playtime_forever: number;
    img_icon_url: string;
    has_community_visible_stats: boolean;
    borrowed: boolean;
}