
import React, { useState, useEffect } from 'react';
import { useMockData } from './hooks/useMockData';
import { View, ScheduleItem, Patient, EmergencyContact } from './types';
import { BottomNav } from './components/BottomNav';
import Dashboard from './components/Dashboard';
import PatientInfo from './components/PatientInfo';
import ShareNotification from './components/ShareNotification';
import ScheduleManager from './components/ScheduleManager';
import SmartRecord from './components/SmartRecord';
import { ChevronLeftIcon, PlusIcon, UserIcon, TrashIcon } from './components/icons';

// ============================================================================
// Inlined AddPatient Component
// ============================================================================
interface AddPatientProps {
  onSave: (patient: Omit<Patient, 'id'>) => void;
  onCancel: () => void;
}

const InputField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; required?: boolean; placeholder?: string;}> = ({ label, value, onChange, type = 'text', required = false, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            required={required}
            placeholder={placeholder}
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
    </div>
);

const TextAreaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder?: string; }> = ({ label, value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <textarea
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={3}
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
    </div>
);

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-4 rounded-xl shadow-md space-y-3">
      <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-3">{title}</h3>
      {children}
    </div>
);

const AddPatient: React.FC<AddPatientProps> = ({ onSave, onCancel }) => {
  // Basic Info
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'남성' | '여성'>('여성');
  const [condition, setCondition] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [medications, setMedications] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState(`https://picsum.photos/seed/${Date.now()}/200`);

  // Schedule
  const [schedule, setSchedule] = useState<Omit<ScheduleItem, 'id' | 'completed'>[]>([]);
  const [newScheduleDate, setNewScheduleDate] = useState(new Date().toISOString().split('T')[0]);
  const [newScheduleTime, setNewScheduleTime] = useState('');
  const [newScheduleTitle, setNewScheduleTitle] = useState('');
  const [newScheduleType, setNewScheduleType] = useState<ScheduleItem['type']>('other');

  // Contacts
  const [contacts, setContacts] = useState<Omit<EmergencyContact, 'id'>[]>([]);
  const [newContactName, setNewContactName] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  const handleAddSchedule = () => {
    if (!newScheduleDate.trim() || !newScheduleTime.trim() || !newScheduleTitle.trim()) return;
    const newScheduleItem = { date: newScheduleDate, time: newScheduleTime, title: newScheduleTitle, description: '', type: newScheduleType };
    setSchedule([...schedule, newScheduleItem]);
    setNewScheduleTime('');
    setNewScheduleTitle('');
    setNewScheduleType('other');
  };

  const handleRemoveSchedule = (indexToRemove: number) => {
    setSchedule(schedule.filter((_, index) => index !== indexToRemove));
  };

  const handleAddContact = () => {
    if (!newContactName.trim() || !newContactRelation.trim() || !newContactPhone.trim()) return;
    setContacts([...contacts, { name: newContactName, relation: newContactRelation, phone: newContactPhone }]);
    setNewContactName('');
    setNewContactRelation('');
    setNewContactPhone('');
  };

  const handleRemoveContact = (indexToRemove: number) => {
    setContacts(contacts.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age) {
        alert('이름과 나이는 필수 항목입니다.');
        return;
    }
    const newPatientData: Omit<Patient, 'id'> = {
      name,
      age: parseInt(age, 10),
      gender,
      photoUrl,
      condition,
      bloodType,
      allergies: allergies.split(',').map(s => s.trim()).filter(Boolean),
      medications: medications.split(',').map(s => s.trim()).filter(Boolean),
      notes,
      schedule: schedule.map((s, i) => ({ ...s, id: i + 1, completed: false })),
      contacts: contacts.map((c, i) => ({...c, id: i + 1})),
    };
    onSave(newPatientData);
  };
  

  return (
    <div className="fixed inset-0 bg-slate-50 z-50 animate-slide-up">
      <div className="h-full flex flex-col">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0">
          <h2 className="text-xl font-bold text-gray-800">새 환자 추가</h2>
           <div>
            <button type="button" onClick={onCancel} className="text-gray-600 px-4 py-2 rounded-md hover:bg-gray-100">취소</button>
            <button type="submit" form="add-patient-form" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700 ml-2">저장</button>
          </div>
        </header>
        <main className="flex-grow p-4 overflow-y-auto space-y-4">
          <form id="add-patient-form" onSubmit={handleSubmit} className="space-y-4">
            <FormSection title="기본 정보">
              <InputField label="이름" value={name} onChange={e => setName(e.target.value)} required />
              <InputField label="나이" value={age} onChange={e => setAge(e.target.value)} type="number" required />
              <div>
                  <label className="block text-sm font-medium text-gray-700">성별</label>
                  <select value={gender} onChange={e => setGender(e.target.value as '남성' | '여성')} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                      <option value="여성">여성</option>
                      <option value="남성">남성</option>
                  </select>
              </div>
              <InputField label="사진 URL" value={photoUrl} onChange={e => setPhotoUrl(e.target.value)} />
              <InputField label="주요 증상" value={condition} onChange={e => setCondition(e.target.value)} />
              <InputField label="혈액형" value={bloodType} onChange={e => setBloodType(e.target.value)} />
              <TextAreaField label="알레르기" value={allergies} onChange={e => setAllergies(e.target.value)} placeholder="쉼표(,)로 구분하여 입력" />
              <TextAreaField label="복용중인 약물" value={medications} onChange={e => setMedications(e.target.value)} placeholder="쉼표(,)로 구분하여 입력" />
              <TextAreaField label="매니저 참고사항" value={notes} onChange={e => setNotes(e.target.value)} />
            </FormSection>

            <FormSection title="초기 일정">
              <ul className="space-y-2">
                {schedule.map((item, index) => (
                  <li key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
                    <div>
                      <span className="text-gray-800">{item.date} {item.time} - {item.title}</span>
                      <span className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                          item.type === 'appointment' ? 'bg-blue-100 text-blue-800' 
                          : item.type === 'medication' ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'}`
                      }>
                          {item.type === 'appointment' ? '병원 방문' : item.type === 'medication' ? '약 복용' : '기타'}
                      </span>
                    </div>
                    <button type="button" onClick={() => handleRemoveSchedule(index)} className="p-1 text-red-500 hover:text-red-700">
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </li>
                ))}
              </ul>
               <div className="grid grid-cols-2 gap-x-2 gap-y-3 items-end pt-3 border-t mt-3">
                 <div className="col-span-2"><InputField label="날짜" value={newScheduleDate} onChange={e => setNewScheduleDate(e.target.value)} type="date" /></div>
                 <div className="col-span-1"><InputField label="시간" value={newScheduleTime} onChange={e => setNewScheduleTime(e.target.value)} type="time" /></div>
                 <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700">분류</label>
                    <select value={newScheduleType} onChange={e => setNewScheduleType(e.target.value as ScheduleItem['type'])} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        <option value="appointment">병원 방문</option>
                        <option value="medication">약 복용</option>
                        <option value="other">기타</option>
                    </select>
                 </div>
                 <div className="col-span-2"><InputField label="내용" value={newScheduleTitle} onChange={e => setNewScheduleTitle(e.target.value)} placeholder="예: 아침 약 복용" /></div>
                 <button type="button" onClick={handleAddSchedule} className="col-span-2 w-full bg-gray-200 text-gray-700 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">추가</button>
               </div>
            </FormSection>

            <FormSection title="긴급 연락처">
              <ul className="space-y-2">
                {contacts.map((contact, index) => (
                  <li key={index} className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
                    <div>
                      <p className="text-gray-800 font-semibold">{contact.name} ({contact.relation})</p>
                      <p className="text-gray-600 text-sm">{contact.phone}</p>
                    </div>
                    <button type="button" onClick={() => handleRemoveContact(index)} className="p-1 text-red-500 hover:text-red-700">
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end pt-3 border-t mt-3">
                <InputField label="이름" value={newContactName} onChange={e => setNewContactName(e.target.value)} placeholder="예: 김민준" />
                <InputField label="관계" value={newContactRelation} onChange={e => setNewContactRelation(e.target.value)} placeholder="예: 아들" />
                <InputField label="연락처" value={newContactPhone} onChange={e => setNewContactPhone(e.target.value)} type="tel" placeholder="010-1234-5678" />
              </div>
               <button type="button" onClick={handleAddContact} className="w-full mt-2 bg-gray-200 text-gray-700 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">연락처 추가</button>
            </FormSection>

          </form>
        </main>
      </div>
       <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};


// ============================================================================
// Inlined PatientList Component
// ============================================================================
interface PatientListProps {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onAddPatient: () => void;
  onDeletePatient: (patientId: number) => void;
  installPrompt: any;
  onInstall: () => void;
}

const PatientList: React.FC<PatientListProps> = ({ patients, onSelectPatient, onAddPatient, onDeletePatient, installPrompt, onInstall }) => {
  return (
    <div className="p-4 space-y-4">
      <header className="flex justify-between items-center px-2 mb-2">
        <h1 className="text-2xl font-bold text-gray-800">환자 목록</h1>
        {installPrompt && (
          <button onClick={onInstall} className="bg-blue-600 text-white font-semibold px-3 py-2 rounded-lg hover:bg-blue-700 text-sm flex items-center space-x-2 shadow-md hover:shadow-lg transition-shadow">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
             </svg>
             <span>앱 설치</span>
          </button>
        )}
      </header>
      {patients.length > 0 ? (
        <ul className="space-y-3">
          {patients.map(patient => (
            <li key={patient.id} className="bg-white p-4 rounded-xl shadow-md flex items-center space-x-4 hover:shadow-lg transition-shadow">
              <img src={patient.photoUrl} alt={patient.name} className="w-16 h-16 rounded-full object-cover" />
              <div onClick={() => onSelectPatient(patient)} className="flex-grow cursor-pointer">
                <h2 className="text-lg font-bold text-gray-800">{patient.name}</h2>
                <p className="text-gray-600">{patient.gender}, {patient.age}세</p>
              </div>
              <button
                onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm("정말로 이 환자 정보를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
                        onDeletePatient(patient.id);
                    }
                }}
                className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 flex-shrink-0"
                aria-label={`${patient.name}님 정보 삭제`}
              >
                  <TrashIcon className="w-6 h-6" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-16 text-gray-500">
          <UserIcon className="w-16 h-16 mx-auto text-gray-400" />
          <p className="mt-4">등록된 환자가 없습니다.</p>
          <p>아래 버튼을 눌러 새 환자를 추가해주세요.</p>
        </div>
      )}
      <button
        onClick={onAddPatient}
        className="fixed right-5 w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors z-20"
        aria-label="새 환자 추가"
        style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
      >
        <PlusIcon className="w-8 h-8" />
      </button>
    </div>
  );
};

// ============================================================================
// Main Header Component
// ============================================================================
interface MainHeaderProps {
  patientName: string;
  onBack: () => void;
}
const MainHeader: React.FC<MainHeaderProps> = ({ patientName, onBack }) => (
   <header className="bg-slate-50 sticky top-0 z-10 p-4 flex items-center border-b border-gray-200">
      <button onClick={onBack} className="p-2 mr-2 rounded-full hover:bg-gray-200" aria-label="Back to patient list">
          <ChevronLeftIcon className="w-6 h-6 text-gray-700" />
      </button>
      <h1 className="text-xl font-bold text-gray-800">
          {patientName}
      </h1>
  </header>
);


// ============================================================================
// Main App Component
// ============================================================================
const LOCAL_STORAGE_KEY = 'companion-manager-patients';

const App: React.FC = () => {
  const { patients: initialPatients } = useMockData();
  
  const [patients, setPatients] = useState<Patient[]>(() => {
    try {
      const storedPatients = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      // If storedPatients is null (first visit), use initial data.
      // Otherwise, parse what's in storage, even if it's an empty array.
      return storedPatients ? JSON.parse(storedPatients) : initialPatients;
    } catch (error) {
      console.error("Error reading from localStorage", error);
      return initialPatients;
    }
  });
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [view, setView] = useState<View>('DASHBOARD');
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Effect to save patients to localStorage whenever they change
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(patients));
    } catch (error) {
      console.error("Error saving to localStorage", error);
    }
  }, [patients]);

  // A2HS prompt logic
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: { outcome: 'accepted' | 'dismissed' }) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      setInstallPrompt(null);
    });
  };
  
  const updatePatientData = (patientId: number, updatedData: Partial<Patient>) => {
    setPatients(prevPatients => {
      const newPatients = prevPatients.map(p => {
        if (p.id === patientId) {
          return { ...p, ...updatedData };
        }
        return p;
      });

      setSelectedPatient(prevSelected => {
        if (prevSelected && prevSelected.id === patientId) {
          return newPatients.find(p => p.id === patientId) || null;
        }
        return prevSelected;
      });

      return newPatients;
    });
  };


  const handleToggleComplete = (id: number) => {
    if (!selectedPatient) return;

    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
    
    const updatedSchedule = selectedPatient.schedule.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    updatePatientData(selectedPatient.id, { schedule: updatedSchedule });
  };
  
  const handleAddScheduleItem = (newItemData: Omit<ScheduleItem, 'id' | 'completed'>) => {
    if (!selectedPatient) return;
    const newItem: ScheduleItem = {
      ...newItemData,
      id: Date.now(),
      completed: false
    };
    const updatedSchedule = [...selectedPatient.schedule, newItem];
    updatePatientData(selectedPatient.id, { schedule: updatedSchedule });
  };
  
  const handleUpdateScheduleItem = (itemId: number, updatedItemData: Partial<Omit<ScheduleItem, 'id'>>) => {
    if (!selectedPatient) return;
    const updatedSchedule = selectedPatient.schedule.map(item =>
      item.id === itemId ? { ...item, ...updatedItemData } : item
    );
    updatePatientData(selectedPatient.id, { schedule: updatedSchedule });
  };

  const handleDeleteScheduleItem = (itemId: number) => {
    if (!selectedPatient) return;
    const updatedSchedule = selectedPatient.schedule.filter(item => item.id !== itemId);
    updatePatientData(selectedPatient.id, { schedule: updatedSchedule });
  };

  const handleAddContact = (newContactData: Omit<EmergencyContact, 'id'>) => {
    if (!selectedPatient) return;
    const newContact: EmergencyContact = {
      ...newContactData,
      id: Date.now(),
    };
    const updatedContacts = [...selectedPatient.contacts, newContact];
    updatePatientData(selectedPatient.id, { contacts: updatedContacts });
  };
  
  const handleUpdateContact = (contactId: number, updatedContactData: Partial<Omit<EmergencyContact, 'id'>>) => {
    if (!selectedPatient) return;
    const updatedContacts = selectedPatient.contacts.map(contact =>
      contact.id === contactId ? { ...contact, ...updatedContactData } : contact
    );
    updatePatientData(selectedPatient.id, { contacts: updatedContacts });
  };

  const handleDeleteContact = (contactId: number) => {
    if (!selectedPatient) return;
    const updatedContacts = selectedPatient.contacts.filter(contact => contact.id !== contactId);
    updatePatientData(selectedPatient.id, { contacts: updatedContacts });
  };

  const handleUpdatePatientInfo = (updatedData: Partial<Patient>) => {
    if (!selectedPatient) return;
    updatePatientData(selectedPatient.id, updatedData);
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setView('DASHBOARD');
  };

  const handleBackToList = () => {
    setSelectedPatient(null);
  };
  
  const handleSavePatient = (newPatientData: Omit<Patient, 'id'>) => {
    const newPatient: Patient = {
      ...newPatientData,
      id: Date.now(),
    };
    setPatients(prevPatients => [...prevPatients, newPatient]);
    setIsAddingPatient(false);
  };

  const handleDeletePatient = (patientId: number) => {
    setPatients(prevPatients => prevPatients.filter(p => p.id !== patientId));
  };


  const renderView = () => {
    if (!selectedPatient) return null;

    let componentToRender;

    switch (view) {
      case 'DASHBOARD':
        componentToRender = <Dashboard patient={selectedPatient} schedule={selectedPatient.schedule} contacts={selectedPatient.contacts} setView={setView} onToggleComplete={handleToggleComplete} />;
        break;
      case 'PATIENT_INFO':
        componentToRender = <PatientInfo 
                  patient={selectedPatient} 
                  onAddContact={handleAddContact}
                  onUpdateContact={handleUpdateContact}
                  onDeleteContact={handleDeleteContact}
                  onUpdatePatientInfo={handleUpdatePatientInfo}
                />;
        break;
      case 'SCHEDULE_MANAGER':
        componentToRender = <ScheduleManager 
                    patient={selectedPatient} 
                    onAddItem={handleAddScheduleItem} 
                    onUpdateItem={handleUpdateScheduleItem} 
                    onDeleteItem={handleDeleteScheduleItem} 
                    onToggleComplete={handleToggleComplete} />;
        break;
      case 'SMART_RECORD':
        componentToRender = <SmartRecord />;
        break;
      case 'SHARE':
        componentToRender = <ShareNotification patientName={selectedPatient.name} />;
        break;
      default:
        componentToRender = <Dashboard patient={selectedPatient} schedule={selectedPatient.schedule} contacts={selectedPatient.contacts} setView={setView} onToggleComplete={handleToggleComplete} />;
    }
    
    return (
      <div key={view} className="view-animate">
        {componentToRender}
      </div>
    );
  };

  return (
    <div className="h-full font-sans bg-slate-50 text-gray-800">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .view-animate {
          animation: fadeIn 0.3s ease-in-out;
        }
      `}</style>
      <div
        className="h-full max-w-lg mx-auto overflow-y-auto smooth-scroll"
        style={{ 
          paddingBottom: selectedPatient 
            ? 'calc(4rem + env(safe-area-inset-bottom))' 
            : 'env(safe-area-inset-bottom)' 
        }}
      >
        {!selectedPatient ? (
          <PatientList 
            patients={patients} 
            onSelectPatient={handleSelectPatient} 
            onAddPatient={() => setIsAddingPatient(true)}
            onDeletePatient={handleDeletePatient}
            installPrompt={installPrompt}
            onInstall={handleInstallClick}
           />
        ) : (
          <>
            <MainHeader patientName={selectedPatient.name} onBack={handleBackToList} />
            <main>{renderView()}</main>
          </>
        )}
      </div>

      {selectedPatient && <BottomNav activeView={view} setView={setView} />}
      
      {isAddingPatient && <AddPatient onSave={handleSavePatient} onCancel={() => setIsAddingPatient(false)} />}
    </div>
  );
};

export default App;