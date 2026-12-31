import { getAll } from '@/features/project-members/service/project-members.action';
import ProjectPageClient from '@/features/project/PageClient';

const Page = async () => {
    const projectAll = await getAll();
    return <ProjectPageClient initialprojects={projectAll} />;
};

export default Page;
