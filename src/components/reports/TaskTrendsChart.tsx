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
import { getTasksAction } from '@/actions/tasks/getAllTask'; 
import { 
    startOfWeek, 
    format, 
    startOfMonth, 
    subWeeks, 
    subMonths, 
    isWithinInterval, 
    endOfWeek,
    parseISO,
    endOfMonth
} from 'date-fns';

type TaskFilter = 'COMPLETED' | 'TO_DO' | 'IN_PROGRESS' | 'OVERDUE';

interface TaskTrendsChartProps {
    userId: string;
}

export const TaskTrendsChart = ({ userId }: TaskTrendsChartProps) => {
    const [view, setView] = useState<'weekly' | 'monthly'>('weekly');
    const [filter, setFilter] = useState<TaskFilter>('COMPLETED');
    const [tasks, setTasks] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchTrendsData = async () => {
            if (!userId) return;
            setIsLoading(true);
            try {
                // Fetch a large enough set to show history
                const res = await getTasksAction({ pageSize: 100 });
                
                if (res.success && Array.isArray(res.data)) {
                    /**
                     * OWNERSHIP LOGIC:
                     * Account for Personal (createdBy) and Project (assignees array)
                     */
                    const ownedTasks = res.data.filter((t: any) => {
                        const isProject = !!t.projectId || t.taskType === 'PROJECT';
                        if (isProject) {
                            const inAssignees = Array.isArray(t.assignees) && 
                                t.assignees.some((a: any) => String(a.userId || a.id) === String(userId));
                            const isDirectAssignee = String(t.assigneeId) === String(userId);
                            return inAssignees || isDirectAssignee;
                        }
                        // Personal task check
                        return String(t.createdBy) === String(userId);
                    });
                    setTasks(ownedTasks);
                }
            } catch (error) {
                console.error("Error fetching tasks for trends:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTrendsData();
    }, [userId]);

    const chartData = useMemo(() => {
        const filteredTasks = tasks.filter((task) => {
            // Mapping UI filter to actual task properties
            const status = task.taskStatus?.toUpperCase();
            if (filter === 'COMPLETED') return !!task.isCompleted || status === 'DONE';
            if (filter === 'OVERDUE') return !!task.overdue;
            return status === filter;
        });

        const range = view === 'weekly' ? 14 : 6;
        
        const generatedData = Array.from({ length: range }).map((_, i) => {
            const date = view === 'weekly' ? subWeeks(new Date(), i) : subMonths(new Date(), i);
            const start = view === 'weekly' ? startOfWeek(date) : startOfMonth(date);
            const end = view === 'weekly' ? endOfWeek(date) : endOfMonth(date);
            
            const count = filteredTasks.filter((task) => {
                const rawDate = task.updatedAt || task.createdAt;
                if (!rawDate) return false;
                
                const taskDate = typeof rawDate === 'string' ? parseISO(rawDate) : new Date(rawDate);
                return isWithinInterval(taskDate, { start, end });
            }).length;

            return { 
                name: view === 'weekly' ? `Week ${range - i}` : format(start, 'MMM'), 
                tasks: count,
                sortKey: start 
            };
        });

        return generatedData.sort((a, b) => a.sortKey.getTime() - b.sortKey.getTime());
    }, [view, tasks, filter]);

    const generateYAxisTicks = (dataArray: any[]) => {
        const maxTasks = Math.max(...dataArray.map((d) => d.tasks), 10);
        const upperLimit = Math.ceil(maxTasks / 2) * 2;
        return Array.from({ length: (upperLimit / 2) + 1 }, (_, i) => i * 2);
    };

    if (isLoading) {
        return (
            <div className='h-80 flex items-center justify-center'>
                <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
        );
    }

    return (
        <div className='bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm'>
            <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
                <div>
                    <h3 className='text-xl sm:text-[22px] font-medium text-[#1E1E1E]'>Tasks Trends</h3>
                    <div className='flex items-center gap-1 text-sm sm:text-[18px] text-[#888888] mt-1 lowercase font-medium'>
                        SHOWING:
                        <div className="relative inline-block">
                            <select 
                                value={filter}
                                onChange={(e) => setFilter(e.target.value as TaskFilter)}
                                className="appearance-none bg-blue-50 text-blue-600 text-[10px] sm:text-[12px] font-bold px-3 py-1 pr-8 rounded cursor-pointer outline-none border-none uppercase"
                            >
                                <option value="COMPLETED">Tasks Completed</option>
                                <option value="TO_DO">Tasks To-Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="OVERDUE">Overdue</option>
                            </select>
                            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600 pointer-events-none" />
                        </div>
                    </div>
                </div>

                <div className='flex bg-slate-100 p-1 rounded-xl'>
                    {(['weekly', 'monthly'] as const).map((v) => (
                        <button
                            key={v}
                            onClick={() => setView(v)}
                            className={`px-5 py-2 rounded-lg text-[14px] font-bold transition-all ${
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
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 20 }}>
                            <CartesianGrid vertical={false} stroke='#E5E6E8' />
                            <XAxis 
                                dataKey='name' 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                                dy={10} 
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                                ticks={generateYAxisTicks(chartData)} 
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Line
                                type='linear'
                                dataKey='tasks'
                                stroke='#77D2A9'
                                strokeWidth={3}
                                dot={{ r: 4, fill: '#5eead4', strokeWidth: 2, stroke: '#fff' }}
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
                <p className='text-slate-300'><span className='text-white font-bold'>{payload[0].value}</span> tasks</p>
            </div>
        );
    }
    return null;
};