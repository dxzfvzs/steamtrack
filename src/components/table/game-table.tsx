"use client"
import "./table.css";
import PlaytimeCell from "@/components/table/cells/playtimecell";
import AchievementCell from "@/components/table/cells/achievementcell";
import AppIdCell from "@/components/table/cells/appIdCell";
import NameCell from "@/components/table/cells/nameCell";
import { useEffect, useState } from "react";
import AchievementProgressCell from "@/components/table/cells/percentCell";
import { AchievementData } from "@/types";
import { ascendingDefaults, castTableData, TableGameData } from "@/components/table/table-helper";

interface GameTableProps {
  data: AchievementData[]
}

export default function GameTable({ data }: GameTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: keyof TableGameData; ascending: boolean } | null>(null);
  const [tableData, setTableData] = useState<TableGameData[]>(castTableData(data));

  useEffect(() => {
    setTableData(castTableData(data));
  }, [data]);

  const handleSort = (key: keyof TableGameData) => {
    let ascending = sortConfig && sortConfig.key === key ? !sortConfig.ascending : ascendingDefaults.includes(key);

    const sortedData = [...tableData].sort((a, b) => {
      const valA = a[key] ?? 0;
      const valB = b[key] ?? 0;

      if (valA < valB) return ascending ? -1 : 1;
      if (valA > valB) return ascending ? 1 : -1;
      return 0;
    });

    setSortConfig({ key, ascending });
    setTableData(sortedData);
  };

  if (data.length == 0) {
    return <span>This category has 0 games to show 🥺</span>;
  }

  return (
    <table className="table round-border">

      <thead className="table--header">
      <tr>
        <th className="id-th col-appid">App ID</th>
        <th onClick={() => handleSort("name")} className="sortable col-name">Name</th>
        <th onClick={() => handleSort("achieved")} className="sortable col-achieved">Achieved</th>
        <th onClick={() => handleSort("total")} className="sortable col-total">Total</th>
        <th onClick={() => handleSort("progress")} className="sortable col-progress">Completed</th>
        <th onClick={() => handleSort("playtime2Week")} className="sortable col-play2w">Playtime (2 Weeks)</th>
        <th onClick={() => handleSort("playtimeForever")} className="sortable col-playforever">Playtime (Forever)</th>
      </tr>
      </thead>

      <tbody className="table--body round-border">
      {tableData.map((entry, index) => (
        <tr className="body-tr" key={index}>
          <AppIdCell className="col-appid " appid={entry.appid}/>
          <NameCell className="col-name " appid={entry.appid} name={entry.name}/>
          <AchievementCell className="col-achieved" achievements={entry.achieved}/>
          <AchievementCell className="col-total" achievements={entry.total}/>
          <AchievementProgressCell className="col-progress" progress={entry.progress} achieved={entry.achieved}/>
          <PlaytimeCell className="col-play2w" time={entry.playtime2Week}/>
          <PlaytimeCell className="col-playforever" time={entry.playtimeForever}/>
        </tr>
      ))}
      </tbody>
    </table>
  )
}
