import React, { useState, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Activity {
  id: number;
  teamId: number;
  title: string;
  description: string | null;
  priority: "baixa" | "média" | "alta";
  status: "a_fazer" | "em_progresso" | "concluido";
  assignedToId: number | null;
  dueDate: Date | null;
  columnId: number | null;
  order: number | null;
  createdBy: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Column {
  id: number;
  name: string;
  status: string;
  order: number;
}

interface KanbanBoardProps {
  onEditActivity?: (activity: Activity) => void;
  onCreateActivity?: () => void;
}

const priorityColors: Record<string, string> = {
  alta: "bg-red-100 text-red-800",
  média: "bg-yellow-100 text-yellow-800",
  baixa: "bg-green-100 text-green-800",
};

const ActivityCard: React.FC<{
  activity: Activity;
  onEdit?: (activity: Activity) => void;
  onDelete?: (id: number) => void;
}> = ({ activity, onEdit, onDelete }) => {
  const daysUntilDue = activity.dueDate
    ? formatDistanceToNow(new Date(activity.dueDate), {
        addSuffix: true,
        locale: ptBR,
      })
    : null;

  return (
    <div
      draggable
      className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-move"
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm text-gray-900 flex-1">{activity.title}</h4>
        <div className="flex gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(activity)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Edit2 className="w-4 h-4 text-gray-600" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(activity.id)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          )}
        </div>
      </div>

      {activity.description && (
        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{activity.description}</p>
      )}

      <div className="flex items-center justify-between">
        <Badge className={`text-xs ${priorityColors[activity.priority]}`}>
          {activity.priority}
        </Badge>
        {daysUntilDue && (
          <span className="text-xs text-gray-500">{daysUntilDue}</span>
        )}
      </div>
    </div>
  );
};

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  onEditActivity,
  onCreateActivity,
}) => {
  const { data: columns = [] } = trpc.board.getColumns.useQuery();
  const { data: activities = [] } = trpc.activities.list.useQuery({});
  const moveActivityMutation = trpc.activities.move.useMutation();
  const deleteActivityMutation = trpc.activities.delete.useMutation();
  const utils = trpc.useUtils();

  const [draggedActivity, setDraggedActivity] = useState<Activity | null>(null);

  const handleDragStart = (e: React.DragEvent, activity: Activity) => {
    setDraggedActivity(activity);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e: React.DragEvent, column: Column) => {
    e.preventDefault();
    if (!draggedActivity) return;

    try {
      await moveActivityMutation.mutateAsync({
        id: draggedActivity.id,
        columnId: column.id,
        order: 0,
      });
      await utils.activities.list.invalidate();
    } catch (error) {
      console.error("Failed to move activity:", error);
    }
    setDraggedActivity(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar esta atividade?")) return;
    try {
      await deleteActivityMutation.mutateAsync({ id });
      await utils.activities.list.invalidate();
    } catch (error) {
      console.error("Failed to delete activity:", error);
    }
  };

  const getActivitiesForColumn = (columnStatus: string) => {
    return activities.filter((a: Activity) => a.status === columnStatus);
  };

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex gap-6 p-4 min-w-max">
        {columns.map((column: Column) => (
          <div
            key={column.id}
            className="flex-shrink-0 w-80"
          >
            <Card className="h-full flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{column.name}</CardTitle>
                  <Badge variant="outline">
                    {getActivitiesForColumn(column.status).length}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent
                className="flex-1 overflow-y-auto space-y-3 min-h-96"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column)}
              >
                {getActivitiesForColumn(column.status).length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-gray-400">
                    <p className="text-sm">Nenhuma atividade</p>
                  </div>
                ) : (
                  getActivitiesForColumn(column.status).map((activity: Activity) => (
                    <div
                      key={activity.id}
                      onDragStart={(e) => handleDragStart(e, activity)}
                    >
                      <ActivityCard
                        activity={activity}
                        onEdit={onEditActivity}
                        onDelete={handleDelete}
                      />
                    </div>
                  ))
                )}
              </CardContent>

              {column.status === "a_fazer" && (
                <div className="p-3 border-t">
                  <Button
                    onClick={onCreateActivity}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Atividade
                  </Button>
                </div>
              )}
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};
