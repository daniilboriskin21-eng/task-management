import * as React from "react";
import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { isTaskDragData } from "../model/dnd-types";
import {
  calculateTaskMove,
  type ColumnWithTasks,
  type TaskMoveResult,
} from "../model/calculate-move";

interface UseBoardDndOptions {
  columnsWithTasks: readonly ColumnWithTasks[];
  onMoveTask?: (move: TaskMoveResult) => void;
}

export function useBoardDnd({
  columnsWithTasks,
  onMoveTask,
}: UseBoardDndOptions) {
  React.useEffect(() => {
    return monitorForElements({
      canMonitor: ({ source }) => isTaskDragData(source.data),
      onDrop: ({ source, location }) => {
        if (!isTaskDragData(source.data)) return;

        const move = calculateTaskMove(
          source.data.task,
          location.current.dropTargets,
          columnsWithTasks,
        );

        if (move) {
          onMoveTask?.(move);
        }
      },
    });
  }, [columnsWithTasks, onMoveTask]);
}
