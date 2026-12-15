import * as React from "react";
import { dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { BoardColumn, type Column } from "@/entities/board";
import { createColumnDropData, isTaskDragData } from "../model/dnd-types";

interface DroppableBoardColumnProps {
  column: Column;
  count: number;
  children: React.ReactNode;
  onAddTaskClick?: () => void;
  onEditColumnClick?: () => void;
  onDeleteColumnClick?: () => void;
}

export function DroppableBoardColumn({
  column,
  count,
  children,
  onAddTaskClick,
  onEditColumnClick,
  onDeleteColumnClick,
}: DroppableBoardColumnProps) {
  const columnRef = React.useRef<HTMLDivElement>(null);
  const [isDraggedOver, setIsDraggedOver] = React.useState(false);

  React.useEffect(() => {
    const el = columnRef.current;
    if (!el) return;

    return dropTargetForElements({
      element: el,
      canDrop: ({ source }) => isTaskDragData(source.data),
      getData: () => createColumnDropData(column.id),
      onDragEnter: () => setIsDraggedOver(true),
      onDragLeave: () => setIsDraggedOver(false),
      onDrop: () => setIsDraggedOver(false),
    });
  }, [column.id]);

  return (
    <BoardColumn
      ref={columnRef}
      column={column}
      count={count}
      isDraggedOver={isDraggedOver}
      onAddTaskClick={onAddTaskClick}
      onEditColumnClick={onEditColumnClick}
      onDeleteColumnClick={onDeleteColumnClick}
    >
      {children}
    </BoardColumn>
  );
}
