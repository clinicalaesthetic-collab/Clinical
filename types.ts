export enum AppointmentStatus {
  SCHEDULED = 'Programada',
  REMINDER_SENT = 'Recordatorio Enviado',
  CONFIRMED = 'Confirmada',
  CANCELLED = 'Cancelada',
  NO_CONFIRMATION = 'Sin Confirmación',
  COMPLETED = 'Completada',
  NO_SHOW = 'No Asistió',
}

export interface Appointment {
  id: string;
  patientName: string;
  patientPhone: string;
  dateTime: Date;
  status: AppointmentStatus;
  reminderMessage?: string;
}
