import { Spin } from 'antd';
import { lazy, Suspense } from 'react';
import { createHashRouter, Navigate, RouterProvider } from 'react-router-dom';
import styled from 'styled-components';

import { useAuth } from '@/core/auth/authContext';
import { AppLayout } from '@/core/layout/AppLayout';
import { HomeRedirect } from '@/core/modules/ModuleGate';
import { ModulesProvider } from '@/core/modules/ModulesProvider';
import { settingsRoutes } from '@/core/settings/routes';
import { MODULES } from '@/modules';

const Centered = styled.div`
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
`;

// tela de login: só baixada quando não há sessão (quem já entrou não paga pelo formulário)
const LoginPage = lazy(() => import('@/core/auth/LoginPage').then((m) => ({ default: m.LoginPage })));

// URLs com "#" (ex.: /#/projetos): o servidor entrega sempre a mesma página
const router = createHashRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      // página inicial: o primeiro módulo ligado em Ajustes > Módulos
      { index: true, element: <HomeRedirect /> },
      ...MODULES.flatMap((m) => m.routes),
      // telas do sistema (não são módulos da navegação)
      ...settingsRoutes,
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export function App() {
  const { session } = useAuth();

  const loading = (
    <Centered>
      <Spin size="large" />
    </Centered>
  );

  if (session.status === 'checking') return loading;
  if (session.status === 'anonymous') {
    return (
      <Suspense fallback={loading}>
        <LoginPage notice={session.notice} />
      </Suspense>
    );
  }
  return (
    <ModulesProvider>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </ModulesProvider>
  );
}
