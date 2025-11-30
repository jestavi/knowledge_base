import { useState, useCallback } from 'react';
import { Document, Message, FAQ } from '@/types/document';
import { DocumentPanel } from '@/components/DocumentPanel';
import { ChatPanel } from '@/components/ChatPanel';
import { useToast } from '@/hooks/use-toast';

// Mock FAQ generator - simulates AI-generated FAQs
const generateMockFaqs = (docName: string): FAQ[] => {
  const faqTemplates = [
    `What are the main topics covered in ${docName}?`,
    `What are the key policies mentioned in ${docName}?`,
    `What procedures are outlined in ${docName}?`,
    `Who are the stakeholders mentioned in ${docName}?`,
    `What are the deadlines or timelines in ${docName}?`,
  ];
  
  return faqTemplates.slice(0, 3 + Math.floor(Math.random() * 3)).map((q, i) => ({
    id: `faq-${Date.now()}-${i}`,
    question: q,
    documentId: docName,
  }));
};

export default function Index() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleUpload = useCallback((files: FileList) => {
    const validTypes = ['pdf', 'docx', 'txt', 'csv'];
    const newDocs: Document[] = [];

    Array.from(files).forEach((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      
      if (!validTypes.includes(extension)) {
        toast({
          title: 'Invalid file type',
          description: `${file.name} is not supported. Use PDF, DOCX, TXT, or CSV.`,
          variant: 'destructive',
        });
        return;
      }

      const doc: Document = {
        id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        type: extension as Document['type'],
        size: file.size,
        status: 'uploading',
        uploadedAt: new Date(),
      };

      newDocs.push(doc);
    });

    if (newDocs.length > 0) {
      setDocuments((prev) => [...prev, ...newDocs]);
      
      // Simulate processing
      newDocs.forEach((doc) => {
        setTimeout(() => {
          setDocuments((prev) =>
            prev.map((d) =>
              d.id === doc.id ? { ...d, status: 'processing' } : d
            )
          );
        }, 500);

        setTimeout(() => {
          setDocuments((prev) =>
            prev.map((d) =>
              d.id === doc.id
                ? { ...d, status: 'indexed', faqs: generateMockFaqs(doc.name) }
                : d
            )
          );
          toast({
            title: 'Document indexed',
            description: `${doc.name} is ready for Q&A`,
          });
        }, 2000 + Math.random() * 1000);
      });
    }
  }, [toast]);

  const handleDelete = useCallback((id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    toast({
      title: 'Document removed',
      description: 'Document and its embeddings have been deleted.',
    });
  }, [toast]);

  const handleSendMessage = useCallback((content: string) => {
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const hasDocuments = documents.some((d) => d.status === 'indexed');
      
      let responseContent: string;
      let sources: Message['sources'] = undefined;

      if (!hasDocuments) {
        responseContent = "I don't have any documents to search through yet. Please upload some company documents first, and I'll be able to answer your questions based on their content.";
      } else {
        // Simulate finding relevant information
        const relevantDocs = documents.filter((d) => d.status === 'indexed');
        const randomDoc = relevantDocs[Math.floor(Math.random() * relevantDocs.length)];
        
        responseContent = `Based on my analysis of your uploaded documents, here's what I found regarding "${content}":\n\nThis information relates to the policies and procedures outlined in your documentation. The key points include proper handling of the subject matter according to company guidelines, compliance with relevant regulations, and following established best practices.\n\nPlease note that for more specific details, I recommend reviewing the source document directly.`;
        
        sources = [
          {
            documentName: randomDoc.name,
            section: 'Section 2.3 - Main Content',
            confidence: 0.87,
          },
          {
            documentName: relevantDocs[Math.min(1, relevantDocs.length - 1)]?.name || randomDoc.name,
            section: 'Appendix A',
            confidence: 0.72,
          },
        ];
      }

      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: responseContent,
        sources,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  }, [documents]);

  const handleFaqClick = useCallback((question: string) => {
    handleSendMessage(question);
  }, [handleSendMessage]);

  const suggestedQuestions = documents.length === 0
    ? [
        "What documents should I upload to get started?",
        "What file formats are supported?",
        "How does the Q&A system work?",
      ]
    : undefined;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto h-[calc(100vh-3rem)]">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 h-full">
          {/* Left Panel - Documents */}
          <aside className="h-full overflow-hidden">
            <DocumentPanel
              documents={documents}
              onUpload={handleUpload}
              onDelete={handleDelete}
              onFaqClick={handleFaqClick}
            />
          </aside>

          {/* Right Panel - Chat */}
          <main className="h-full overflow-hidden">
            <ChatPanel
              messages={messages}
              isLoading={isLoading}
              onSendMessage={handleSendMessage}
              suggestedQuestions={suggestedQuestions}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
