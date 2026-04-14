'use client';

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { useEffect, useState, useMemo } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { getProjectsAction } from '@/actions/projects/getProject';
import { getTasksAction } from '@/actions/tasks/getAllTask'; 
import { 
    startOfWeek, 
    format, 
    startOfMonth, 
    subWeeks, 
    subMonths, 
    isWithinInterval, 
    endOfWeek,
    endOfMonth,
    max,
    parseISO
} from 'date-fns';

type ProjectFilter = 'COMPLETED' | 'ON_GOING';

export const ProjectTrends = () => {
    const [view, setView] = useState<'weekly' | 'monthly'>('weekly');
    const [filter, setFilter] = useState<ProjectFilter>('COMPLETED');
    const [projects, setProjects] = useState<any[]>([]);
    const [allTasks, setAllTasks] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [projRes, taskRes] = await Promise.all([
                    getProjectsAction(),
                    getTasksAction({}) 
                ]);

                if (projRes.success) setProjects(projRes.data);
                if (taskRes.success) setAllTasks(taskRes.data);
            } catch (error) {
                console.error("Error fetching project trends:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const chartData = useMemo(() => {
        const processedProjects = projects.map(project => {
            const projectTasks = allTasks.filter(t => t.projectId === project.id);
            
            // A project is completed ONLY if it has tasks AND all are COMPLETED
            const isAllFinished = projectTasks.length > 0 && projectTasks.every(t => t.taskStatus === 'COMPLETED');
            
            if (filter === 'COMPLETED') {
                if (!isAllFinished) return null;
                // Plot by the date the last task was finished
                const completionDates = projectTasks.map(t => new Date(t.updatedAt || t.createdAt));
                return { trendDate: max(completionDates) };
            } else {
                // ONGOING: Project is NOT completed
                if (isAllFinished) return null;
                // Plot by the date the project was CREATED
                return { trendDate: new Date(project.createdAt) };
            }
        }).filter(Boolean);

        const range = view === 'weekly' ? 14 : 6;
        
        const generatedData = Array.from({ length: range }).map((_, i) => {
            const date = view === 'weekly' ? subWeeks(new Date(), i) : subMonths(new Date(), i);
            const start = view === 'weekly' ? startOfWeek(date) : startOfMonth(date);
            const end = view === 'weekly' ? endOfWeek(date) : endOfMonth(date);
            
            const count = processedProjects.filter((p: any) => 
                isWithinInterval(p.trendDate, { start, end })
            ).length;

            return { 
                name: view === 'weekly' ? `Week ${range - i}` : format(start, 'MMM'), 
                projects: count,
                sortKey: start 
            };
        });

        return generatedData.sort((a, b) => a.sortKey.getTime() - b.sortKey.getTime());
    }, [view, projects, allTasks, filter]);

    const generateYAxisTicks = (data: any[]) => {
        const maxVal = Math.max(...data.map((d) => d.projects), 10);
        const upperLimit = Math.ceil(maxVal / 2) * 2;
        return Array.from({ length: (upperLimit / 2) + 1 }, (_, i) => i * 2);
    };

    if (isLoading) return <div className="h-80 flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" /></div>;

    return (
        <div className='bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm w-full'>
            <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
                <div>
                    <h3 className='text-xl sm:text-[22px] font-medium text-[#1E1E1E]'>Projects Trends</h3>
                    <div className='flex items-center gap-1 text-sm sm:text-[18px] text-[#888888] mt-1 lowercase font-medium'>
                        showing:
                        <div className="relative inline-block">
                            <select 
                                value={filter}
                                onChange={(e) => setFilter(e.target.value as ProjectFilter)}
                                className="appearance-none bg-blue-50 text-blue-600 text-[10px] sm:text-[12px] font-bold px-3 py-1 pr-8 rounded cursor-pointer outline-none border-none uppercase"
                            >
                                <option value="COMPLETED">Projects Completed</option>
                                <option value="ON_GOING">Ongoing Projects</option>
                            </select>
                            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600 pointer-events-none" />
                        </div>
                    </div>
                </div>

                <div className='flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto'>
                    {(['weekly', 'monthly'] as const).map((v) => (
                        <button
                            key={v}
                            onClick={() => setView(v)}
                            className={`flex-1 sm:px-5 py-2 rounded-lg text-xs sm:text-[14px] font-bold transition-all ${
                                view === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                            }`}
                        >
                            {v.charAt(0).toUpperCase() + v.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            <div className='relative w-full h-64 sm:h-80'>
                {mounted && (
                    <ResponsiveContainer width='100%' height='100%'>
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 25 }}>
                            <CartesianGrid vertical={false} stroke='#E5E6E8' />
                            <XAxis dataKey='name' axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={15} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} ticks={generateYAxisTicks(chartData)} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line 
                                type='linear' 
                                dataKey='projects' 
                                stroke='#77D2A9' 
                                strokeWidth={3} 
                                dot={{ r: 4, fill: '#5eead4', stroke: '#fff' }} 
                                activeDot={{ r: 6, fill: '#f97316', stroke: '#fff' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className='bg-[#1e293b] text-white p-3 rounded-lg shadow-xl text-[10px]'>
                <p className='font-bold border-b border-slate-600 pb-1 mb-1 uppercase'>{label}</p>
                <p className='text-slate-300'><span className='text-white font-bold'>{payload[0].value}</span> projects</p>
            </div>
        );
    }
    return null;
};