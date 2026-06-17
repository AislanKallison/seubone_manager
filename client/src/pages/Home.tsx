import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KanbanBoard } from "@/components/KanbanBoard";
import { DashboardKPIs } from "@/components/DashboardKPIs";
import { ActivityDialog } from "@/components/ActivityDialog";
import ActivityList from "@/components/ActivityList";
import { LayoutDashboard, Trello, LogOut, List } from "lucide-react";
import { getLoginUrl } from "@/const";
import { isLocalAuthEnabled } from "@/lib/localAuth";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Se local auth está ativado, redirecionar para página de login local
    if (isLocalAuthEnabled()) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Gestão de Atividades
              </h1>
              <p className="text-gray-600">Seu Bone - Bonés Personalizados</p>
            </div>

            <p className="text-gray-600 mb-6 text-center">
              Organize seu time com um quadro Kanban intuitivo e rastreie o progresso em tempo real.
            </p>

            <Button
              onClick={() => setLocation("/login")}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Fazer Login (Modo Teste)
            </Button>
          </div>
        </div>
      );
    }

    // Caso contrário, usar login do Manus
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Gestão de Atividades
            </h1>
            <p className="text-gray-600">Seu Bone - Bonés Personalizados</p>
          </div>

          <p className="text-gray-600 mb-6 text-center">
            Organize seu time com um quadro Kanban intuitivo e rastreie o progresso em tempo real.
          </p>

          <a href={getLoginUrl()}>
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
              Fazer Login
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/manus-storage/seubone-logo_f050337c.png"
              alt="Seu Bone Logo"
              className="h-12 object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestão de Atividades
              </h1>
              <p className="text-sm text-gray-600">Seu Bone - Bonés Personalizados</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <Button
              onClick={() => logout()}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="kanban" className="gap-2">
              <Trello className="w-4 h-4" />
              Kanban
            </TabsTrigger>
            <TabsTrigger value="atividades" className="gap-2">
              <List className="w-4 h-4" />
              Atividades
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <DashboardKPIs />
          </TabsContent>

          <TabsContent value="kanban" className="space-y-6">
            <div className="flex justify-end mb-4">
              <Button
                onClick={() => {
                  setSelectedActivity(null);
                  setDialogOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                + Nova Atividade
              </Button>
            </div>
            <KanbanBoard
              onEditActivity={(activity) => {
                setSelectedActivity(activity);
                setDialogOpen(true);
              }}
              onCreateActivity={() => {
                setSelectedActivity(null);
                setDialogOpen(true);
              }}
            />
          </TabsContent>

          <TabsContent value="atividades" className="space-y-6">
            <div className="flex justify-end mb-4">
              <Button
                onClick={() => {
                  setSelectedActivity(null);
                  setDialogOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                + Nova Atividade
              </Button>
            </div>
            <ActivityList
              onActivitySelect={(activity) => {
                setSelectedActivity(activity);
                setDialogOpen(true);
              }}
            />
          </TabsContent>
        </Tabs>
      </main>

      <ActivityDialog
        open={dialogOpen}
        activity={selectedActivity}
        onOpenChange={setDialogOpen}
        onSave={() => {
          setDialogOpen(false);
          setSelectedActivity(null);
        }}
      />
    </div>
  );
}
