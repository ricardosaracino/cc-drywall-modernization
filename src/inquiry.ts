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
