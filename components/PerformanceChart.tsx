"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GrowthPoint } from "@/types/portfolio";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format, parseISO } from "date-fns";

interface PerformanceChartProps {
  data: GrowthPoint[];
  title?: string;
  benchmarkName?: string;
}

export function PerformanceChart({ 
  data, 
  title = "Performance Comparison",
  benchmarkName = "Benchmark"
}: PerformanceChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">
            No performance data available
          </p>
        </CardContent>
      </Card>
    );
  }

  // Format data for chart - handle potential date parsing errors
  const chartData = data.map((point) => {
    let formattedDate = point.date;
    try {
      formattedDate = format(parseISO(point.date), "MMM yyyy");
    } catch (e) {
      console.warn(`Could not parse date: ${point.date}`);
    }
    return {
      date: formattedDate,
      fullDate: point.date,
      Portfolio: point.portfolio ?? 0,
      [benchmarkName]: point.benchmark ?? 0,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="text-sm font-medium mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p
              key={index}
              className="text-sm"
              style={{ color: entry.color }}
            >
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : 'N/A'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <YAxis
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
              label={{
                value: "Growth (Base: 100)",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: "12px" },
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: "14px" }}
              iconType="line"
            />
            <Line
              type="monotone"
              dataKey="Portfolio"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey={benchmarkName}
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

