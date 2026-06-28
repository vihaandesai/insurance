import { Lead, Conversation, Quote, Notification, ExtractedField, DocumentCategory } from './types';

export const mockLeads: Lead[] = [
  { id: 'LD-001', name: 'Ahmed Al Mansoori', email: 'ahmed.m@email.com', phone: '+971 50 123 4567', stage: 'generated', insuranceType: 'Motor Insurance', assignedAgent: 'Sarah Chen', createdAt: '2026-06-20', updatedAt: '2026-06-22', value: 'AED 4,200' },
  { id: 'LD-002', name: 'Fatima Al Zahra', email: 'fatima.z@email.com', phone: '+971 55 234 5678', stage: 'review', insuranceType: 'Motor Insurance', assignedAgent: 'James Wilson', createdAt: '2026-06-21', updatedAt: '2026-06-23', value: 'AED 3,800' },
  { id: 'LD-003', name: 'Mohammed Saeed', email: 'm.saeed@email.com', phone: '+971 52 345 6789', stage: 'documents', insuranceType: 'Motor Insurance', assignedAgent: 'Sarah Chen', createdAt: '2026-06-22', updatedAt: '2026-06-23', value: 'AED 5,100' },
  { id: 'LD-004', name: 'Aisha Al Rashid', email: 'aisha.r@email.com', phone: '+971 54 456 7890', stage: 'new', insuranceType: 'Motor Insurance', assignedAgent: undefined, createdAt: '2026-06-23', updatedAt: '2026-06-23', value: 'AED 3,500' },
  { id: 'LD-005', name: 'Omar Khalfan', email: 'omar.k@email.com', phone: '+971 50 567 8901', stage: 'extracted', insuranceType: 'Motor Insurance', assignedAgent: 'James Wilson', createdAt: '2026-06-21', updatedAt: '2026-06-22', value: 'AED 4,600' },
  { id: 'LD-006', name: 'Layla Hassan', email: 'layla.h@email.com', phone: '+971 55 678 9012', stage: 'requested', insuranceType: 'Motor Insurance', assignedAgent: 'Maria Garcia', createdAt: '2026-06-19', updatedAt: '2026-06-22', value: 'AED 3,900' },
  { id: 'LD-007', name: 'Khalid Bin Rashid', email: 'khalid.r@email.com', phone: '+971 52 789 0123', stage: 'issued', insuranceType: 'Motor Insurance', assignedAgent: 'Sarah Chen', createdAt: '2026-06-18', updatedAt: '2026-06-21', value: 'AED 6,200' },
  { id: 'LD-008', name: 'Noura Al Suwaidi', email: 'noura.s@email.com', phone: '+971 54 890 1234', stage: 'closed', insuranceType: 'Motor Insurance', assignedAgent: 'Maria Garcia', createdAt: '2026-06-15', updatedAt: '2026-06-20', value: 'AED 4,000' },
  { id: 'LD-009', name: 'Saud Al Marri', email: 'saud.m@email.com', phone: '+971 50 901 2345', stage: 'lost', insuranceType: 'Motor Insurance', assignedAgent: 'James Wilson', createdAt: '2026-06-14', updatedAt: '2026-06-18', value: 'AED 3,200' },
  { id: 'LD-010', name: 'Hessa Al Falasi', email: 'hessa.f@email.com', phone: '+971 55 012 3456', stage: 'new', insuranceType: 'Motor Insurance', assignedAgent: undefined, createdAt: '2026-06-23', updatedAt: '2026-06-23', value: 'AED 4,800' },
];

