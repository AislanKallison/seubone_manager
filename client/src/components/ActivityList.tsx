import React, { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { format, isPast, isToday, differenceInDays } from "date-fns";
import { AlertTriangle, Clock, CheckCircle2, Circle, Edit2, Trash2, Bell } from "lucide-react";
import ActivityManagement from "./ActivityManagement";

interface Activity {
  id: number;
  title: string;
  description: string | null;
  priority: "baixa" | "média" | "alta";
  status: "a_fazer" | "em_progresso" | "concluido";
  dueDate: Date | null;
  assignedToId: number | null;
  assignedTo?: { name: string } | null;
}

interface ActivityListProps {
  onActivitySelect?: (activity: Activity) => void;
}

export default function ActivityList({ onActivitySelect }: ActivityListProps) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [overdueCount, setOverdueCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);

  const { data: activities, refetch } = trpc.activities.list.useQuery({
    status: filterStatus === "all" ? undefined : filterStatus,
    priority: filterPriority === "all" ? undefined : filterPriority,
    search: searchTerm || undefined,
  });

  // Calculate notifications
  useEffect(() => {
    if (activities) {
      const overdue = activities.filter((a: Activity) => {
        if (a.status === "concluido" || !a.dueDate) return false;
        return isPast(new Date(a.dueDate)) && !isToday(new Date(a.dueDate));
      }).length;

      const today = activities.filter((a: Activity) => {
        if (a.status === "concluido" || !a.dueDate) return false;
        return isToday(new Date(a.dueDate));
      }).length;

      setOverdueCount(overdue);
      setTodayCount(today);

      // Show toast notifications
      if (overdue > 0) {
        toast.warning(`⚠️ ${overdue} atividade(s) atrasada(s)!`, { duration: 5000 });
      }
      if (today > 0) {
        toast.info(`📅 ${today} atividade(s) vence(m) hoje!`, { duration: 5000 });
      }
    }
  }, [activities]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "a_fazer":
        return <Circle className="h-4 w-4 text-gray-400" />;
      case "em_progresso":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "concluido":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "a_fazer":
        return "A Fazer";
      case "em_progresso":
        return "Em Progresso";
      case "concluido":
        return "Concluído";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "baixa":
        return "bg-blue-100 text-blue-800";
      case "média":
        return "bg-yellow-100 text-yellow-800";
      case "alta":
        return "bg-red-100 text-red-800";
    }
  };

  const getDueDateStatus = (activity: Activity) => {
    if (!activity.dueDate || activity.status === "concluido") return null;
    
    const dueDate = new Date(activity.dueDate);
    if (isPast(dueDate) && !isToday(dueDate)) return "overdue";
    if (isToday(dueDate)) return "today";
    
    const daysLeft = differenceInDays(dueDate, new Date());
    if (daysLeft <= 3) return "urgent";
    
    return null;
  };

  const getDueDateBadge = (activity: Activity) => {
    if (!activity.dueDate) return null;
    
    const status = getDueDateStatus(activity);
    const dueDate = new Date(activity.dueDate);
    const daysLeft = differenceInDays(dueDate, new Date());

    if (status === "overdue") {
      return (
        <Badge className="bg-red-100 text-red-800 gap-1">
          <AlertTriangle className="h-3 w-3" />
          {Math.abs(daysLeft)} dias atrasada
        </Badge>
      );
    }

    if (status === "today") {
      return (
        <Badge className="bg-orange-100 text-orange-800 gap-1">
          <Clock className="h-3 w-3" />
          Vence hoje
        </Badge>
      );
    }

    if (status === "urgent") {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 gap-1">
          <AlertTriangle className="h-3 w-3" />
          {daysLeft} dias
        </Badge>
      );
    }

    return (
      <Badge variant="outline">
        {format(dueDate, "dd/MM/yyyy")}
      </Badge>
    );
  };

  if (selectedActivity) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          onClick={() => setSelectedActivity(null)}
        >
          ← Voltar para Lista
        </Button>
        <ActivityManagement
          activity={selectedActivity}
          onActivityUpdated={() => {
            setSelectedActivity(null);
            refetch();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {(overdueCount > 0 || todayCount > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {overdueCount > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="pt-6 flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
                <div>
                  <p className="font-semibold text-red-900">{overdueCount} Atividade(s) Atrasada(s)</p>
                  <p className="text-sm text-red-700">Requer ação imediata</p>
                </div>
              </CardContent>
            </Card>
          )}

          {todayCount > 0 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="pt-6 flex items-center gap-3">
                <Clock className="h-6 w-6 text-orange-600" />
                <div>
                  <p className="font-semibold text-orange-900">{todayCount} Atividade(s) Hoje</p>
                  <p className="text-sm text-orange-700">Finalize antes do fim do dia</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          placeholder="Buscar atividades..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full"
        />

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Status</SelectItem>
            <SelectItem value="a_fazer">A Fazer</SelectItem>
            <SelectItem value="em_progresso">Em Progresso</SelectItem>
            <SelectItem value="concluido">Concluído</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por prioridade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as Prioridades</SelectItem>
            <SelectItem value="baixa">Baixa</SelectItem>
            <SelectItem value="média">Média</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Activity List */}
      <div className="space-y-3">
        {activities && activities.length > 0 ? (
          activities.map((activity: Activity) => (
            <Card
              key={activity.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedActivity(activity)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(activity.status)}
                      <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                    </div>
                    {activity.description && (
                      <p className="text-sm text-gray-600">{activity.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className={getPriorityColor(activity.priority)}>
                        {activity.priority.charAt(0).toUpperCase() + activity.priority.slice(1)}
                      </Badge>
                      <Badge variant="outline">
                        {getStatusLabel(activity.status)}
                      </Badge>
                      {getDueDateBadge(activity)}
                      {activity.assignedTo && (
                        <Badge variant="outline">
                          👤 {activity.assignedTo.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedActivity(activity);
                    }}
                    className="gap-2"
                  >
                    <Edit2 className="h-4 w-4" />
                    Editar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="pt-6 text-center text-gray-500">
              Nenhuma atividade encontrada
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
