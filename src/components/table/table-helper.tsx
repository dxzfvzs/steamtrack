import { AchievementData } from "@/types";

export const ascendingDefaults = ["name"];

export interface TableGameData {
  appid: number,
  name: string,
  playtime2Week: number,
  playtimeForever: number,
  progress: number,
  achieved: number,
  total: number,
}

export function castTableData(data: AchievementData[]): TableGameData[] {
  return data.map((aData) => {
    return {
      appid: aData.game.appid,
      name: aData.game.name,
      playtime2Week: aData.game.playtime_2weeks,
      playtimeForever: aData.game.playtime_forever,
      progress: Math.round(aData.achievementStats.achieved / aData.achievementStats.total * 100) || 0,
      achieved: aData.achievementStats.achieved,
      total: aData.achievementStats.total,
    }
  })
}