export const mockConversations: Conversation[] = [
  {
    id: 'CV-001', clientName: 'Ahmed Al Mansoori', clientAvatar: 'AM', agentName: 'Sarah Chen', agentAvatar: 'SC',
    lastMessage: 'Thank you for the quick quote! I will review it.', timestamp: '2 min ago', unread: 2, pinned: true,
    messages: [
      { id: 'm1', sender: 'client', text: 'Hi, I have uploaded all my documents for motor insurance.', timestamp: '10:30 AM', read: true },
      { id: 'm2', sender: 'agent', text: 'Hello Ahmed! I have received your documents. Let me review them.', timestamp: '10:32 AM', read: true },
      { id: 'm3', sender: 'agent', text: 'Your Emirates ID and driving license have been verified. Processing your vehicle registration now.', timestamp: '10:35 AM', read: true },
      { id: 'm4', sender: 'client', text: 'That is great! How long will the quote take?', timestamp: '10:36 AM', read: true },
      { id: 'm5', sender: 'agent', text: 'With our AI-powered system, quotes are typically generated within 15-20 minutes. I will notify you as soon as it is ready.', timestamp: '10:38 AM', read: true },
      { id: 'm6', sender: 'agent', text: 'Your quote is ready! Premium: AED 4,200/year with comprehensive coverage from AXA.', timestamp: '11:15 AM', read: true, attachment: { type: 'pdf', name: 'Quote_AXA_Ahmed.pdf', size: '245 KB' } },
      { id: 'm7', sender: 'client', text: 'Thank you for the quick quote! I will review it.', timestamp: '11:18 AM', read: false },
    ],
  },
  {
    id: 'CV-002', clientName: 'Fatima Al Zahra', clientAvatar: 'FZ', agentName: 'James Wilson', agentAvatar: 'JW',
    lastMessage: 'I have a question about the coverage details.', timestamp: '15 min ago', unread: 1, pinned: false,
    messages: [
      { id: 'm1', sender: 'client', text: 'Hello, I just submitted my documents.', timestamp: '9:45 AM', read: true },
      { id: 'm2', sender: 'agent', text: 'Hi Fatima! Welcome to Earnest Insurance. I am James, your assigned broker.', timestamp: '9:50 AM', read: true },
      { id: 'm3', sender: 'agent', text: 'I can see your documents are being processed by our AI system. Should be done shortly.', timestamp: '9:51 AM', read: true },
      { id: 'm4', sender: 'client', text: 'I have a question about the coverage details.', timestamp: '10:05 AM', read: false },
    ],
  },
  {
    id: 'CV-003', clientName: 'Mohammed Saeed', clientAvatar: 'MS', agentName: 'Sarah Chen', agentAvatar: 'SC',
    lastMessage: 'The mulkiya upload failed, let me try again.', timestamp: '1 hour ago', unread: 0, pinned: false,
    messages: [
      { id: 'm1', sender: 'client', text: 'I am having trouble uploading my vehicle registration card.', timestamp: '9:00 AM', read: true },
      { id: 'm2', sender: 'agent', text: 'No worries Mohammed. Could you try uploading it as a PDF? Sometimes large images get rejected.', timestamp: '9:10 AM', read: true },
      { id: 'm3', sender: 'client', text: 'The mulkiya upload failed, let me try again.', timestamp: '9:30 AM', read: true },
    ],
  },
  {
    id: 'CV-004', clientName: 'Khalid Bin Rashid', clientAvatar: 'KR', agentName: 'Sarah Chen', agentAvatar: 'SC',
    lastMessage: 'Policy issued successfully. Thank you!', timestamp: '3 hours ago', unread: 0, pinned: true,
    messages: [
      { id: 'm1', sender: 'agent', text: 'Congratulations Khalid! Your policy has been issued.', timestamp: '2:00 PM', read: true, attachment: { type: 'pdf', name: 'Policy_Khalid_2026.pdf', size: '512 KB' } },
      { id: 'm2', sender: 'client', text: 'Policy issued successfully. Thank you!', timestamp: '2:05 PM', read: true },
    ],
  },
  {
    id: 'CV-005', clientName: 'Layla Hassan', clientAvatar: 'LH', agentName: 'Maria Garcia', agentAvatar: 'MG',
    lastMessage: 'Can I add roadside assistance to the quote?', timestamp: '5 hours ago', unread: 0, pinned: false,
    messages: [
      { id: 'm1', sender: 'client', text: 'Can I add roadside assistance to the quote?', timestamp: '8:00 AM', read: true },
      { id: 'm2', sender: 'agent', text: 'Absolutely! I will update the quote to include 24/7 roadside assistance. It adds AED 150/year.', timestamp: '8:15 AM', read: true },
    ],
  },
];

