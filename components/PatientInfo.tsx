import React, { useState, useEffect } from 'react';
import { Patient, EmergencyContact } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from './icons';

// Inlined form component for adding/editing contacts
const ContactEditForm: React.FC<{
  contact: Omit<EmergencyContact, 'id' | 'id'> | EmergencyContact | null;
  onSave: (data: Omit<EmergencyContact, 'id'>) => void;
  onCancel: () => void;
}> = ({ contact, onSave, onCancel }) => {
  const [name, setName] = useState(contact?.name || '');
  const [relation, setRelation] = useState(contact?.relation || '');
  const [phone, setPhone] = useState(contact?.phone || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !relation || !phone) {
        alert('이름, 관계, 연락처는 필수 항목입니다.');
        return;
    }
    onSave({ name, relation, phone });
  };

  const isEditing = contact && 'id' in contact;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm animate-fade-in-up">
        <h3 className="text-xl font-bold text-gray-800 mb-4">{isEditing ? '연락처 수정' : '새 연락처 추가'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">이름</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="예: 김민준" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">관계</label>
            <input type="text" value={relation} onChange={e => setRelation(e.target.value)} required placeholder="예: 아들" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">연락처</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="010-1234-5678" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-700 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">취소</button>
            <button type="submit" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700">저장</button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

const InfoSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white p-4 rounded-xl shadow-md">
    <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-3">{title}</h3>
    {children}
  </div>
);

interface PatientInfoProps {
  patient: Patient;
  onAddContact: (newContactData: Omit<EmergencyContact, 'id'>) => void;
  onUpdateContact: (contactId: number, updatedContactData: Partial<Omit<EmergencyContact, 'id'>>) => void;
  onDeleteContact: (contactId: number) => void;
  onUpdatePatientInfo: (updatedData: Partial<Patient>) => void;
}


