import React, { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface Activity {
  id: number;
  title: string;
  description: string | null;
  priority: "baixa" | "média" | "alta";
  status: "a_fazer" | "em_progresso" | "concluido";
  assignedToId: number | null;
  dueDate: Date | null;
}

interface ActivityDialogProps {
  open: boolean;
  activity?: Activity | null;
  onOpenChange: (open: boolean) => void;
  onSave?: () => void;
}

export const ActivityDialog: React.FC<ActivityDialogProps> = ({
  open,
  activity,
  onOpenChange,
  onSave,
}) => {
  const [formData, setFormData] = useState<Partial<Activity>>({
    title: "",
    description: "",
    priority: "média",
    status: "a_fazer",
  });

  const { data: members = [] } = trpc.teams.getMembers.useQuery();
  const createMutation = trpc.activities.create.useMutation();
  const updateMutation = trpc.activities.update.useMutation();
  const utils = trpc.useUtils();

  useEffect(() => {
    if (activity) {
      setFormData(activity);
    } else {
      setFormData({
        title: "",
        description: "",
        priority: "média",
        status: "a_fazer",
      });
    }
  }, [activity, open]);

  const handleSave = async () => {
    if (!formData.title?.trim()) {
      alert("Título é obrigatório");
      return;
    }

    try {
      if (activity) {
        await updateMutation.mutateAsync({
          id: activity.id,
          title: formData.title,
          description: formData.description || undefined,
          priority: formData.priority,
          status: formData.status,
          assignedToId: formData.assignedToId || undefined,
          dueDate: formData.dueDate || undefined,
        });
      } else {
        await createMutation.mutateAsync({
          title: formData.title || "",
          description: formData.description ? formData.description : undefined,
          priority: (formData.priority || "média") as "baixa" | "média" | "alta",
          assignedToId: formData.assignedToId || undefined,
          dueDate: formData.dueDate || undefined,
        });
      }
      await utils.activities.list.invalidate();
      onOpenChange(false);
      onSave?.();
    } catch (error) {
      console.error("Failed to save activity:", error);
      alert("Erro ao salvar atividade");
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {activity ? "Editar Atividade" : "Nova Atividade"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={formData.title || ""}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Digite o título da atividade"
            />
          </div>

          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Digite a descrição da atividade"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="priority">Prioridade</Label>
              <Select
                value={formData.priority || "média"}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    priority: value as "baixa" | "média" | "alta",
                  })
                }
              >
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="baixa">Baixa</SelectItem>
                  <SelectItem value="média">Média</SelectItem>
                  <SelectItem value="alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status || "a_fazer"}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    status: value as "a_fazer" | "em_progresso" | "concluido",
                  })
                }
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="a_fazer">A Fazer</SelectItem>
                  <SelectItem value="em_progresso">Em Progresso</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="assignedTo">Atribuir a</Label>
            <Select
              value={String(formData.assignedToId || "")}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  assignedToId: value && value !== 'none' ? parseInt(value) : undefined,
                })
              }
            >
              <SelectTrigger id="assignedTo">
                <SelectValue placeholder="Selecione um membro" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ninguém</SelectItem>
                {members.map((member: any) => (
                  <SelectItem key={member.userId} value={String(member.userId)}>
                    {member.name || "Sem nome"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="dueDate">Prazo</Label>
            <Input
              id="dueDate"
              type="datetime-local"
              value={
                formData.dueDate
                  ? new Date(formData.dueDate).toISOString().slice(0, 16)
                  : ""
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  dueDate: e.target.value ? new Date(e.target.value) : null,
                })
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {activity ? "Atualizar" : "Criar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
