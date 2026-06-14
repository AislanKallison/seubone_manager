import React from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2, TrendingUp } from "lucide-react";

interface PerformanceMetrics {
  userId: number;
  name: string;
  totalActivities: number;
  completedActivities: number;
  approvedActivities: number;
  rejectedActivities: number;
  totalHours: number;
  completionRate: number;
  approvalRate: number;
}

export default function PerformanceReport() {
  const { data: members } = trpc.teams.getMembers.useQuery();
  const { data: activities } = trpc.activities.list.useQuery({});

  // Calculate metrics
  const calculateMetrics = (): PerformanceMetrics[] => {
    if (!members || !activities) return [];

    return members.map((member: any) => {
      const memberActivities = activities.filter((a: any) => a.assignedToId === member.userId);
      const completed = memberActivities.filter((a: any) => a.status === "concluido");
      const total = memberActivities.length;

      return {
        userId: member.userId,
        name: member.name || "Sem nome",
        totalActivities: total,
        completedActivities: completed.length,
        approvedActivities: completed.length, // Simplified - in real app would check approvals
        rejectedActivities: 0,
        totalHours: 0, // Would be calculated from time_tracking
        completionRate: total > 0 ? Math.round((completed.length / total) * 100) : 0,
        approvalRate: total > 0 ? Math.round((completed.length / total) * 100) : 0,
      };
    });
  };

  const metrics = calculateMetrics();

  const chartData = metrics.map((m) => ({
    name: m.name,
    "Taxa de Conclusão": m.completionRate,
    "Taxa de Aprovação": m.approvalRate,
  }));

  const statusData = metrics.map((m) => ({
    name: m.name,
    Concluídas: m.completedActivities,
    "Em Progresso": m.totalActivities - m.completedActivities,
  }));

  if (!metrics.length) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.userId}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-600">Taxa de Conclusão</p>
                  <p className="text-2xl font-bold">{metric.completionRate}%</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{metric.totalActivities} atividades</Badge>
                  <Badge variant="secondary">{metric.completedActivities} concluídas</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Completion Rate Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Taxa de Conclusão por Colaborador</CardTitle>
          <CardDescription>Comparação de desempenho do time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Taxa de Conclusão" fill="#3b82f6" />
              <Bar dataKey="Taxa de Aprovação" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Activity Status Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Status de Atividades por Colaborador</CardTitle>
          <CardDescription>Distribuição de atividades concluídas vs em progresso</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Concluídas" fill="#10b981" />
              <Bar dataKey="Em Progresso" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Metrics Table */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas Detalhadas</CardTitle>
          <CardDescription>Desempenho completo de cada colaborador</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Colaborador</th>
                  <th className="text-center py-2 px-4">Total</th>
                  <th className="text-center py-2 px-4">Concluídas</th>
                  <th className="text-center py-2 px-4">Taxa Conclusão</th>
                  <th className="text-center py-2 px-4">Aprovadas</th>
                  <th className="text-center py-2 px-4">Taxa Aprovação</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((metric) => (
                  <tr key={metric.userId} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{metric.name}</td>
                    <td className="text-center py-3 px-4">{metric.totalActivities}</td>
                    <td className="text-center py-3 px-4">
                      <Badge variant="secondary">{metric.completedActivities}</Badge>
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="font-bold">{metric.completionRate}%</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <Badge variant="default">{metric.approvedActivities}</Badge>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="font-bold text-green-600">{metric.approvalRate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Insights Principais</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {metrics.length > 0 && (
            <>
              <p className="text-sm">
                <strong>Melhor Desempenho:</strong>{" "}
                {metrics.reduce((max, m) => (m.completionRate > max.completionRate ? m : max)).name} com{" "}
                {Math.max(...metrics.map((m) => m.completionRate))}% de conclusão
              </p>
              <p className="text-sm">
                <strong>Total de Atividades:</strong> {metrics.reduce((sum, m) => sum + m.totalActivities, 0)}
              </p>
              <p className="text-sm">
                <strong>Atividades Concluídas:</strong> {metrics.reduce((sum, m) => sum + m.completedActivities, 0)}
              </p>
              <p className="text-sm">
                <strong>Taxa Média do Time:</strong>{" "}
                {Math.round(metrics.reduce((sum, m) => sum + m.completionRate, 0) / metrics.length)}%
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
