import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";

interface SkillRadarChartProps {
  data: { subject: string; value: number }[];
}

export default function SkillRadarChart({ data }: SkillRadarChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="56%" margin={{ top: 10, right: 26, bottom: 10, left: 26 }} data={data}>
        <PolarGrid stroke="rgba(255, 255, 255, 0.08)" gridType="polygon" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#a3a3a3", fontSize: 8, fontFamily: "JetBrains Mono, monospace" }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={false}
          axisLine={false}
        />
        <Radar
          name="Expertise"
          dataKey="value"
          stroke="#3b82f6"
          fill="#3b82f6"
          fillOpacity={0.16}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
