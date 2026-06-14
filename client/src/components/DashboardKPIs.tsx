import React from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CheckCircle2, AlertCircle, Clock, Users } from "lucide-react";

export const DashboardKPIs: React.FC = () => {
  const { data: kpis, isLoading, error } = trpc.dashboard.getKPIs.useQuery(undefined, {
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  if (isLoading) {
    return <div className="text-center py-8">Carregando KPIs...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
        <p className="text-red-700 font-medium">Erro ao carregar KPIs</p>
        <p className="text-red-600 text-sm mt-1">Tentando novamente...</p>
      </div>
    );
  }

  if (!kpis) {
    return <div className="text-center py-8">Nenhum dado disponível</div>;
  }

  const statusData = [
    { name: "A Fazer", value: kpis.byStatus.a_fazer, fill: "#ef4444" },
    { name: "Em Progresso", value: kpis.byStatus.em_progresso, fill: "#f59e0b" },
    { name: "Concluído", value: kpis.byStatus.concluido, fill: "#10b981" },
  ];

  const assigneeData = Object.entries(kpis.byAssignee).map(([userId, count]) => ({
    userId: parseInt(userId),
    count,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Total de Atividades */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total de Atividades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{kpis.total}</div>
          <p className="text-xs text-gray-500 mt-1">Todas as atividades do time</p>
        </CardContent>
      </Card>

      {/* Taxa de Conclusão */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            Taxa de Conclusão
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{kpis.completionRate}%</div>
          <p className="text-xs text-gray-500 mt-1">{kpis.byStatus.concluido} concluídas</p>
        </CardContent>
      </Card>

      {/* Atividades Atrasadas */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            Atrasadas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600">{kpis.overdue}</div>
          <p className="text-xs text-gray-500 mt-1">Precisam de atenção</p>
        </CardContent>
      </Card>

      {/* Em Progresso */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            Em Progresso
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{kpis.byStatus.em_progresso}</div>
          <p className="text-xs text-gray-500 mt-1">Sendo trabalhadas agora</p>
        </CardContent>
      </Card>

      {/* Gráfico de Pizza - Status */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Distribuição por Status</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Gráfico de Barras - Por Status */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Atividades por Status</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8">
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
