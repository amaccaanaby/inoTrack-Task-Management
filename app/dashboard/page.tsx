'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../services/api'; 
import toast, { Toaster } from 'react-hot-toast';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        activeProjectsCount: 0,
        activeTasksCount: 0,
        completedTasks: 0,
        allProjects: [] as any[], 
        allTasks: [] as any[]    
    });

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            const [resProjects, resTasks] = await Promise.all([
                api.get('/projects', { headers }),
                api.get('/tasks', { headers })
            ]);

            let tasks = resTasks.data;
            let projects = resProjects.data;

            // --- LOGIKA SINKRONISASI OTOMATIS (Dua Arah) ---
            const updatedProjects = await Promise.all(projects.map(async (project: any) => {
                const relatedTasks = tasks.filter((t: any) => t.project_id === project.id);
                
                if (relatedTasks.length === 0) return project;

                const isAllTasksFinished = relatedTasks.every((t: any) => t.status === 'completed');
                const hasActiveTasks = relatedTasks.some((t: any) => t.status !== 'completed');

                // 1. Jika semua task selesai tapi project masih aktif -> Tutup Project (Complete)
                if (isAllTasksFinished && project.status !== 'completed') {
                    await api.put(`/projects/${project.id}`, { ...project, status: 'completed' }, { headers });
                    return { ...project, status: 'completed' };
                }

                // 2. Jika ada task yang aktif tapi project sudah completed -> Buka Project (In-Progress)
                if (hasActiveTasks && project.status === 'completed') {
                    await api.put(`/projects/${project.id}`, { ...project, status: 'in-progress' }, { headers });
                    return { ...project, status: 'in-progress' };
                }

                return project;
            }));

            setStats({
                activeProjectsCount: updatedProjects.filter((p: any) => p.status !== 'completed').length,
                activeTasksCount: tasks.filter((t: any) => t.status !== 'completed').length,
                completedTasks: tasks.filter((t: any) => t.status === 'completed').length,
                allProjects: updatedProjects,
                allTasks: tasks 
            });
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        }
    };

    const handleCheckTask = async (task: any) => {
        const tId = toast.loading('Updating task status...');
        try {
            const token = localStorage.getItem('token');
            // Di dashboard, klik centang berarti set ke completed
            await api.put(`/tasks/${task.id}`, { ...task, status: 'completed' }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success(`Task completed!`, { id: tId });
            fetchDashboardData(); 
        } catch (error: any) {
            toast.error('Gagal update task', { id: tId });
        }
    };

    const handleCheckProject = async (project: any) => {
        const tId = toast.loading('Finishing project & all tasks...');
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            // Set project ke completed
            await api.put(`/projects/${project.id}`, { ...project, status: 'completed' }, { headers });

            // Set semua task di bawahnya ke completed juga
            const relatedTasks = stats.allTasks.filter((t: any) => t.project_id === project.id);
            await Promise.all(relatedTasks.map(async (t: any) => {
                if (t.status !== 'completed') {
                    return api.put(`/tasks/${t.id}`, { ...t, status: 'completed' }, { headers });
                }
            }));

            toast.success(`Project and related tasks finished!`, { id: tId });
            fetchDashboardData(); 
        } catch (error: any) {
            toast.error('Gagal sinkronisasi', { id: tId });
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    useEffect(() => { fetchDashboardData(); }, []);

    return (
        <div className="flex min-h-screen bg-[#F0F4F4] font-sans text-[#25343F]">
            <Toaster position="top-right" />
            
            <aside className="w-64 bg-white p-8 border-r border-gray-100 flex flex-col shrink-0 fixed h-full shadow-sm z-10">
                <h1 className="text-[32px] font-black text-[#FF9B51] mb-[55px]">InoTrack</h1>
                <nav className="space-y-6 text-gray-400 font-bold flex-1">
                    <Link href="/dashboard" className="block text-[#25343F]">• Dashboard</Link>
                    <Link href="/projects" className="block hover:text-[#25343F] transition-colors">• Projects</Link>
                    <Link href="/tasks" className="block hover:text-[#25343F] transition-colors">• Tasks</Link>
                </nav>
                <div className="pt-4 border-t border-gray-50 mt-auto">
                    <button onClick={handleLogout} className="block w-full text-left text-gray-400 font-bold hover:text-red-500 transition-colors">• Logout</button>
                </div>
            </aside>

            <main className="flex-1 ml-64 p-12">
                <header className="mb-10">
                    <h2 className="text-[40px] font-semibold tracking-tight">Dashboard Overview</h2>
                </header>
                
                <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-4 space-y-6">
                        <StatCard title="Active Projects" value={stats.activeProjectsCount} />
                        <StatCard title="Active Tasks" value={stats.activeTasksCount} />
                        <StatCard title="Completed Tasks" value={stats.completedTasks} />
                    </div>

                    <div className="col-span-8 bg-[#C8CED3] rounded-[30px] p-10 shadow-lg min-h-[500px]">
                        <div className="mb-16">
                            <h3 className="text-[28px] font-bold text-center mb-10 text-[#25343F]">Active Projects</h3>
                            <div className="space-y-6 max-h-[200px] overflow-y-auto px-4 custom-scrollbar">
                                {stats.allProjects
                                    .filter(p => p.status !== 'completed')
                                    .map((p: any) => (
                                    <div key={p.id} className="flex items-center gap-4 text-xl font-medium">
                                        <input type="checkbox" checked={false} className="w-6 h-6 rounded accent-[#FF9B51] cursor-pointer" onChange={() => handleCheckProject(p)} />
                                        <span>{p.name}</span>
                                    </div>
                                ))}
                                {stats.allProjects.filter(p => p.status !== 'completed').length === 0 && (
                                    <p className="text-center text-gray-500 italic opacity-60">No active projects</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[28px] font-bold text-center mb-10 text-[#25343F]">Active Tasks</h3>
                            <div className="space-y-6 max-h-[220px] overflow-y-auto px-4 custom-scrollbar">
                                {stats.allTasks
                                    .filter(t => t.status !== 'completed')
                                    .map((t: any) => (
                                    <div key={t.id} className="flex items-center gap-4 text-xl font-medium group">
                                        <input type="checkbox" checked={false} className="w-6 h-6 rounded accent-[#FF9B51] cursor-pointer" onChange={() => handleCheckTask(t)} />
                                        <span>{t.title}</span>
                                    </div>
                                ))}
                                {stats.allTasks.filter(t => t.status !== 'completed').length === 0 && (
                                    <p className="text-center text-gray-500 italic opacity-60">No pending tasks</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

function StatCard({ title, value }: { title: string, value: number }) {
    return (
        <div className="bg-[#C8CED3] p-10 rounded-[25px] shadow-lg flex flex-col items-center justify-center border border-gray-200/50">
            <span className="text-[11px] font-bold text-gray-600 mb-2 uppercase tracking-[0.2em]">{title}</span>
            <span className="text-7xl font-black text-[#25343F]">{value}</span>
        </div>
    );
}