const PatientInfo: React.FC<PatientInfoProps> = ({ patient, onAddContact, onUpdateContact, onDeleteContact, onUpdatePatientInfo }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPatient, setEditedPatient] = useState<Patient>(patient);
  const [editingContact, setEditingContact] = useState<EmergencyContact | 'new' | null>(null);

  useEffect(() => {
    if (!isEditing) {
        setEditedPatient(patient);
    }
  }, [patient, isEditing]);

  const handleSave = () => {
    const { name, age, gender, condition, bloodType, allergies, medications, notes } = editedPatient;
    onUpdatePatientInfo({ name, age, gender, condition, bloodType, allergies, medications, notes });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedPatient(patient);
    setIsEditing(false);
  };

  const handleDynamicListChange = (field: 'allergies' | 'medications', index: number, value: string) => {
    const newList = [...editedPatient[field]];
    newList[index] = value;
    setEditedPatient(p => ({ ...p, [field]: newList }));
  };

  const handleRemoveDynamicListItem = (field: 'allergies' | 'medications', index: number) => {
    setEditedPatient(p => ({ ...p, [field]: p[field].filter((_, i) => i !== index) }));
  };

  const handleAddDynamicListItem = (field: 'allergies' | 'medications') => {
    setEditedPatient(p => ({ ...p, [field]: [...p[field], ''] }));
  };

  const handleSaveContact = (data: Omit<EmergencyContact, 'id'>) => {
    if (editingContact === 'new') {
      onAddContact(data);
    } else if (editingContact && 'id' in editingContact) {
      onUpdateContact(editingContact.id, data);
    }
    setEditingContact(null);
  };

  const handleDeleteClick = (contactId: number) => {
    if (window.confirm("이 연락처를 정말 삭제하시겠습니까?")) {
      onDeleteContact(contactId);
    }
  };

  return (
    <div className="p-4 space-y-4">
       <header className="flex justify-end items-center mb-[-1rem] z-10 relative">
          {isEditing ? (
              <div className="flex space-x-2">
                  <button onClick={handleCancel} className="bg-gray-200 text-gray-700 font-semibold px-4 py-2 rounded-md hover:bg-gray-300">취소</button>
                  <button onClick={handleSave} className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700">저장</button>
              </div>
          ) : (
              <button onClick={() => setIsEditing(true)} className="flex items-center space-x-2 bg-white text-blue-600 font-semibold px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 shadow-sm">
                  <PencilIcon className="w-5 h-5" />
                  <span>수정</span>
              </button>
          )}
      </header>

      <div className="flex flex-col items-center pt-4">
        <img src={patient.photoUrl} alt={patient.name} className="w-28 h-28 rounded-full object-cover shadow-lg mb-4" />
         {isEditing ? (
            <div className="text-center space-y-2 w-full max-w-xs">
                <input value={editedPatient.name} onChange={e => setEditedPatient({...editedPatient, name: e.target.value})} className="text-2xl font-bold text-gray-800 text-center w-full border-b-2 border-gray-200 focus:border-blue-500 outline-none bg-transparent"/>
                <div className="flex space-x-2">
                    <select value={editedPatient.gender} onChange={e => setEditedPatient({...editedPatient, gender: e.target.value as '남성' | '여성'})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        <option value="여성">여성</option>
                        <option value="남성">남성</option>
                    </select>
                    <input type="number" value={editedPatient.age} onChange={e => setEditedPatient({...editedPatient, age: parseInt(e.target.value, 10) || 0})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
            </div>
        ) : (
            <>
                <h2 className="text-2xl font-bold text-gray-800">{patient.name}</h2>
                <p className="text-gray-600">{patient.gender}, {patient.age}세</p>
            </>
        )}
      </div>
      
      <InfoSection title="기본 정보">
        {isEditing ? (
            <div className="space-y-3">
                <input placeholder="주요 증상 (예: 고혈압, 당뇨)" value={editedPatient.condition} onChange={e => setEditedPatient({...editedPatient, condition: e.target.value})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                <input placeholder="혈액형 (예: A+)" value={editedPatient.bloodType} onChange={e => setEditedPatient({...editedPatient, bloodType: e.target.value})} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
        ) : (
            <ul className="space-y-2 text-gray-700">
              <li><strong>주요 증상:</strong> {patient.condition}</li>
              <li><strong>혈액형:</strong> {patient.bloodType}</li>
            </ul>
        )}
      </InfoSection>

      <InfoSection title="특이사항 (알레르기 등)">
        {isEditing ? (
            <div className="space-y-2">
                {editedPatient.allergies.map((allergy, index) => (
                    <div key={index} className="flex items-center space-x-2">
                        <input value={allergy} onChange={e => handleDynamicListChange('allergies', index, e.target.value)} placeholder="알레르기 항목 입력" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                        <button onClick={() => handleRemoveDynamicListItem('allergies', index)} className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-50"><TrashIcon className="w-5 h-5"/></button>
                    </div>
                ))}
                <button onClick={() => handleAddDynamicListItem('allergies')} className="w-full mt-2 bg-gray-100 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-200 flex items-center justify-center">
                    <PlusIcon className="w-5 h-5 mr-2" /> 항목 추가
                </button>
            </div>
        ) : (
            patient.allergies.length > 0 ? (
                <ul className="list-disc list-inside space-y-1 text-red-600">
                    {patient.allergies.map(allergy => <li key={allergy}>{allergy}</li>)}
                </ul>
            ) : <p className="text-gray-500">특이사항 없음</p>
        )}
      </InfoSection>

      <InfoSection title="복용중인 약물">
        {isEditing ? (
            <div className="space-y-2">
                {editedPatient.medications.map((med, index) => (
                    <div key={index} className="flex items-center space-x-2">
                        <input value={med} onChange={e => handleDynamicListChange('medications', index, e.target.value)} placeholder="약물 이름 및 복용량" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                        <button onClick={() => handleRemoveDynamicListItem('medications', index)} className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-50"><TrashIcon className="w-5 h-5"/></button>
                    </div>
                ))}
                <button onClick={() => handleAddDynamicListItem('medications')} className="w-full mt-2 bg-gray-100 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-200 flex items-center justify-center">
                    <PlusIcon className="w-5 h-5 mr-2" /> 항목 추가
                </button>
            </div>
        ) : (
            patient.medications.length > 0 ? (
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {patient.medications.map(med => <li key={med}>{med}</li>)}
                </ul>
            ) : <p className="text-gray-500">복용중인 약물 없음</p>
        )}
      </InfoSection>

      <InfoSection title="긴급 연락처">
        {patient.contacts.length > 0 ? (
          <ul className="space-y-2">
            {patient.contacts.map(contact => (
              <li key={contact.id} className="flex justify-between items-center p-2 rounded-md hover:bg-gray-50">
                <div>
                  <p className="font-semibold text-gray-800">{contact.name}</p>
                  <p className="text-sm text-gray-500">{contact.relation} &middot; {contact.phone}</p>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                  <button onClick={() => setEditingContact(contact)} className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-blue-50" aria-label="Edit contact">
                    <PencilIcon className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDeleteClick(contact.id)} className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-50" aria-label="Delete contact">
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-gray-500 py-4">등록된 연락처가 없습니다.</p>
        )}
        <button 
          onClick={() => setEditingContact('new')} 
          className="w-full mt-3 bg-gray-100 text-gray-700 font-semibold py-2.5 px-4 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          연락처 추가
        </button>
      </InfoSection>

      <InfoSection title="매니저 참고사항">
        {isEditing ? (
            <textarea value={editedPatient.notes} onChange={e => setEditedPatient({...editedPatient, notes: e.target.value})} rows={4} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
        ) : (
            <p className="text-gray-700 whitespace-pre-wrap">{patient.notes}</p>
        )}
      </InfoSection>

      {editingContact && (
        <ContactEditForm
          contact={editingContact === 'new' ? null : editingContact}
          onSave={handleSaveContact}
          onCancel={() => setEditingContact(null)}
        />
      )}
    </div>
  );
};

export default PatientInfo;