import React from 'react';
import type { Appointment } from '../types';
import { AppointmentStatus } from '../types';
import { ClockIcon, UserIcon, PhoneIcon, CheckCircleIcon, XCircleIcon, BellIcon, ExclamationCircleIcon, BanIcon } from './icons';

interface AppointmentItemProps {
  appointment: Appointment;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onSendReminder: (id:string) => void;
}

const statusStyles: { [key in AppointmentStatus]: { bg: string; text: string; border: string; icon: React.ReactNode } } = {
  [AppointmentStatus.SCHEDULED]: { bg: 'bg-blue-900/50', text: 'text-blue-300', border: 'border-blue-500', icon: <ClockIcon className="w-5 h-5" /> },
  [AppointmentStatus.REMINDER_SENT]: { bg: 'bg-yellow-900/50', text: 'text-yellow-300', border: 'border-yellow-500', icon: <BellIcon className="w-5 h-5" /> },
  [AppointmentStatus.CONFIRMED]: { bg: 'bg-green-900/50', text: 'text-green-300', border: 'border-green-500', icon: <CheckCircleIcon className="w-5 h-5" /> },
  [AppointmentStatus.CANCELLED]: { bg: 'bg-red-900/50', text: 'text-red-300', border: 'border-red-500', icon: <XCircleIcon className="w-5 h-5" /> },
  [AppointmentStatus.NO_CONFIRMATION]: { bg: 'bg-orange-900/50', text: 'text-orange-300', border: 'border-orange-500', icon: <ExclamationCircleIcon className="w-5 h-5" /> },
  [AppointmentStatus.COMPLETED]: { bg: 'bg-gray-700', text: 'text-gray-400', border: 'border-gray-600', icon: <CheckCircleIcon className="w-5 h-5" /> },
  [AppointmentStatus.NO_SHOW]: { bg: 'bg-gray-800', text: 'text-gray-400', border: 'border-gray-600', icon: <BanIcon className="w-5 h-5" /> },
};


const AppointmentItem: React.FC<AppointmentItemProps> = ({ appointment, onUpdateStatus, onSendReminder }) => {
  const { id, patientName, patientPhone, dateTime, status, reminderMessage } = appointment;
  const style = statusStyles[status];

  const formattedDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full' }).format(dateTime);
  const formattedTime = new Intl.DateTimeFormat('es-ES', { timeStyle: 'short' }).format(dateTime);

  const isActionable = status !== AppointmentStatus.CANCELLED && status !== AppointmentStatus.COMPLETED && status !== AppointmentStatus.NO_SHOW;
  const isPast = dateTime < new Date();
  const canBeConfirmed = isActionable && status !== AppointmentStatus.CONFIRMED;

  const confirmButton = (
    <button onClick={() => onUpdateStatus(id, AppointmentStatus.CONFIRMED)} className="text-xs font-semibold bg-green-900/60 text-green-300 px-3 py-1 rounded-full hover:bg-green-900/80">
      Confirmar Cita
    </button>
  );

  return (
    <div className={`p-4 rounded-xl shadow-md border-l-4 transition-all duration-300 ${style.border} ${!isActionable ? 'bg-gray-800/60 opacity-70' : 'bg-gray-800'}`}>
      <div className="flex flex-col md:flex-row md:justify-between md:items-start">
        <div className="flex-grow">
          <div className="flex items-center space-x-3 mb-2">
            <UserIcon className={`w-6 h-6 ${style.text}`} />
            <h3 className="text-lg font-bold text-slate-100">{patientName}</h3>
          </div>
          <p className="flex items-center space-x-2 text-sm text-slate-400 mb-1">
            <PhoneIcon className="w-4 h-4" />
            <span>{patientPhone}</span>
          </p>
          <p className="flex items-center space-x-2 font-semibold text-slate-300">
            <ClockIcon className="w-4 h-4" />
            <span>{formattedDate} - {formattedTime}</span>
          </p>
        </div>
        <div className={`${style.bg} ${style.text} text-xs font-bold px-3 py-1 rounded-full inline-flex items-center space-x-2 mt-3 md:mt-0`}>
          {style.icon}
          <span>{status}</span>
        </div>
      </div>
      
      {reminderMessage && (
        <div className="mt-4 p-3 bg-gray-900/70 rounded-lg border border-gray-700">
            <p className="text-xs font-semibold text-slate-400 mb-2">Mensaje de Recordatorio Enviado:</p>
            <p className="text-sm text-slate-300 italic mb-3">"{reminderMessage}"</p>
            {canBeConfirmed && (
                <div className="pt-2 border-t border-gray-700/50 flex items-center justify-end space-x-3">
                     <span className="text-xs text-slate-400">¿El paciente confirmó por WhatsApp?</span>
                     {confirmButton}
                </div>
            )}
        </div>
      )}

      {(isActionable || isPast) && (
        <div className="mt-4 pt-4 border-t border-gray-700 flex flex-wrap gap-2 justify-end">
            {isActionable && status === AppointmentStatus.SCHEDULED && 
                <button onClick={() => onSendReminder(id)} className="text-xs font-semibold bg-indigo-900/60 text-indigo-300 px-3 py-1 rounded-full hover:bg-indigo-900/80">Enviar Recordatorio</button>
            }
            {/* Show confirm button here only if reminder hasn't been sent */}
            {canBeConfirmed && !reminderMessage && confirmButton}

            {isActionable &&
                <button onClick={() => onUpdateStatus(id, AppointmentStatus.CANCELLED)} className="text-xs font-semibold bg-red-900/60 text-red-300 px-3 py-1 rounded-full hover:bg-red-900/80">Cancelar Cita</button>
            }
            {isPast && isActionable &&
                 <button onClick={() => onUpdateStatus(id, AppointmentStatus.NO_SHOW)} className="text-xs font-semibold bg-gray-600 text-gray-200 px-3 py-1 rounded-full hover:bg-gray-500">Marcar No Asistió</button>
            }
        </div>
      )}
    </div>
  );
};

export default AppointmentItem;