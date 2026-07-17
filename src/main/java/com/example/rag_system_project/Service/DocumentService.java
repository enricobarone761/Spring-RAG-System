package com.example.rag_system_project.Service;

import org.springframework.ai.reader.pdf.ParagraphPdfDocumentReader;
import org.springframework.ai.vectorstore.VectorStore;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DocumentService {

    private final VectorStore vectorStore;

    public DocumentService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void loadPdf(MultipartFile file){
        ParagraphPdfDocumentReader pdfReader = new ParagraphPdfDocumentReader(file.getResource());
        vectorStore.add(pdfReader.get());
    }
}
