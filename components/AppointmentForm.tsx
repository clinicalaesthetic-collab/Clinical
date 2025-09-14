import React, { useState } from 'react';
import type { Appointment } from '../types';
import { AppointmentStatus } from '../types';
import { UserIcon, PhoneIcon, CalendarIcon, ClockIcon } from './icons';

interface AppointmentFormProps {
  onAddAppointment: (appointment: Appointment) => void;
  appointments: Appointment[];
}

const AppointmentForm: React.FC<AppointmentFormProps> = ({ onAddAppointment, appointments }) => {
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  // Generate time slots from 8:00 AM to 6:00 PM in 30-minute intervals
  const timeSlots: string[] = [];
  for (let hour = 8; hour <= 18; hour++) {
    timeSlots.push(`${String(hour).padStart(2, '0')}:00`);
    if (hour < 18) {
      timeSlots.push(`${String(hour).padStart(2, '0')}:30`);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!patientName || !patientPhone || !date || !time) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    const dateTime = new Date(`${date}T${time}`);
    if (dateTime <= new Date()) {
      setError('La fecha y hora de la cita deben ser en el futuro.');
      return;
    }

    // Check for conflicts against non-cancelled appointments
    const isConflict = appointments.some(app => 
        app.dateTime.getTime() === dateTime.getTime() &&
        app.status !== AppointmentStatus.CANCELLED
    );

    if (isConflict) {
      setError('La hora seleccionada ya está ocupada. Por favor, elija otra.');
      return;
    }
    
    const newAppointment: Appointment = {
      id: new Date().toISOString(),
      patientName,
      patientPhone,
      dateTime,
      status: AppointmentStatus.SCHEDULED,
    };
    onAddAppointment(newAppointment);
    setPatientName('');
    setPatientPhone('');
    setDate('');
    setTime('');
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
      <h2 className="text-xl font-bold text-slate-100 mb-4">Programar Nueva Cita</h2>
      {error && <p className="bg-red-900/50 text-red-300 p-3 rounded-md mb-4 text-sm font-medium">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <UserIcon className="w-5 h-5 text-slate-400 absolute top-1/2 left-3 -translate-y-1/2"/>
          <input
            type="text"
            placeholder="Nombre del Paciente"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 text-slate-200 placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="relative">
          <PhoneIcon className="w-5 h-5 text-slate-400 absolute top-1/2 left-3 -translate-y-1/2"/>
          <input
            type="tel"
            placeholder="Teléfono (ej: 573242884405)"
            value={patientPhone}
            onChange={(e) => setPatientPhone(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 text-slate-200 placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <CalendarIcon className="w-5 h-5 text-slate-400 absolute top-1/2 left-3 -translate-y-1/2"/>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 text-slate-200 placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              min={new Date().toISOString().split('T')[0]}
              style={{ colorScheme: 'dark' }}
            />
          </div>
          <div className="relative">
            <ClockIcon className="w-5 h-5 text-slate-400 absolute top-1/2 left-3 -translate-y-1/2 pointer-events-none"/>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 text-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              <option value="" disabled>Seleccione una hora</option>
              {timeSlots.map(slot => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300"
        >
          Agendar Cita
        </button>
      </form>
    </div>
  );
};

export default AppointmentForm;