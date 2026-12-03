import Link from "next/link";
import { Bookmark, CalendarDays } from "lucide-react";
import { getQuickTasks } from "../../feature/task/service/task.action";

export default async function MyTasksPage() {
  const tasks = await getQuickTasks();

  return (
    <main className="h-full w-full overflow-y-auto bg-white p-5 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <div className="flex items-center gap-2 text-black">
            <Bookmark size={18} fill="currentColor" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              My Tasks
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-black">
            Quick tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tasks you have pinned for quick access.
          </p>
        </header>

        {tasks.length ? (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link
                  href={`/projects/${task.board?.project.uuid}/${task.boardId}/task/${task.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-black hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <div className="min-w-0">
                    <h2 className="truncate font-medium text-black">
                      {task.title}
                    </h2>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {task.board?.project.name ??
                        task.board?.title ??
                        "Project task"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-xs text-slate-500">
                    <CalendarDays size={14} />
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "No due date"}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Bookmark className="mx-auto text-slate-400" size={28} />
            <h2 className="mt-3 font-medium text-slate-800">
              No quick tasks yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Open a task and pin it to see it here.
            </p>
            <Link
              href="/projects"
              className="mt-4 inline-flex text-sm font-medium text-black underline underline-offset-4 hover:text-slate-600"
            >
              Browse projects
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
