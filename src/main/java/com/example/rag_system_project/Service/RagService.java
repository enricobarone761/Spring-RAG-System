package com.example.rag_system_project.Service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Service
public class RagService {

    private final ChatClient chatClient;
    private final MessageChatMemoryAdvisor memoryAdvisor;
    private final QuestionAnswerAdvisor ragAdvisor;

    public RagService(ChatClient.Builder chatClient,
                      MessageChatMemoryAdvisor memoryAdvisor,
                      QuestionAnswerAdvisor ragAdvisor) {
        this.chatClient = chatClient.build();
        this.memoryAdvisor = memoryAdvisor;
        this.ragAdvisor = ragAdvisor;
    }

    public Flux<String> ask(String chatId, String userId, String question) {

        String id = userId + ":" + chatId;

        return chatClient
                .prompt()
                .user(question)
                .advisors(ragAdvisor, memoryAdvisor)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, id))
                .stream()
                .content();
    }
}


