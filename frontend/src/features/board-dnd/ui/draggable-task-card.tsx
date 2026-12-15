import * as React from "react";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  attachClosestEdge,
  extractClosestEdge,
  type Edge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { TaskCard, type Task } from "@/entities/task";
import { createTaskDragData, isTaskDragData } from "../model/dnd-types";

interface DraggableTaskCardProps {
  task: Task;
  projectKey?: string;
  onClick?: () => void;
}

export function DraggableTaskCard({
  task,
  projectKey,
  onClick,
}: DraggableTaskCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [closestEdge, setClosestEdge] = React.useState<Edge | null>(null);

  React.useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    return combine(
      // 1. Делаем саму карточку перетаскиваемой
      draggable({
        element: el,
        getInitialData: () => createTaskDragData(task),
        onDragStart: () => setIsDragging(true),
        onDrop: () => setIsDragging(false),
      }),
      // 2. И одновременно целью сброса, чтобы вставлять другие карточки выше/ниже неё
      dropTargetForElements({
        element: el,
        canDrop: ({ source }) =>
          isTaskDragData(source.data) && source.data.task.id !== task.id,
        getData: ({ input }) =>
          attachClosestEdge(createTaskDragData(task), {
            element: el,
            input,
            allowedEdges: ["top", "bottom"],
          }),
        onDragEnter: ({ self }) => {
          setClosestEdge(extractClosestEdge(self.data));
        },
        onDrag: ({ self }) => {
          setClosestEdge(extractClosestEdge(self.data));
        },
        onDragLeave: () => {
          setClosestEdge(null);
        },
        onDrop: () => {
          setClosestEdge(null);
        },
      }),
    );
  }, [task]);

  return (
    <TaskCard
      ref={cardRef}
      task={task}
      projectKey={projectKey}
      onClick={onClick}
      isDragging={isDragging}
      closestEdge={
        closestEdge === "top" || closestEdge === "bottom" ? closestEdge : null
      }
    />
  );
}