export const mockQuotes: Quote[] = [
  { id: 'QT-001', leadId: 'LD-001', clientName: 'Ahmed Al Mansoori', vehicle: 'Toyota Land Cruiser 2024', insurer: 'AXA', premium: 'AED 4,200', status: 'approved', createdAt: '2026-06-22', coverage: 'Comprehensive' },
  { id: 'QT-002', leadId: 'LD-002', clientName: 'Fatima Al Zahra', vehicle: 'Nissan Patrol 2023', insurer: 'Oman Insurance', premium: 'AED 3,800', status: 'pending', createdAt: '2026-06-23', coverage: 'Comprehensive' },
  { id: 'QT-003', leadId: 'LD-006', clientName: 'Layla Hassan', vehicle: 'Lexus RX 350 2024', insurer: 'AXA', premium: 'AED 3,900', status: 'pending', createdAt: '2026-06-22', coverage: 'Comprehensive + Roadside' },
  { id: 'QT-004', leadId: 'LD-007', clientName: 'Khalid Bin Rashid', vehicle: 'Mercedes G-Class 2024', insurer: 'Allianz', premium: 'AED 6,200', status: 'approved', createdAt: '2026-06-21', coverage: 'Comprehensive + Premium' },
  { id: 'QT-005', leadId: 'LD-005', clientName: 'Omar Khalfan', vehicle: 'BMW X5 2023', insurer: 'Oman Insurance', premium: 'AED 4,600', status: 'draft', createdAt: '2026-06-22', coverage: 'Comprehensive' },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'upload', title: 'New Document Upload', description: 'Fatima Al Zahra uploaded driving license', timestamp: '5 min ago', read: false },
  { id: 'n2', type: 'quote', title: 'Quote Generated', description: 'Quote QT-001 for Ahmed Al Mansoori is ready', timestamp: '20 min ago', read: false },
  { id: 'n3', type: 'message', title: 'New Message', description: 'Ahmed Al Mansoori sent a message', timestamp: '2 min ago', read: false },
  { id: 'n4', type: 'policy', title: 'Policy Issued', description: 'Policy issued for Khalid Bin Rashid', timestamp: '3 hours ago', read: true },
  { id: 'n5', type: 'warning', title: 'Expired Document', description: 'Omar Khalfan driving license expires in 30 days', timestamp: '5 hours ago', read: true },
  { id: 'n6', type: 'rejection', title: 'Document Rejected', description: 'Mohammed Saeed mulkiya was blurry. Resubmission requested.', timestamp: '1 hour ago', read: true },
];

export const emiratesIDExtraction: ExtractedField[] = [
  { label: 'Full Name', value: 'Ahmed Ali Al Mansoori', confidence: 99 },
  { label: 'Nationality', value: 'United Arab Emirates', confidence: 98 },
  { label: 'Date of Birth', value: '15 March 1988', confidence: 97 },
  { label: 'Emirates ID Number', value: '784-1988-1234567-1', confidence: 99 },
  { label: 'Expiry Date', value: '14 March 2027', confidence: 96 },
  { label: 'Gender', value: 'Male', confidence: 99 },
];

export const drivingLicenseExtraction: ExtractedField[] = [
  { label: 'License Number', value: 'DL-12345-2020', confidence: 97 },
  { label: 'Issue Date', value: '10 January 2020', confidence: 95 },
  { label: 'Expiry Date', value: '09 January 2026', confidence: 94 },
  { label: 'Vehicle Categories', value: 'Light Vehicle, Motorcycle', confidence: 92 },
  { label: 'Driver Name', value: 'Ahmed Ali Al Mansoori', confidence: 99 },
  { label: 'Nationality', value: 'United Arab Emirates', confidence: 98 },
  { label: 'Date of Birth', value: '15 March 1988', confidence: 97 },
];

export const vehicleRegExtraction: ExtractedField[] = [
  { label: 'Plate Number', value: 'DXB-45218', confidence: 98 },
  { label: 'Plate Code', value: 'Code 3', confidence: 95 },
  { label: 'Vehicle Make', value: 'Toyota', confidence: 99 },
  { label: 'Vehicle Model', value: 'Land Cruiser GR Sport', confidence: 98 },
  { label: 'Year', value: '2024', confidence: 99 },
  { label: 'VIN Number', value: 'JTMHV05J40A123456', confidence: 97 },
  { label: 'Registration Expiry', value: '28 February 2027', confidence: 96 },
  { label: 'Owner Name', value: 'Ahmed Ali Al Mansoori', confidence: 99 },
  { label: 'Vehicle Color', value: 'Pearl White', confidence: 94 },
  { label: 'Engine Number', value: '1GR-FE-2837465', confidence: 93 },
];

export const documentUploadCategories: DocumentCategory[] = [
  {
    id: 'emirates-id', name: 'Emirates ID',
    sides: [
      { id: 'eid-front', label: 'Front Side', uploaded: true, fileName: 'emirates_id_front.jpg', progress: 100 },
      { id: 'eid-back', label: 'Back Side', uploaded: true, fileName: 'emirates_id_back.jpg', progress: 100 },
    ],
  },
  {
    id: 'driving-license', name: 'Driving License',
    sides: [
      { id: 'dl-front', label: 'Front Side', uploaded: true, fileName: 'driving_license_front.jpg', progress: 100 },
      { id: 'dl-back', label: 'Back Side', uploaded: false, progress: 0 },
    ],
  },
  {
    id: 'vehicle-registration', name: 'Vehicle Registration (Mulkiya)',
    sides: [
      { id: 'vr-front', label: 'Front Side', uploaded: true, fileName: 'mulkiya_front.pdf', progress: 100 },
      { id: 'vr-back', label: 'Back Side', uploaded: true, fileName: 'mulkiya_back.pdf', progress: 100 },
    ],
  },
];

