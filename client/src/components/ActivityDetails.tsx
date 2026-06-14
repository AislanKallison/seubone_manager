import React, { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { Loader2, Plus, Trash2, Clock, CheckCircle2, XCircle } from "lucide-react";

interface ActivityDetailsProps {
  activityId: number;
  onClose: () => void;
}

export default function ActivityDetails({ activityId, onClose }: ActivityDetailsProps) {
  const [activeTab, setActiveTab] = useState("info");
  const [newSubtask, setNewSubtask] = useState("");
  const [newComment, setNewComment] = useState("");
  const [timeStarted, setTimeStarted] = useState<number | null>(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Queries
  const { data: activity } = trpc.activities.getById.useQuery({ id: activityId });
  const { data: subtasks, refetch: refetchSubtasks } = trpc.subtasks.list.useQuery({ activityId });
  const { data: comments, refetch: refetchComments } = trpc.comments.list.useQuery({ activityId });
  const { data: approvals, refetch: refetchApprovals } = trpc.approvals.list.useQuery({ activityId });
  const { data: timeTracking, refetch: refetchTimeTracking } = trpc.timeTracking.list.useQuery({ activityId });
  const { data: totalHours } = trpc.timeTracking.getTotalHours.useQuery({ activityId });

  // Mutations
  const createSubtaskMutation = trpc.subtasks.create.useMutation({
    onSuccess: () => {
      setNewSubtask("");
      refetchSubtasks();
      toast.success("Subtarefa criada com sucesso!");
    },
  });

  const toggleSubtaskMutation = trpc.subtasks.toggle.useMutation({
    onSuccess: () => {
      refetchSubtasks();
    },
  });

  const deleteSubtaskMutation = trpc.subtasks.delete.useMutation({
    onSuccess: () => {
      refetchSubtasks();
      toast.success("Subtarefa removida!");
    },
  });

  const createCommentMutation = trpc.comments.create.useMutation({
    onSuccess: () => {
      setNewComment("");
      refetchComments();
      toast.success("Comentário adicionado!");
    },
  });

  const requestApprovalMutation = trpc.approvals.request.useMutation({
    onSuccess: () => {
      refetchApprovals();
      toast.success("Solicitação de aprovação enviada!");
    },
  });

  const approveActivityMutation = trpc.approvals.approve.useMutation({
    onSuccess: () => {
      refetchApprovals();
      toast.success("Atividade aprovada e concluída!");
      onClose();
    },
  });

  const rejectActivityMutation = trpc.approvals.reject.useMutation({
    onSuccess: () => {
      refetchApprovals();
      setShowApprovalDialog(false);
      setRejectionReason("");
      toast.success("Atividade rejeitada com feedback!");
    },
  });

  const startTimeMutation = trpc.timeTracking.start.useMutation({
    onSuccess: (data) => {
      setTimeStarted(data.id);
      toast.success("Rastreamento de tempo iniciado!");
    },
  });

  const stopTimeMutation = trpc.timeTracking.stop.useMutation({
    onSuccess: (data) => {
      setTimeStarted(null);
      refetchTimeTracking();
      toast.success(`Tempo registrado: ${data.durationMinutes} minutos`);
    },
  });

  const handleCreateSubtask = () => {
    if (!newSubtask.trim()) return;
    createSubtaskMutation.mutate({ activityId, title: newSubtask });
  };

  const handleToggleSubtask = (id: number, completed: number) => {
    toggleSubtaskMutation.mutate({ id, completed: completed === 0 ? 1 : 0 });
  };

  const handleCreateComment = () => {
    if (!newComment.trim()) return;
    createCommentMutation.mutate({ activityId, content: newComment });
  };

  const handleRequestApproval = () => {
    requestApprovalMutation.mutate({ activityId });
  };

  const handleApprove = (approvalId: number) => {
    approveActivityMutation.mutate({ id: approvalId });
  };

  const handleReject = (approvalId: number) => {
    if (!rejectionReason.trim()) {
      toast.error("Forneça um motivo para a rejeição!");
      return;
    }
    rejectActivityMutation.mutate({ id: approvalId, reason: rejectionReason });
  };

  const handleStartTime = () => {
    startTimeMutation.mutate({ activityId });
  };

  const handleStopTime = () => {
    if (timeStarted) {
      stopTimeMutation.mutate({ id: timeStarted });
    }
  };

  const completedSubtasks = subtasks?.filter((s: any) => s.completed === 1).length || 0;
  const totalSubtasks = subtasks?.length || 0;
  const completionPercentage = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  if (!activity) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{activity.title}</CardTitle>
            <CardDescription>{activity.description}</CardDescription>
          </div>
          <Badge variant={activity.status === "concluido" ? "default" : "secondary"}>
            {activity.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="subtasks">Tarefas ({completedSubtasks}/{totalSubtasks})</TabsTrigger>
            <TabsTrigger value="comments">Comentários</TabsTrigger>
            <TabsTrigger value="approval">Aprovação</TabsTrigger>
            <TabsTrigger value="time">Tempo ({totalHours?.totalHours || "0"}h)</TabsTrigger>
          </TabsList>

          {/* Info Tab */}
          <TabsContent value="info" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Prioridade</p>
                <Badge variant="outline">{activity.priority}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Prazo</p>
                <p className="text-sm">
                  {activity.dueDate ? format(new Date(activity.dueDate), "dd/MM/yyyy") : "Sem prazo"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Responsável</p>
                <p className="text-sm">{activity.assignedTo?.name || "Não atribuído"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Criado em</p>
                <p className="text-sm">{format(new Date(activity.createdAt), "dd/MM/yyyy HH:mm")}</p>
              </div>
            </div>
          </TabsContent>

          {/* Subtasks Tab */}
          <TabsContent value="subtasks" className="space-y-4">
            <div className="space-y-2">
              {totalSubtasks > 0 && (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Progresso</span>
                    <span className="text-sm">{completionPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${completionPercentage}%` }}
                    />
                  </div>
                </div>
              )}

              {subtasks?.map((subtask: any) => (
                <div key={subtask.id} className="flex items-center gap-2 p-2 border rounded">
                  <Checkbox
                    checked={subtask.completed === 1}
                    onCheckedChange={() => handleToggleSubtask(subtask.id, subtask.completed)}
                  />
                  <span className={subtask.completed === 1 ? "line-through text-gray-400" : ""}>
                    {subtask.title}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto"
                    onClick={() => deleteSubtaskMutation.mutate({ id: subtask.id })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Nova subtarefa..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleCreateSubtask()}
              />
              <Button onClick={handleCreateSubtask} disabled={createSubtaskMutation.isPending}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>

          {/* Comments Tab */}
          <TabsContent value="comments" className="space-y-4">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {comments?.map((comment: any) => (
                <div key={comment.id} className="p-3 border rounded bg-gray-50">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{comment.name}</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(comment.createdAt), "dd/MM HH:mm")}
                    </p>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Textarea
                placeholder="Adicione um comentário..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-20"
              />
              <Button onClick={handleCreateComment} disabled={createCommentMutation.isPending} className="self-end">
                Enviar
              </Button>
            </div>
          </TabsContent>

          {/* Approval Tab */}
          <TabsContent value="approval" className="space-y-4">
            {completionPercentage === 100 && (
              <Button onClick={handleRequestApproval} disabled={requestApprovalMutation.isPending} className="w-full">
                Solicitar Aprovação
              </Button>
            )}

            <div className="space-y-2">
              {approvals?.map((approval: any) => (
                <div key={approval.id} className="p-3 border rounded">
                  <div className="flex items-center justify-between mb-2">
                    <Badge
                      variant={
                        approval.approval_status === "approved"
                          ? "default"
                          : approval.approval_status === "rejected"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {approval.approval_status}
                    </Badge>
                    <p className="text-xs text-gray-500">
                      {format(new Date(approval.requestedAt), "dd/MM HH:mm")}
                    </p>
                  </div>

                  {approval.approval_status === "pending" && (
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(approval.id)}
                        disabled={approveActivityMutation.isPending}
                        className="flex-1"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" /> Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setShowApprovalDialog(true)}
                        className="flex-1"
                      >
                        <XCircle className="h-4 w-4 mr-1" /> Rejeitar
                      </Button>
                    </div>
                  )}

                  {approval.rejectionReason && (
                    <p className="text-sm text-red-600 mt-2">
                      <strong>Motivo:</strong> {approval.rejectionReason}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <AlertDialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Rejeitar Atividade</AlertDialogTitle>
                  <AlertDialogDescription>
                    Forneça um motivo para a rejeição:
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <Textarea
                  placeholder="Motivo da rejeição..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
                <div className="flex gap-2">
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      const approval = approvals?.[0];
                      if (approval) handleReject(approval.id);
                    }}
                  >
                    Rejeitar
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialog>
          </TabsContent>

          {/* Time Tracking Tab */}
          <TabsContent value="time" className="space-y-4">
            <div className="flex gap-2">
              {timeStarted ? (
                <Button onClick={handleStopTime} disabled={stopTimeMutation.isPending} className="flex-1" variant="destructive">
                  <Clock className="h-4 w-4 mr-2" /> Parar Rastreamento
                </Button>
              ) : (
                <Button onClick={handleStartTime} disabled={startTimeMutation.isPending} className="flex-1">
                  <Clock className="h-4 w-4 mr-2" /> Iniciar Rastreamento
                </Button>
              )}
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {timeTracking?.map((tracking: any) => (
                <div key={tracking.id} className="p-3 border rounded bg-gray-50">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{tracking.name}</p>
                    <p className="text-sm font-bold">
                      {tracking.durationMinutes ? `${Math.round(tracking.durationMinutes / 60)}h ${tracking.durationMinutes % 60}m` : "Em progresso"}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {format(new Date(tracking.startTime), "dd/MM HH:mm")} - {tracking.endTime ? format(new Date(tracking.endTime), "HH:mm") : "..."}
                  </p>
                  {tracking.description && <p className="text-sm mt-1">{tracking.description}</p>}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
