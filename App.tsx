import React, { useState, useEffect, useCallback } from 'react';
import AppointmentForm from './components/AppointmentForm';
import AppointmentItem from './components/AppointmentItem';
import Settings from './components/Settings';
import type { Appointment } from './types';
import { AppointmentStatus } from './types';
import { generateReminderMessage } from './services/geminiService';

// Internal WhatsApp Configuration as per user request
const WHATSAPP_TOKEN = 'EAARNRT7rXvsBOw781oIKkUZBvbhhBIZCdtMZAtHLU8SzkG17XCz8zTyEwjEL2EfAhZAWZBcZAeocZCZCjpys5eP7jeQ9ZAvojkp3S72ZArad77EQYXtDmNWYueodLFqxIPNl0tq850cxAkq3dteDSKfD2eaBJSdut3coIcAdspFKjSv3CTWva4hjuXRKq2qLC0rKcksgZDZD';
const WHATSAPP_PHONE_NUMBER_ID = '711817965339351';

const App: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const savedAppointments = localStorage.getItem('appointments');
      if (savedAppointments) {
        const parsed = JSON.parse(savedAppointments);
        return parsed.map((a: any) => ({...a, dateTime: new Date(a.dateTime)}));
      }
    } catch (error) {
      console.error("Failed to load appointments from localStorage", error);
    }
    return [];
  });

  const [reminderLeadTime, setReminderLeadTime] = useState<number>(3); // in hours
  const [loadingMessageId, setLoadingMessageId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('appointments', JSON.stringify(appointments));
    } catch (error) {
      console.error("Failed to save appointments to localStorage", error);
    }
  }, [appointments]);

  const addAppointment = (appointment: Appointment) => {
    setAppointments(prev => [...prev, appointment].sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime()));
  };

  const updateAppointmentStatus = useCallback((id: string, status: AppointmentStatus) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  }, []);
  
  const sendWhatsAppMessage = useCallback(async (to: string, message: string): Promise<boolean> => {
      if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID) {
          console.error("WhatsApp credentials are not configured internally.");
          alert("Error de configuración interna. Contacte al soporte.");
          return false;
      }
      const formattedTo = to.replace(/\D/g, '');
      const endpoint = `https://graph.facebook.com/v19.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;
      
      try {
          const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                  'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                  messaging_product: "whatsapp",
                  to: formattedTo,
                  type: "text",
                  text: { body: message }
              })
          });

          if (!response.ok) {
              const errorData = await response.json();
              throw new Error(`WhatsApp API error: ${errorData.error.message}`);
          }
          console.log("WhatsApp message sent successfully.");
          return true;
      } catch (error) {
          console.error("Failed to send WhatsApp message:", error);
          // Removed alert to provide feedback via status change instead
          return false;
      }
  }, []);

  const sendReminder = useCallback(async (appointmentId: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;

    setLoadingMessageId(appointmentId);
    try {
        const message = await generateReminderMessage(appointment.patientName, appointment.dateTime);
        const success = await sendWhatsAppMessage(appointment.patientPhone, message);
        if (success) {
            setAppointments(prev => 
                prev.map(a => 
                    a.id === appointmentId 
                    ? { ...a, status: AppointmentStatus.REMINDER_SENT, reminderMessage: message } 
                    : a
                )
            );
        } else {
             // If sending fails, update status to give visual feedback
            updateAppointmentStatus(appointmentId, AppointmentStatus.NO_CONFIRMATION);
        }
    } catch (error) {
        console.error("Failed to process reminder:", error);
        // Also update status on unexpected errors
        updateAppointmentStatus(appointmentId, AppointmentStatus.NO_CONFIRMATION);
    } finally {
        setLoadingMessageId(null);
    }
  }, [appointments, sendWhatsAppMessage, updateAppointmentStatus]);


  useEffect(() => {
    const checkAppointments = () => {
      const now = new Date();
      appointments.forEach(app => {
        // Check for sending reminders
        const reminderTime = new Date(app.dateTime.getTime() - reminderLeadTime * 60 * 60 * 1000);
        if (app.status === AppointmentStatus.SCHEDULED && now >= reminderTime && now < app.dateTime) {
          console.log(`Sending reminder for ${app.patientName}`);
          sendReminder(app.id);
        }

        // Check for no confirmation
        const noConfirmationTime = new Date(app.dateTime.getTime() - 1 * 60 * 60 * 1000); // 1 hour before
        if (app.status === AppointmentStatus.REMINDER_SENT && now >= noConfirmationTime && now < app.dateTime) {
          updateAppointmentStatus(app.id, AppointmentStatus.NO_CONFIRMATION);
        }
        
        // Mark past confirmed appointments as completed
        if (app.status === AppointmentStatus.CONFIRMED && now > app.dateTime) {
          updateAppointmentStatus(app.id, AppointmentStatus.COMPLETED);
        }
      });
    };

    const intervalId = setInterval(checkAppointments, 30000); // Check every 30 seconds

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointments, reminderLeadTime, sendReminder]);
  
  const upcomingAppointments = appointments.filter(a => a.status !== AppointmentStatus.COMPLETED && a.status !== AppointmentStatus.CANCELLED && a.status !== AppointmentStatus.NO_SHOW);
  const pastAppointments = appointments.filter(a => a.status === AppointmentStatus.COMPLETED || a.status === AppointmentStatus.CANCELLED || a.status === AppointmentStatus.NO_SHOW);

  return (
    <div className="min-h-screen bg-gray-900 text-slate-200">
      <header className="bg-gray-800 shadow-lg shadow-gray-900/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            Clinical AEsthetic - Gestor de Citas
          </h1>
          <p className="text-sm text-slate-400 mt-1">Automatiza y personaliza la comunicación con tus pacientes.</p>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <AppointmentForm onAddAppointment={addAppointment} appointments={appointments} />
            
            <div>
              <h2 className="text-xl font-bold text-slate-100 mb-4">Citas Próximas</h2>
              <div className="space-y-4">
                {upcomingAppointments.length > 0 ? (
                  upcomingAppointments.map(app => (
                    <div key={app.id} className="relative">
                       <AppointmentItem
                          appointment={app}
                          onUpdateStatus={updateAppointmentStatus}
                          onSendReminder={sendReminder}
                        />
                       {loadingMessageId === app.id && (
                        <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm flex items-center justify-center rounded-xl">
                          <p className="text-sm font-semibold text-indigo-400 animate-pulse">Enviando recordatorio vía IA y WhatsApp...</p>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
                    <p className="text-slate-400">No hay citas programadas.</p>
                  </div>
                )}
              </div>
            </div>

             <div>
              <h2 className="text-xl font-bold text-slate-100 mb-4">Historial de Citas</h2>
              <div className="space-y-4">
                {pastAppointments.length > 0 ? (
                  pastAppointments.map(app => (
                    <AppointmentItem
                      key={app.id}
                      appointment={app}
                      onUpdateStatus={updateAppointmentStatus}
                      onSendReminder={sendReminder}
                    />
                  ))
                ) : (
                  <div className="text-center py-6 bg-gray-800 rounded-2xl shadow-sm border border-gray-700">
                    <p className="text-slate-400">No hay citas en el historial.</p>
                  </div>
                )}
              </div>
            </div>
            
          </div>
          <div className="lg:col-span-1">
             <div className="sticky top-24">
                <Settings 
                  reminderLeadTime={reminderLeadTime} 
                  setReminderLeadTime={setReminderLeadTime}
                  appointments={appointments}
                />
              </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;