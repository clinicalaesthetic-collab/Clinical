import React from 'react';
import type { Appointment } from '../types';
import { AppointmentStatus } from '../types';
import { ClockIcon, CogIcon } from './icons';

interface SettingsProps {
  reminderLeadTime: number;
  setReminderLeadTime: (hours: number) => void;
  appointments: Appointment[];
}

const Settings: React.FC<SettingsProps> = ({ 
  reminderLeadTime, 
  setReminderLeadTime, 
  appointments
}) => {
  const confirmedCount = appointments.filter(a => a.status === AppointmentStatus.CONFIRMED).length;
  const cancelledCount = appointments.filter(a => a.status === AppointmentStatus.CANCELLED).length;
  const noShowCount = appointments.filter(a => a.status === AppointmentStatus.NO_SHOW).length;
  const pendingCount = appointments.filter(a =>
    a.status === AppointmentStatus.SCHEDULED ||
    a.status === AppointmentStatus.REMINDER_SENT ||
    a.status === AppointmentStatus.NO_CONFIRMATION
  ).length;

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 h-full">
      <div className="flex items-center space-x-3 mb-6">
        <CogIcon className="w-6 h-6 text-slate-400" />
        <h2 className="text-xl font-bold text-slate-100">Configuración y Estadísticas</h2>
      </div>
      
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-semibold text-slate-300 mb-4">Recordatorios</h3>
          <label htmlFor="reminderTime" className="block text-sm font-medium text-slate-400 mb-2">
            Antelación (horas)
          </label>
          <div className="flex items-center space-x-4">
            <ClockIcon className="w-6 h-6 text-slate-400" />
            <input
              id="reminderTime"
              type="range"
              min="1"
              max="24"
              value={reminderLeadTime}
              onChange={(e) => setReminderLeadTime(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-semibold text-indigo-300 bg-indigo-900/50 rounded-md px-3 py-1 text-sm w-16 text-center">
              {reminderLeadTime}h
            </span>
          </div>
        </div>
      
        <div>
          <h3 className="text-lg font-semibold text-slate-300 mb-4">Resumen de Citas</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-900/40 rounded-lg">
              <span className="font-medium text-blue-300">Pendientes</span>
              <span className="font-bold text-blue-300 text-lg">{pendingCount}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-900/40 rounded-lg">
              <span className="font-medium text-green-300">Confirmadas</span>
              <span className="font-bold text-green-300 text-lg">{confirmedCount}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-900/40 rounded-lg">
              <span className="font-medium text-red-300">Canceladas</span>
              <span className="font-bold text-red-300 text-lg">{cancelledCount}</span>
            </div>
             <div className="flex justify-between items-center p-3 bg-gray-600/40 rounded-lg">
              <span className="font-medium text-gray-300">No Asistieron</span>
              <span className="font-bold text-gray-300 text-lg">{noShowCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;