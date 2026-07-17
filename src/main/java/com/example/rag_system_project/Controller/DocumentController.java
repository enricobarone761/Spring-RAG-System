package com.example.rag_system_project.Controller;

import com.example.rag_system_project.Service.DocumentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadPdf(@RequestParam("file") MultipartFile file) {
        try {
            documentService.loadPdf(file);
            return ResponseEntity.ok("PDF caricato con successo.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Errore durante il caricamento: " + e.getMessage());
        }
    }
}
