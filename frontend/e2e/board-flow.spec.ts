import { expect, test } from "@playwright/test";

test("Полный сценарий: логин -> создание -> Drag-and-Drop -> reload -> удаление", async ({
  page,
}) => {
  const uniqueTitle = `E2E задача ${Date.now()}`;

  // 1. Заход на защищенную главную -> редирект на /login
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);

  // 2. Вход под демо-аккаунтом
  await page.getByPlaceholder("name@example.com").fill("demo@example.com");
  await page.getByPlaceholder("••••••••").fill("demo12345");
  await page.getByRole("button", { name: "Войти в аккаунт" }).click();

  // 3. Ждём загрузки реальной доски и колонок
  await expect(page).toHaveURL("http://localhost:5173/");
  const toDoColumn = page.locator('[data-column-name="To Do"]');
  const doneColumn = page.locator('[data-column-name="Done"]');
  await expect(toDoColumn).toBeVisible();
  await expect(doneColumn).toBeVisible();

  // 4. Создаём новую задачу через кнопку «Новая задача»
  await page.getByRole("button", { name: /Новая задача/ }).click();
  await page.getByPlaceholder("Что нужно сделать?").fill(uniqueTitle);
  await page.getByRole("button", { name: "Создать задачу" }).click();

  // Проверяем, что карточка появилась в колонке To Do
  const cardInToDo = toDoColumn.locator(`[data-task-title="${uniqueTitle}"]`);
  await expect(cardInToDo).toBeVisible();

  // 5. Перетаскиваем карточку в шапку колонки Done
  await cardInToDo.dragTo(doneColumn, {
    targetPosition: { x: 40, y: 24 },
  });

  // Проверяем оптимистичное перемещение
  const cardInDone = doneColumn.locator(`[data-task-title="${uniqueTitle}"]`);
  await expect(cardInDone).toBeVisible();

  // Даём PATCH-запросу гарантированно завершиться перед перезагрузкой
  await page.waitForTimeout(300);

  // 6. Перезагружаем страницу (F5) и проверяем, что всё сохранилось в PostgreSQL
  await page.reload();
  await expect(page).toHaveURL("http://localhost:5173/");
  const doneAfterReload = page.locator('[data-column-name="Done"]');
  const cardAfterReload = doneAfterReload.locator(
    `[data-task-title="${uniqueTitle}"]`,
  );
  await expect(cardAfterReload).toBeVisible();

  // 7. Убираем за собой: открываем модалку и удаляем тестовую задачу
  await cardAfterReload.click();
  await page.getByRole("button", { name: "Удалить" }).click();
  await page.getByRole("button", { name: "Подтвердить удаление" }).click();
  await expect(cardAfterReload).toBeHidden();
});
