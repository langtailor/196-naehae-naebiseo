import { Building2, ChartColumn, Database, Globe, Landmark, Server, Table2, Zap } from "lucide-react";

export const dbaMenu = {
  id: "office-dba",
  name: "DBA",
  groups: [
    ["데이터베이스", [
      ["Oracle", "https://www.oracle.com/kr/database/", Database, "#c74634"],
      ["MariaDB", "https://mariadb.org/", Server, "#075568"],
      ["PostgreSQL", "https://www.postgresql.org/", Database, "#336791"],
      ["MySQL", "https://www.mysql.com/", Table2, "#ba6413"],
      ["Supabase", "https://supabase.com/", Zap, "#148257"],
    ]],
    ["공공데이터", [
      ["공공데이터포털", "https://www.data.go.kr/", Landmark, "#2447a7"],
      ["KOSIS 국가통계", "https://kosis.kr/", ChartColumn, "#087767"],
      ["서울 열린데이터", "https://data.seoul.go.kr/", Building2, "#cb4760"],
      ["한국은행 ECOS", "https://ecos.bok.or.kr/", Landmark, "#244675"],
      ["세계은행 데이터", "https://data.worldbank.org/", Globe, "#1679b1"],
    ]],
  ],
} as const;
