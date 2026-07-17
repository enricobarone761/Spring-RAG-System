package com.example.rag_system_project.Service;

import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

@Service
class UploadService {

    private final VectorStore vectorStore;

    public UploadService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }



}
