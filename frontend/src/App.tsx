import { Button } from '@/shared/ui/button'
import { Plus, ArrowRight } from 'lucide-react'

export function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Дизайн-система & Базовый UI
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Проверка вариантов кнопок на CVA и React 19
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button>
          <Plus />
          Создать задачу
        </Button>
        <Button variant="secondary">Вторичная</Button>
        <Button variant="outline">Контурная</Button>
        <Button variant="ghost">Ghost кнопка</Button>
        <Button variant="destructive">Удалить</Button>
        <Button size="icon" variant="outline">
          <ArrowRight />
        </Button>
      </div>
    </div>
  )
}

export default App