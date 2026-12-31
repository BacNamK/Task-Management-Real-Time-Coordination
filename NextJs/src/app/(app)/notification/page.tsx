import { PageClient } from '@/features/notification/pageClient';
import { getNotifications } from '@/features/notification/service/notification.action';

export default async function Page() {
    const notifications = await getNotifications();
    return <PageClient initialNotifications={notifications} />;
}
