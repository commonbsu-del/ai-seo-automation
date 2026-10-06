import { Suspense } from 'react';
import { Metadata } from 'next';
import { TasksPageContent } from '@/components/tasks/tasks-page';
import { getCurrentClient } from '@/lib/auth/client-access';
import { getClientTasks } from '@/lib/data/tasks';

export const metadata: Metadata = {
  title: 'SEO Tasks | BrandSure SEO',
  description: 'Plan, assign, and track SEO execution work and optimization deliverables for client workspaces.',
};

export default async function TasksPage() {
  const activeClient = await getCurrentClient();
  const tasksResult = activeClient ? await getClientTasks(activeClient.id) : null;
  const initialTasks = tasksResult ? tasksResult.data : [];

  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-slate-800/40 rounded-xl w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-800/40 rounded-xl" />
            ))}
          </div>
          <div className="h-12 bg-slate-800/40 rounded-xl" />
          <div className="h-96 bg-slate-800/40 rounded-xl" />
        </div>
      }
    >
      <TasksPageContent initialTasks={initialTasks} />
    </Suspense>
  );
}
