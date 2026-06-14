import React, { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { format, isPast, isToday, isTomorrow, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Trash2, AlertTriangle, Clock, CheckCircle2, Circle } from "lucide-react";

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

interface ActivityManagementProps {
  activity: Activity;
  onActivityUpdated: () => void;
}

export default function ActivityManagement({ activity, onActivityUpdated }: ActivityManagementProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [newDueDate, setNewDueDate] = useState(activity.dueDate ? format(new Date(activity.dueDate), "yyyy-MM-dd") : "");
  const [newPriority, setNewPriority] = useState(activity.priority);
  const [newStatus, setNewStatus] = useState(activity.status);

  // Mutations
  const updateActivityMutation = trpc.activities.update.useMutation({
    onSuccess: () => {
      onActivityUpdated();
      toast.success("Atividade atualizada!");
    },
    onError: () => {
      toast.error("Erro ao atualizar atividade");
    },
  });

  const deleteActivityMutation = trpc.activities.delete.useMutation({
    onSuccess: () => {
      setShowDeleteDialog(false);
      onActivityUpdated();
      toast.success("Atividade deletada!");
    },
    onError: () => {
      toast.error("Erro ao deletar atividade");
    },
  });

  // Calculate date status
  const getDueStatus = () => {
    if (!activity.dueDate) return null;
    const dueDate = new Date(activity.dueDate);
    
    if (activity.status === "concluido") return "completed";
    if (isPast(dueDate) && !isToday(dueDate)) return "overdue";
    if (isToday(dueDate)) return "today";
    if (isTomorrow(dueDate)) return "tomorrow";
    
    const daysLeft = differenceInDays(dueDate, new Date());
    if (daysLeft <= 3) return "urgent";
    
    return "normal";
  };

  const dueStatus = getDueStatus();

  const handleStatusChange = (newStatus: string) => {
    setNewStatus(newStatus as any);
    updateActivityMutation.mutate({
      id: activity.id,
      status: newStatus as any,
    });
  };

  const handlePriorityChange = (newPriority: string) => {
    setNewPriority(newPriority as any);
    updateActivityMutation.mutate({
      id: activity.id,
      priority: newPriority as any,
    });
  };

  const handleDueDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setNewDueDate(date);
    if (date) {
      updateActivityMutation.mutate({
        id: activity.id,
        dueDate: new Date(date),
      });
    }
  };

  const handleDelete = () => {
    deleteActivityMutation.mutate({ id: activity.id });
  };

  const getDueDateLabel = () => {
    if (!activity.dueDate) return "Sem prazo";
    const dueDate = new Date(activity.dueDate);
    
    if (isToday(dueDate)) return "Hoje";
    if (isTomorrow(dueDate)) return "Amanhã";
    
    return format(dueDate, "dd 'de' MMMM", { locale: ptBR });
  };

  const getStatusIcon = () => {
    switch (activity.status) {
      case "a_fazer":
        return <Circle className="h-4 w-4 text-gray-400" />;
      case "em_progresso":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "concluido":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    }
  };

  const getStatusLabel = () => {
    switch (activity.status) {
      case "a_fazer":
        return "A Fazer";
      case "em_progresso":
        return "Em Progresso";
      case "concluido":
        return "Concluído";
    }
  };

  const getPriorityColor = () => {
    switch (activity.priority) {
      case "baixa":
        return "bg-blue-100 text-blue-800";
      case "média":
        return "bg-yellow-100 text-yellow-800";
      case "alta":
        return "bg-red-100 text-red-800";
    }
  };

  const getDueDateColor = () => {
    switch (dueStatus) {
      case "overdue":
        return "bg-red-100 text-red-800 border-red-300";
      case "today":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "tomorrow":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "urgent":
        return "bg-red-50 text-red-700 border-red-200";
      case "completed":
        return "bg-green-100 text-green-800 border-green-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          {activity.title}
        </CardTitle>
        <CardDescription>{activity.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Status Alert */}
        {dueStatus === "overdue" && activity.status !== "concluido" && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">Atividade Atrasada!</p>
              <p className="text-sm text-red-700">
                Prazo era {format(new Date(activity.dueDate!), "dd/MM/yyyy")}
              </p>
            </div>
          </div>
        )}

        {dueStatus === "today" && activity.status !== "concluido" && (
          <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <Clock className="h-5 w-5 text-orange-600" />
            <div>
              <p className="font-semibold text-orange-900">Vence Hoje!</p>
              <p className="text-sm text-orange-700">Finalize esta atividade hoje</p>
            </div>
          </div>
        )}

        {dueStatus === "urgent" && activity.status !== "concluido" && (
          <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="font-semibold text-yellow-900">Prazo Próximo</p>
              <p className="text-sm text-yellow-700">
                Vence em {differenceInDays(new Date(activity.dueDate!), new Date())} dias
              </p>
            </div>
          </div>
        )}

        {/* Quick Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Status Control */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Status</label>
            <Select value={newStatus} onValueChange={handleStatusChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a_fazer">A Fazer</SelectItem>
                <SelectItem value="em_progresso">Em Progresso</SelectItem>
                <SelectItem value="concluido">Concluído</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority Control */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Prioridade</label>
            <Select value={newPriority} onValueChange={handlePriorityChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="baixa">Baixa</SelectItem>
                <SelectItem value="média">Média</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Due Date Control */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Prazo</label>
            <Input
              type="date"
              value={newDueDate}
              onChange={handleDueDateChange}
              className="w-full"
            />
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-2">
          <Badge className={getPriorityColor()}>
            {activity.priority.charAt(0).toUpperCase() + activity.priority.slice(1)} Prioridade
          </Badge>
          <Badge className={getDueDateColor()}>
            {getDueDateLabel()}
          </Badge>
          {activity.assignedTo && (
            <Badge variant="outline">
              Atribuído a: {activity.assignedTo.name}
            </Badge>
          )}
        </div>

        {/* Delete Button */}
        <div className="pt-4 border-t">
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            className="w-full gap-2"
            disabled={deleteActivityMutation.isPending}
          >
            <Trash2 className="h-4 w-4" />
            Deletar Atividade
          </Button>
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar Atividade?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja deletar "{activity.title}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Deletar
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
