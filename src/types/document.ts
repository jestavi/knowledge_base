export interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'txt' | 'csv';
  size: number;
  status: 'uploading' | 'processing' | 'indexed' | 'error';
  uploadedAt: Date;
  faqs?: FAQ[];
}

export interface FAQ {
  id: string;
  question: string;
  documentId: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  timestamp: Date;
}

export interface Source {
  documentName: string;
  section: string;
  confidence?: number;
}