export const agents = [
  { id: 'ag1', name: 'Sarah Chen', avatar: 'SC', status: 'online' as const, department: 'Motor Insurance', activeLeads: 12, quotesGenerated: 48, rating: 4.9 },
  { id: 'ag2', name: 'James Wilson', avatar: 'JW', status: 'busy' as const, department: 'Motor Insurance', activeLeads: 8, quotesGenerated: 32, rating: 4.7 },
  { id: 'ag3', name: 'Maria Garcia', avatar: 'MG', status: 'away' as const, department: 'Health & Motor', activeLeads: 6, quotesGenerated: 25, rating: 4.8 },
  { id: 'ag4', name: 'David Okafor', avatar: 'DO', status: 'offline' as const, department: 'Motor Insurance', activeLeads: 0, quotesGenerated: 15, rating: 4.6 },
  { id: 'ag5', name: 'Priya Sharma', avatar: 'PS', status: 'online' as const, department: 'Property & Marine', activeLeads: 4, quotesGenerated: 20, rating: 4.9 },
];

export const revenueData = [
  { month: 'Jan', revenue: 280000, quotes: 145 },
  { month: 'Feb', revenue: 320000, quotes: 168 },
  { month: 'Mar', revenue: 350000, quotes: 182 },
  { month: 'Apr', revenue: 410000, quotes: 205 },
  { month: 'May', revenue: 380000, quotes: 195 },
  { month: 'Jun', revenue: 465000, quotes: 232 },
];

export const leadConversionData = [
  { stage: 'New', count: 45 },
  { stage: 'Documents', count: 38 },
  { stage: 'Extracted', count: 32 },
  { stage: 'Review', count: 28 },
  { stage: 'Requested', count: 24 },
  { stage: 'Generated', count: 20 },
  { stage: 'Issued', count: 15 },
];

export const policyDistribution = [
  { name: 'Motor', value: 65, color: '#0A3D91' },
  { name: 'Health', value: 18, color: '#D62828' },
  { name: 'Property', value: 10, color: '#1a5fc4' },
  { name: 'Other', value: 7, color: '#6b6b6b' },
];

export const agentProductivity = [
  { name: 'Sarah Chen', quotes: 48, time: 12 },
  { name: 'James Wilson', quotes: 32, time: 18 },
  { name: 'Maria Garcia', quotes: 25, time: 15 },
  { name: 'David Okafor', quotes: 15, time: 22 },
  { name: 'Priya Sharma', quotes: 20, time: 14 },
];

export const crmMapping = [
  { extracted: 'Full Name', crmField: 'Customer Name', value: 'Ahmed Ali Al Mansoori', status: 'mapped' },
  { extracted: 'Emirates ID Number', crmField: 'National ID', value: '784-1988-1234567-1', status: 'mapped' },
  { extracted: 'License Number', crmField: 'Driver ID', value: 'DL-12345-2020', status: 'mapped' },
  { extracted: 'Vehicle Model', crmField: 'Vehicle Model', value: 'Land Cruiser GR Sport', status: 'mapped' },
  { extracted: 'Plate Number', crmField: 'Registration', value: 'DXB-45218', status: 'mapped' },
  { extracted: 'VIN Number', crmField: 'Vehicle VIN', value: 'JTMHV05J40A123456', status: 'mapped' },
  { extracted: 'Vehicle Make', crmField: 'Vehicle Make', value: 'Toyota', status: 'mapped' },
  { extracted: 'Year', crmField: 'Vehicle Year', value: '2024', status: 'mapped' },
  { extracted: 'Vehicle Color', crmField: 'Vehicle Color', value: 'Pearl White', status: 'mapped' },
  { extracted: 'Nationality', crmField: 'Nationality', value: 'United Arab Emirates', status: 'mapped' },
  { extracted: 'Date of Birth', crmField: 'Date of Birth', value: '15 March 1988', status: 'mapped' },
  { extracted: 'Gender', crmField: 'Gender', value: 'Male', status: 'mapped' },
];