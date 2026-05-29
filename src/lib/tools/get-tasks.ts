import { getTasks } from "../supabase/tasks";

export async function getTasksTool() {
  const tasks = await getTasks();

  return tasks.map((task) => ({
    title: task.title,
    status: task.status,
  }));
}