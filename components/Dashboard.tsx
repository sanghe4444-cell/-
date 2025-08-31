
import React from 'react';
import { Patient, ScheduleItem, EmergencyContact, View } from '../types';
import { CheckCircleIcon, CalendarIcon, ClockIcon } from './icons';

const getDayOfWeek = (dateString: string) => {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  // The date string is in 'YYYY-MM-DD'. To avoid timezone issues, manually parse it.
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return days[date.getDay()];
};

const PatientProfileCard: React.FC<{ patient: Patient; onViewMore: () => void }> = ({ patient, onViewMore }) => (
  <div className="bg-white p-4 rounded-xl shadow-md flex items-center space-x-4">
    <img src={patient.photoUrl} alt={patient.name} className="w-20 h-20 rounded-full object-cover" />
    <div className="flex-grow">
      <h2 className="text-xl font-bold text-gray-800">{patient.name} <span className="text-base font-medium text-gray-500">({patient.gender}, {patient.age}세)</span></h2>
      <p className="text-gray-600">{patient.condition}</p>
      <button onClick={onViewMore} className="text-sm text-blue-600 hover:underline mt-1">상세 정보 보기</button>
    </div>
  </div>
);

const NextAppointmentCard: React.FC<{ appointment?: ScheduleItem }> = ({ appointment }) => (
  <div className="bg-white p-4 rounded-xl shadow-md">
    <div className="flex items-center mb-3">
      <CalendarIcon className="w-6 h-6 text-blue-600 mr-2" />
      <h3 className="text-lg font-bold text-gray-800">다가오는 주요 일정</h3>
    </div>
    {appointment ? (
      <div>
        <div className="flex items-center text-gray-700">
          <ClockIcon className="w-5 h-5 mr-2 text-gray-500" />
          <p className="font-semibold">{appointment.date.substring(5).replace('-', '/')} ({getDayOfWeek(appointment.date)}) {appointment.time}</p>
        </div>
        <div className="mt-2 pl-7">
          <p className="font-bold text-lg text-gray-800">{appointment.title}</p>
          <p className="text-gray-600">{appointment.description}</p>
        </div>
      </div>
    ) : (
      <p className="text-gray-500 text-center py-4">예정된 주요 일정이 없습니다.</p>
    )}
  </div>
);

const ScheduleCard: React.FC<{ schedule: ScheduleItem[]; onToggleComplete: (id: number) => void }> = ({ schedule, onToggleComplete }) => (
  <div className="bg-white p-4 rounded-xl shadow-md">
    <h3 className="text-lg font-bold text-gray-800 mb-3">오늘의 일정</h3>
    {schedule.length > 0 ? (
      <ul className="space-y-3">
        {schedule.map(item => (
          <li key={item.id} className="flex items-center">
            <div className={`w-12 text-center mr-3 ${item.completed ? 'text-gray-400' : 'text-blue-600 font-semibold'}`}>
              {item.time}
            </div>
            <div className="flex-grow">
              <p className={`font-semibold ${item.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>{item.title}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>
            <button onClick={() => onToggleComplete(item.id)} className="p-2">
              {item.completed ? 
                <CheckCircleIcon className="w-7 h-7 text-green-500" /> :
                <div className="w-7 h-7 border-2 border-gray-300 rounded-full"></div>
              }
            </button>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-center text-gray-500 py-6">오늘 예정된 일정이 없습니다.</p>
    )}
  </div>
);

const EmergencyContactsCard: React.FC<{ contacts: EmergencyContact[] }> = ({ contacts }) => (
  <div className="bg-white p-4 rounded-xl shadow-md">
    <h3 className="text-lg font-bold text-gray-800 mb-3">긴급 연락처</h3>
    <ul className="space-y-2">
      {contacts.map(contact => (
        <li key={contact.name} className="flex justify-between items-center">
          <div>
            <p className="font-semibold text-gray-800">{contact.name}</p>
            <p className="text-sm text-gray-500">{contact.relation}</p>
          </div>
          <a href={`tel:${contact.phone}`} className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors">
            전화
          </a>
        </li>
      ))}
    </ul>
  </div>
);

interface DashboardProps {
  patient: Patient;
  schedule: ScheduleItem[];
  contacts: EmergencyContact[];
  setView: (view: View) => void;
  onToggleComplete: (id: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ patient, schedule, contacts, setView, onToggleComplete }) => {
  const greeting = `안녕하세요, ${patient.name}님 동행매니저입니다.`;

  const today = new Date().toISOString().split('T')[0];

  const todaySchedule = schedule
    .filter(item => item.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  const nextAppointment = [...patient.schedule]
    .filter(item => item.type === 'appointment' && !item.completed && (item.date > today || (item.date === today && item.time > new Date().toTimeString().substring(0,5))))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + a.time))[0];

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-bold text-gray-800 px-2">{greeting}</h1>
      <PatientProfileCard patient={patient} onViewMore={() => setView('PATIENT_INFO')} />
      <NextAppointmentCard appointment={nextAppointment} />
      <ScheduleCard schedule={todaySchedule} onToggleComplete={onToggleComplete} />
      <EmergencyContactsCard contacts={contacts} />
    </div>
  );
};

export default Dashboard;