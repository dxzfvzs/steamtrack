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

export interface Game extends CommonGameData {
    playtime_2weeks: number;
    playtime_forever: number;
    borrowed: boolean;
}

export interface CommonGameData {
    appid: number;
    name: string;
    img_icon_url: string;
    has_community_visible_stats: boolean;
}