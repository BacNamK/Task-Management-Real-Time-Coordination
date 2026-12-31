import { AppSidebar } from '../../components/shared/AppSidebar';
import { SidebarController } from '../../components/shared/SidebarController';
import { SidebarProvider } from '../../components/ui/sidebar';
import { auth } from '../../lib/auth/auth';
import { SocketProvider } from '../../lib/socket/socketConText';
import AppProviders from '@/providers/AppProviders';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const session = await auth();
    const user = session?.user;

    return (
        <SocketProvider enabled={Boolean(user?.id)}>
            <AppProviders user={user ?? null}>
                <SidebarProvider>
                    <SidebarController />
                    <AppSidebar user={user} />
                    <main className="h-screen min-w-0 w-full overflow-hidden">{children}</main>
                </SidebarProvider>
            </AppProviders>
        </SocketProvider>
    );
}
