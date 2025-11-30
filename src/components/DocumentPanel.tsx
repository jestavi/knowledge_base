import { useState, useCallback, useRef, useEffect } from 'react';
import { Upload, FileText, File, Trash2, Search, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { Document } from '@/types/document';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface DocumentPanelProps {
  documents: Document[];
  onUpload: (files: FileList) => void;
  onDelete: (id: string) => void;
  onFaqClick: (question: string) => void;
}

const fileTypeIcons: Record<string, typeof FileText> = {
  pdf: FileText,
  docx: File,
  txt: FileText,
  csv: File,
};

const statusConfig = {
  uploading: { icon: Loader2, label: 'Uploading', className: 'text-muted-foreground animate-spin' },
  processing: { icon: Loader2, label: 'Processing', className: 'text-primary animate-spin' },
  indexed: { icon: CheckCircle, label: 'Indexed', className: 'text-green-500' },
  error: { icon: AlertCircle, label: 'Error', className: 'text-destructive' },
};

export function DocumentPanel({ documents, onUpload, onDelete, onFaqClick }: DocumentPanelProps) {
  const [filter, setFilter] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const documentListRef = useRef<HTMLDivElement>(null);
  const prevDocCountRef = useRef(documents.length);

  const filteredDocs = documents.filter(doc =>
    doc.name.toLowerCase().includes(filter.toLowerCase())
  );

  // Auto-scroll to document list when new documents are uploaded
  useEffect(() => {
    if (documents.length > prevDocCountRef.current && documentListRef.current) {
      documentListRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    prevDocCountRef.current = documents.length;
  }, [documents.length]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files);
    }
  }, [onUpload]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col h-full glass-panel p-4">
      {/* Upload Area */}
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-6 mb-4 transition-all duration-300 cursor-pointer group",
          isDragging
            ? "border-primary bg-primary/10"
            : "border-border/50 hover:border-primary/50 hover:bg-secondary/30"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload')?.click()}
      >
        <input
          id="file-upload"
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.csv"
          className="hidden"
          onChange={handleFileInput}
        />
        <div className="flex flex-col items-center text-center">
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all",
            isDragging ? "bg-primary/20" : "bg-secondary group-hover:bg-primary/10"
          )}>
            <Upload className={cn(
              "w-6 h-6 transition-colors",
              isDragging ? "text-primary" : "text-muted-foreground group-hover:text-primary"
            )} />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            Upload company docs for context-aware Q&A
          </p>
          <p className="text-xs text-muted-foreground">
            Click to upload or drag & drop
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            PDF, DOCX, TXT, CSV
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Filter documents..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="pl-9 bg-secondary/50 border-border/50 focus:border-primary/50"
        />
      </div>

      {/* Documents List */}
      <div ref={documentListRef} className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Active Documents</h3>
        <span className="text-xs text-muted-foreground">{documents.length} files</span>
      </div>

      <ScrollArea className="flex-1 -mx-2 px-2">
        <div className="space-y-2">
          {filteredDocs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {documents.length === 0 ? 'No documents uploaded yet' : 'No matching documents'}
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const IconComponent = fileTypeIcons[doc.type] || FileText;
              const status = statusConfig[doc.status];
              const StatusIcon = status.icon;

              return (
                <div
                  key={doc.id}
                  className="glass-card p-3 animate-fade-in"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">
                          {doc.name}
                        </p>
                        <StatusIcon className={cn("w-3.5 h-3.5 flex-shrink-0", status.className)} />
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground uppercase">{doc.type}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{formatFileSize(doc.size)}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => onDelete(doc.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* FAQs Section - Always Visible */}
                  {doc.faqs && doc.faqs.length > 0 && doc.status === 'indexed' && (
                    <div className="mt-3 pt-3 border-t border-border/30">
                      <p className="text-xs font-medium text-primary mb-2">
                        Auto-generated FAQs:
                      </p>
                      <div className="space-y-1">
                        {doc.faqs.map((faq) => (
                          <button
                            key={faq.id}
                            onClick={() => onFaqClick(faq.question)}
                            className="w-full text-left text-xs text-muted-foreground hover:text-foreground hover:bg-primary/10 rounded-md px-2.5 py-2 transition-all flex items-start gap-2 group"
                          >
                            <span className="text-primary/70 group-hover:text-primary mt-0.5">•</span>
                            <span className="flex-1">{faq.question}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Processing indicator for FAQs */}
                  {doc.status === 'processing' && (
                    <div className="mt-3 pt-3 border-t border-border/30">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Generating FAQs...</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
