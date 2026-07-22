package com.example.rag_system_project.Controller;

import com.example.rag_system_project.Service.RagService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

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
    public Flux<String> ask(
            @RequestParam String chatId,
            @RequestParam String userId,
            @RequestParam String prompt) {
        return ragService.ask(chatId, userId, prompt);
    }
}

