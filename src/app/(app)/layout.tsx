import React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
} from '@/components/ui/sidebar';
import AppHeader from '@/components/layout/AppHeader';
import { SidebarNav } from '@/components/layout/SidebarNav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 256 256"
              className="h-8 w-8 text-primary"
            >
              <rect width="256" height="256" fill="none" />
              <path
                d="M45.4,177.A95.9,95.9,0,1,1,128,224a95.2,95.2,0,0,1-81.8-45.2"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="24"
              />
              <polyline
                points="48.3 120.3 88.3 160.3 152.3 96.3"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="24"
              />
              <path
                d="M160,224a95.3,95.3,0,0,1-32-6.4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="24"
              />
              <path
                d="M45.4,177A95.9,95.9,0,0,1,32,128,95.2,95.2,0,0,1,77.2,46.2"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="24"
              />
            </svg>
            <h1 className="text-xl font-headline font-bold text-primary group-data-[collapsible=icon]:hidden">
              Nuvoco Risk
            </h1>
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <main className="p-4 lg:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
