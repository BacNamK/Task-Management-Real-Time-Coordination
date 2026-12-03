import TaskRealtime from "./TaskRealtime";

const Page = async ({ params }: { params: Promise<{ taskId: string }> }) => {
  const { taskId } = await params;
  return <TaskRealtime taskId={taskId} />;
};

export default Page;
