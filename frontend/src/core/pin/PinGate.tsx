import { LockOutlined } from '@ant-design/icons';
import { Button, Form, Input } from 'antd';
import { type ReactNode, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { errorMessage } from '@/core/api/client';
import { profileApi } from '@/core/auth/profile';
import { PageLoading } from '@/core/layout/PageLoading';
import { moduleOfPath } from '@/core/modules/moduleOfPath';
import { PIN_FORMAT_MESSAGE, PIN_PATTERN, PIN_PROTECTED_GROUP, usePin } from '@/core/pin/pinContext';
import { SETTINGS_PATH } from '@/core/settings/routes';
import { ErrorState, IconCircle, PageContainer } from '@/core/ui';
import { MODULES } from '@/modules';
import { colors, fontSize, radius } from '@/theme';

// o servidor fecha depois de 30 min sem uso; a tela confere a cada minuto para não deixar os dados à mostra
const CHECK_EVERY_MS = 60 * 1000;

const Panel = styled.section`
  width: 100%;
  max-width: 400px;
  margin: 48px auto 0;
  padding: 32px 28px 24px;
  background: ${colors.bgElevated};
  border: 1px solid ${colors.border};
  border-radius: ${radius.card}px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  @media (max-width: 480px) {
    margin-top: 16px;
    padding: 24px 20px 20px;
  }

  h1 {
    margin: 16px 0 6px;
    font-size: ${fontSize.section}px;
    font-weight: 600;
    color: ${colors.navy};
    text-wrap: balance;
  }

  > p {
    margin: 0 0 20px;
    font-size: ${fontSize.support}px;
    color: ${colors.textMuted};
    text-wrap: pretty;
  }

  form {
    width: 100%;
    text-align: left;
  }
`;

const Forgot = styled.p`
  margin: 16px 0 0;
  font-size: 12.5px;
  color: ${colors.textMuted};

  button {
    padding: 0;
    background: none;
    border: none;
    font: inherit;
    color: ${colors.blue};
    cursor: pointer;
  }

  button:hover {
    text-decoration: underline;
    text-underline-offset: 2px;
  }
`;

function UnlockScreen() {
  const { unlock } = usePin();
  const navigate = useNavigate();
  const [form] = Form.useForm<{ pin: string }>();
  const [saving, setSaving] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);

  async function submit({ pin }: { pin: string }) {
    setSaving(true);
    setWrong(null);
    try {
      await unlock(pin);
    } catch (error) {
      // PIN errado ou tentativas demais: a mensagem do servidor diz o que fazer
      setWrong(errorMessage(error));
      form.setFieldValue('pin', '');
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageContainer>
      <Panel aria-labelledby="pin-title">
        <IconCircle $tone="blue" $size={48} aria-hidden>
          <LockOutlined />
        </IconCircle>
        <h1 id="pin-title">Gestão Contábil bloqueada</h1>
        <p>Digite o seu PIN para abrir Clientes, Recebimentos e Geração de DAS.</p>
        <Form form={form} layout="vertical" requiredMark={false} onFinish={submit} onValuesChange={() => setWrong(null)}>
          <Form.Item
            label="PIN"
            name="pin"
            validateStatus={wrong ? 'error' : undefined}
            help={wrong ?? undefined}
            rules={[
              { required: true, message: 'Digite o PIN' },
              { pattern: PIN_PATTERN, message: PIN_FORMAT_MESSAGE },
            ]}
          >
            <Input.Password autoFocus inputMode="numeric" autoComplete="off" maxLength={8} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={saving}>
            Abrir
          </Button>
        </Form>
        <Forgot>
          Esqueceu o PIN? Remova em{' '}
          <button type="button" onClick={() => navigate(SETTINGS_PATH)}>
            Ajustes &gt; Perfil
          </button>{' '}
          com a senha da conta.
        </Forgot>
      </Panel>
    </PageContainer>
  );
}

/** Screens of the Gestão Contábil open only after the PIN is typed in this session; the others pass through. */
export function PinGate({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { status, error, reload, setStatus, lock } = usePin();
  const protectedRoute = moduleOfPath(MODULES, location.pathname)?.group === PIN_PROTECTED_GROUP;
  const unlocked = !!status?.enabled && status.unlocked;
  const open = protectedRoute && unlocked;

  // saiu da Gestão Contábil (para outro módulo ou Ajustes): bloqueia de novo; entre Clientes, Recebimentos e DAS segue aberta
  useEffect(() => {
    if (!protectedRoute && unlocked) void lock().catch(() => undefined);
  }, [protectedRoute, unlocked, lock]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setInterval(() => {
      // falha de rede não fecha a tela: só a resposta do servidor decide
      profileApi
        .pinStatus()
        .then(setStatus)
        .catch(() => undefined);
    }, CHECK_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [open, setStatus]);

  if (!protectedRoute) return <>{children}</>;
  if (error)
    return (
      <PageContainer>
        <ErrorState message={error} onRetry={reload} />
      </PageContainer>
    );
  if (!status) return <PageLoading />;
  if (status.enabled && !status.unlocked) return <UnlockScreen />;
  return <>{children}</>;
}
