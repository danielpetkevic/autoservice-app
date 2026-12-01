import type { AppointmentStatus, RepairOrderStatus } from '@/types';

export const appointmentStatusClasses: Record<AppointmentStatus, string> = {
    scheduled: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    cancelled: 'bg-destructive/10 text-destructive',
};

export const repairOrderStatusClasses: Record<RepairOrderStatus, string> = {
    in_progress: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    cancelled: 'bg-destructive/10 text-destructive',
    pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};
