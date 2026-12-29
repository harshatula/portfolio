import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";

interface SkillRadarChartProps {
  data: { subject: string; value: number }[];
}

export default function SkillRadarChart({ data }: SkillRadarChartProps) {
  return (
    <RadarChart
      width={256}
      height={208}
      cx={128}
      cy={104}
      outerRadius={60}
      margin={{ top: 8, right: 24, bottom: 8, left: 24 }}
      data={data}
    >
      <PolarGrid stroke="rgba(255, 255, 255, 0.08)" gridType="polygon" />
      <PolarAngleAxis
        dataKey="subject"
        tick={{ fill: "#a3a3a3", fontSize: 8.5, fontFamily: "JetBrains Mono, monospace" }}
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
        isAnimationActive={false}
      />
    </RadarChart>
  );
}
