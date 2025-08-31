
import { Patient } from '../types';

export const useMockData = () => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfterTomorrow = new Date(today);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const patients: Patient[] = [
    {
      id: 1,
      name: '김하나',
      age: 78,
      gender: '여성',
      photoUrl: 'https://picsum.photos/seed/patient1/200',
      condition: '고혈압, 당뇨',
      bloodType: 'A+',
      allergies: ['페니실린', '갑각류'],
      medications: ['메트포르민 500mg (아침, 저녁 식후)', '암로디핀 5mg (아침 식후)'],
      notes: '오른쪽 무릎 관절염으로 거동이 불편하심. 낙상 위험에 주의해야 함. 최근 식욕이 조금 떨어지셨음.',
      schedule: [
        {
          id: 1,
          date: formatDate(today),
          time: '09:00',
          title: '아침 약 복용',
          description: '메트포르민, 암로디핀',
          type: 'medication',
          completed: true,
        },
        {
          id: 2,
          date: formatDate(today),
          time: '10:30',
          title: '서울중앙병원 외래',
          description: '내분비내과 정기 검진',
          type: 'appointment',
          completed: false,
        },
        {
          id: 3,
          date: formatDate(tomorrow),
          time: '14:00',
          title: '물리치료',
          description: '오른쪽 무릎 재활',
          type: 'other',
          completed: false,
        },
         {
          id: 4,
          date: formatDate(today),
          time: '19:00',
          title: '저녁 약 복용',
          description: '메트포르민',
          type: 'medication',
          completed: false,
        },
      ],
      contacts: [
        { id: 1, name: '김민준 (아들)', relation: '보호자', phone: '010-1234-5678' },
        { id: 2, name: '서울중앙병원', relation: '주요 병원', phone: '02-3456-7890' },
      ]
    },
    {
      id: 2,
      name: '박철수',
      age: 82,
      gender: '남성',
      photoUrl: 'https://picsum.photos/seed/patient2/200',
      condition: '파킨슨병 초기',
      bloodType: 'O+',
      allergies: ['땅콩'],
      medications: ['레보도파 (아침, 점심, 저녁 식전 30분)'],
      notes: '손 떨림 증상이 있으며, 가끔 균형을 잡기 어려워하심. 식사 시 도움이 필요할 수 있음.',
      schedule: [
        {
          id: 1,
          date: formatDate(today),
          time: '08:30',
          title: '아침 약 복용',
          description: '레보도파',
          type: 'medication',
          completed: true,
        },
        {
          id: 2,
          date: formatDate(dayAfterTomorrow),
          time: '11:00',
          title: '강남세브란스병원',
          description: '신경과 방문',
          type: 'appointment',
          completed: false,
        },
        {
          id: 3,
          date: formatDate(today),
          time: '13:30',
          title: '점심 약 복용',
          description: '레보도파',
          type: 'medication',
          completed: false,
        },
      ],
      contacts: [
        { id: 3, name: '박지혜 (딸)', relation: '보호자', phone: '010-9876-5432' },
        { id: 4, name: '강남세브란스병원', relation: '주요 병원', phone: '02-2019-3114' },
      ],
    }
  ];

  return { patients };
};