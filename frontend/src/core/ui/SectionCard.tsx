import { Card } from 'antd';
import type { ReactNode } from 'react';
import styled from 'styled-components';

import { shadows } from '@/theme';

const StyledCard = styled(Card)`
  box-shadow: ${shadows.sm};
  min-width: 0;

  /* título e controles quebram de linha em telas estreitas, sem sobrepor */
  .ant-card-head-wrapper {
    flex-wrap: wrap;
    gap: 8px 16px;
    padding-block: 10px;
  }

  /* no celular o título encolhe e quebra de linha em vez de empurrar a página para o lado */
  .ant-card-head-title {
    flex: 0 1 auto;
    min-width: 0;
    white-space: normal;
  }

  .ant-card-extra {
    margin-inline-start: auto;
    max-width: 100%;
    min-width: 0;
  }

  /* filtros em abas (Todos / Em andamento / ...) rolam dentro do card quando não cabem */
  .ant-card-extra .ant-segmented {
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }
`;

interface SectionCardProps {
  title?: ReactNode;
  /** Link or controls on the right of the title. */
  extra?: ReactNode;
  /** Content goes edge to edge (lists, tables). */
  flush?: boolean;
  children: ReactNode;
  className?: string;
}

/** White card with a title bar: the content block of every module. */
export function SectionCard({ title, extra, flush = false, children, className }: SectionCardProps) {
  return (
    <StyledCard className={className} title={title} extra={extra} styles={{ body: flush ? { padding: 0 } : undefined }}>
      {children}
    </StyledCard>
  );
}
