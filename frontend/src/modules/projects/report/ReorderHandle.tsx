import { ArrowDownOutlined, ArrowUpOutlined, HolderOutlined } from '@ant-design/icons';
import { Dropdown } from 'antd';
import type { DragEvent } from 'react';
import styled from 'styled-components';

import { colors, radius } from '@/theme';

// alça de reordenar: arrasta com o mouse; tocada (celular) ou clicada abre "mover para cima / para baixo"
const Handle = styled.button`
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  padding: 0;
  border: none;
  border-radius: ${radius.field}px;
  background: transparent;
  color: ${colors.textMuted};
  font-size: 14px;
  cursor: grab;
  user-select: none;
  touch-action: manipulation;

  &:hover,
  &[aria-expanded='true'] {
    color: ${colors.textDark};
    background: ${colors.bgMuted};
  }

  &:active {
    cursor: grabbing;
  }

  &:focus-visible {
    outline: 2px solid ${colors.blue};
    outline-offset: 1px;
  }

  /* toque: área maior para o dedo */
  @media (pointer: coarse) {
    width: 36px;
    height: 36px;
  }
`;

interface ReorderHandleProps {
  /** Name of the item, for the screen reader ("Mover a atividade X"). */
  label: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onShift: (delta: -1 | 1) => void;
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
}

/** Drag handle that also opens a move up / move down menu, so reordering works by touch and keyboard too. */
export function ReorderHandle({ label, canMoveUp, canMoveDown, onShift, onDragStart, onDragEnd }: ReorderHandleProps) {
  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items: [
          { key: 'up', icon: <ArrowUpOutlined />, label: 'Mover para cima', disabled: !canMoveUp },
          { key: 'down', icon: <ArrowDownOutlined />, label: 'Mover para baixo', disabled: !canMoveDown },
        ],
        onClick: ({ key, domEvent }) => {
          domEvent.stopPropagation();
          onShift(key === 'up' ? -1 : 1);
        },
      }}
    >
      <Handle
        type="button"
        draggable
        title="Arraste ou clique para mover"
        aria-label={`Mover ${label}`}
        onClick={(e) => e.stopPropagation()}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <HolderOutlined aria-hidden />
      </Handle>
    </Dropdown>
  );
}
