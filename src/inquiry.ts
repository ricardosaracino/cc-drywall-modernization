import { services } from './content.json';

export const maxFileSize = 20 * 1024 * 1024;
export const trades = services.map((s) => s.name);
export const categories = ['Residential', 'Commercial'];
export const allowedFiles = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export function validFile(file: File) {
  return file.size > 0 && file.size <= maxFileSize && allowedFiles.includes(file.type);
}
export const fieldLabels = {
  name: 'Full name',
  company: 'Company',
  email: 'Email',
  phone: 'Phone',
  category: 'Project type',
  location: 'Project location',
  timeline: 'Timeline',
  experience: 'Experience',
  crew: 'Working arrangement',
  pay: 'Pay arrangement',
  message: 'Details',
};
export type InquiryField = keyof typeof fieldLabels;

export function inquiryFields(worker: boolean): InquiryField[] {
  return [
    'name',
    'company',
    'email',
    'phone',
    'category',
    ...((worker ? ['experience', 'crew', 'pay'] : ['location', 'timeline']) as InquiryField[]),
    'message',
  ];
}

export function inquiryText(form: FormData, worker: boolean) {
  const lines = ['Services: ' + form.getAll('services').join(', ')];
  for (const field of inquiryFields(worker)) {
    const value = form.get(field);
    if (typeof value === 'string' && value.trim()) {
      lines.push(fieldLabels[field] + ': ' + value.trim());
    }
  }
  return lines.join('\n');
}
