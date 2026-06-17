import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { loginLocal, getAvailableMockUsers } from "@/lib/localAuth";
import { useLocation } from "wouter";
import { LogIn } from "lucide-react";

export default function LocalLogin() {
  const [, setLocation] = useLocation();
  const [selectedUser, setSelectedUser] = useState("admin");
  const mockUsers = getAvailableMockUsers();

  const handleLogin = () => {
    const user = loginLocal(selectedUser);
    if (user) {
      // Redirecionar para home
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <LogIn className="w-12 h-12 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Login Local
          </h1>
          <p className="text-gray-600 text-sm">
            Modo de Testes - Sem Manus OAuth
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <label className="block text-sm font-medium text-gray-700">
            Selecione um usuário para teste:
          </label>

          <div className="space-y-2">
            {mockUsers.map(({ username, user }) => (
              <label
                key={username}
                className="flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors"
                style={{
                  borderColor:
                    selectedUser === username ? "#4f46e5" : "#e5e7eb",
                  backgroundColor:
                    selectedUser === username ? "#f0f4ff" : "transparent",
                }}
              >
                <input
                  type="radio"
                  name="user"
                  value={username}
                  checked={selectedUser === username}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-4 h-4 text-indigo-600 cursor-pointer"
                />
                <div className="ml-3 flex-1">
                  <p className="font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                  <p className="text-xs text-indigo-600 font-semibold">
                    {user.role === "admin" ? "👨‍💼 Gestor" : "👤 Colaborador"}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <Button
          onClick={handleLogin}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition-colors"
        >
          Entrar como {mockUsers.find((u) => u.username === selectedUser)?.user.name}
        </Button>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-900">
            <strong>💡 Dica:</strong> Este é o modo de teste local. Para usar em produção com Manus OAuth, defina <code className="bg-white px-1 rounded">VITE_LOCAL_AUTH=false</code> no .env.local
          </p>
        </div>
      </Card>
    </div>
  );
}
