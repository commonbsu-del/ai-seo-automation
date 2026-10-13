import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { getCurrentClient } from '@/lib/auth/client-access';
import { getTaskDetail } from '@/lib/data/tasks';
import { getTaskDetailById } from '@/data/mock-tasks';
import { TaskDetailPage } from '@/components/tasks/task-detail-page';

interface TaskPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: TaskPageProps): Promise<Metadata> {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const detail = activeClient ? await getTaskDetail(activeClient.id, id) : getTaskDetailById(id);
  const title = detail ? detail.task.title : 'Task Detail';

  return {
    title: `${title} | SEO Tasks | BrandSure SEO`,
    description: detail ? detail.task.description : 'Plan, assign, and track SEO execution work.',
  };
}

export default async function TaskDetailPageWrapper({ params }: TaskPageProps) {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const detailData = activeClient ? await getTaskDetail(activeClient.id, id) : getTaskDetailById(id);

  if (!detailData) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#EDEDED] p-6 lg:p-8 flex items-center justify-center">
        <div className="max-w-md w-full rounded-xl border border-[#27272A] bg-[#121214] p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Task Not Found</h2>
            <p className="text-xs text-[#71717A] mt-1">
              No SEO task matching &quot;{id}&quot; was found in this client workspace.
            </p>
          </div>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] text-xs font-medium text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Tasks</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="p-6 max-w-[1400px] mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-[#18181B] rounded-lg w-1/3" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 h-96 bg-[#18181B] rounded-lg" />
            <div className="lg:col-span-4 h-96 bg-[#18181B] rounded-lg" />
          </div>
        </div>
      }
    >
      <TaskDetailPage initialData={detailData} />
    </Suspense>
  );
}
