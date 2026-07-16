package com.example.rag_system_project.Controller;

import com.example.rag_system_project.Service.RagService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Controller
class ChatController {

    public final RagService ragService;

    public ChatController(RagService ragService) {
        this.ragService = ragService;
    }

    @GetMapping("/")
    public String index() {
        return "index";
    }

    @GetMapping("/api/rag")
    @ResponseBody
    public String ask(@RequestParam String q){
        return ragService.ask(q);
    }
}
