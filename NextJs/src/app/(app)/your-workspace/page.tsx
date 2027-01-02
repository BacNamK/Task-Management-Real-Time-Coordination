import { Item } from '@/features/project/ui/component/ProjectItem';
import { yourWorkspace } from '@/features/project/service/project.action';

export const YourWorkspacePage = () => {
  return <YourWorkspaceContent />;
};

async function YourWorkspaceContent() {
  const workspace = await yourWorkspace();

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50/60">
      <main className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-6 p-5 sm:p-8">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            Personal workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            Your Workspace
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Open your personal project and continue working.
          </p>
        </header>

        {workspace ? (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Item item={workspace} />
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">
            Your workspace project is not available yet.
          </section>
        )}
      </main>
    </div>
  );
}

export default YourWorkspacePage;
