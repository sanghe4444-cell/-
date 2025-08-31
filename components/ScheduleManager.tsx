
import React, { useState, useEffect } from 'react';
import { Patient, ScheduleItem } from '../types';
import { PlusIcon, CheckCircleIcon, TrashIcon } from './icons';

// Form for adding/editing a schedule item
const ScheduleEditForm: React.FC<{
  item: Omit<ScheduleItem, 'id' | 'completed'> | ScheduleItem | null;
  onSave: (data: Omit<ScheduleItem, 'id' | 'completed'>) => void;
  onDelete?: () => void;
  onCancel: () => void;
}> = ({ item, onSave, onDelete, onCancel }) => {
  const [date, setDate] = useState(item?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(item?.time || '');
  const [title, setTitle] = useState(item?.title || '');
  const [description, setDescription] = useState(item?.description || '');
  const [type, setType] = useState<ScheduleItem['type']>(item?.type || 'other');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time || !title) {
        alert('날짜, 시간, 일정 내용은 필수 항목입니다.');
        return;
    }
    onSave({ date, time, title, description, type });
  };

  const isEditing = item && 'id' in item;

  return (
    <div className="fixed inset-0 bg-slate-50 z-50 animate-slide-up">
      <div className="h-full flex flex-col">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0">
          <h2 className="text-xl font-bold text-gray-800">{isEditing ? '일정 수정' : '새 일정 추가'}</h2>
          <div>
            <button type="button" onClick={onCancel} className="text-gray-600 px-4 py-2 rounded-md hover:bg-gray-100">취소</button>
            <button type="submit" form="schedule-form" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700 ml-2">저장</button>
          </div>
        </header>
        <main className="flex-grow p-4 overflow-y-auto">
          <form id="schedule-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-md space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">날짜</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">시간</label>
                <input type="time" value={time} onChange={e => setTime(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">일정 제목</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} required placeholder="예: 내과 정기 검진" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">상세 내용</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="예: 혈압 측정 및 약 처방" rows={4} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700">분류</label>
                <select value={type} onChange={e => setType(e.target.value as ScheduleItem['type'])} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                    <option value="appointment">병원 방문</option>
                    <option value="medication">약 복용</option>
                    <option value="other">기타</option>
                </select>
              </div>
            </div>
            {isEditing && onDelete && (
                <button type="button" onClick={onDelete} className="w-full mt-4 flex items-center justify-center text-red-600 bg-red-50 hover:bg-red-100 font-semibold py-3 px-4 rounded-lg transition-colors">
                    <TrashIcon className="w-5 h-5 mr-2"/>
                    일정 삭제
                </button>
            )}
          </form>
        </main>
      </div>
       <style>{`
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slide-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

interface ScheduleManagerProps {
  patient: Patient;
  onAddItem: (newItemData: Omit<ScheduleItem, 'id' | 'completed'>) => void;
  onUpdateItem: (itemId: number, updatedItemData: Partial<Omit<ScheduleItem, 'id'>>) => void;
  onDeleteItem: (itemId: number) => void;
  onToggleComplete: (id: number) => void;
}

const ScheduleManager: React.FC<ScheduleManagerProps> = ({ patient, onAddItem, onUpdateItem, onDeleteItem, onToggleComplete }) => {
  const [editingItem, setEditingItem] = useState<ScheduleItem | 'new' | null>(null);

  const sortedSchedule = [...patient.schedule].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const handleSave = (data: Omit<ScheduleItem, 'id' | 'completed'>) => {
    if (editingItem === 'new') {
      onAddItem(data);
    } else if (editingItem) {
      onUpdateItem(editingItem.id, data);
    }
    setEditingItem(null);
  };
  
  const handleDelete = () => {
    if (editingItem && editingItem !== 'new') {
      if(window.confirm("이 일정을 정말 삭제하시겠습니까?")) {
        onDeleteItem(editingItem.id);
        setEditingItem(null);
      }
    }
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-800">전체 일정 관리</h2>
      <div className="bg-white p-4 rounded-xl shadow-md">
        {sortedSchedule.length > 0 ? (
          <ul className="space-y-3">
            {sortedSchedule.map(item => (
              <li key={item.id} className="flex items-center" onClick={() => setEditingItem(item)}>
                <div className="w-20 text-center mr-3 flex-shrink-0">
                  <div className={`font-semibold ${item.completed ? 'text-gray-400' : 'text-blue-600'}`}>{item.time}</div>
                  <div className="text-sm text-gray-500">{item.date.substring(5).replace('-', '/')}</div>
                </div>
                <div className="flex-grow cursor-pointer">
                  <div className="flex items-center space-x-2">
                    <p className={`font-semibold ${item.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>{item.title}</p>
                    {item.type !== 'other' && <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        item.type === 'appointment' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                    }`}>
                        {item.type === 'appointment' ? '병원' : '약'}
                    </span>}
                  </div>
                  {item.description && <p className="text-sm text-gray-500 mt-1">{item.description}</p>}
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleComplete(item.id);
                  }} 
                  className="p-2 ml-2"
                  aria-label={item.completed ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  {item.completed ? 
                    <CheckCircleIcon className="w-7 h-7 text-green-500" /> :
                    <div className="w-7 h-7 border-2 border-gray-300 rounded-full hover:border-blue-500"></div>
                  }
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-gray-500 py-8">등록된 일정이 없습니다.</p>
        )}
      </div>
      
      <button
        onClick={() => setEditingItem('new')}
        className="fixed right-5 w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors z-20"
        aria-label="새 일정 추가"
        style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      >
        <PlusIcon className="w-8 h-8" />
      </button>

      {editingItem && (
        <ScheduleEditForm 
            item={editingItem === 'new' ? null : editingItem}
            onSave={handleSave}
            onDelete={editingItem !== 'new' ? handleDelete : undefined}
            onCancel={() => setEditingItem(null)}
        />
      )}
    </div>
  );
};

export default ScheduleManager;
