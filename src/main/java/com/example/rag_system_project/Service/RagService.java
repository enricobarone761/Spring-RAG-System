package com.example.rag_system_project.Service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.api.Advisor;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.rag.advisor.RetrievalAugmentationAdvisor;
import org.springframework.ai.rag.retrieval.search.VectorStoreDocumentRetriever;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Service
public class RagService {

    private final ChatClient chatClient;
    private final QuestionAnswerAdvisor advisor;

    public RagService(VectorStore vectorStore, ChatClient.Builder chatClient) {
        this.chatClient = chatClient.build();

        this.advisor = QuestionAnswerAdvisor
                .builder(vectorStore)
                .searchRequest(
                        SearchRequest.builder()
                                //.similarityThreshold(0.4)
                                .topK(5)
                                .build()
                )
                .build();
    }

    public Flux<String> ask(String question) {
        return chatClient
                .prompt()
                .user(question)
                .advisors(advisor)
                .stream()
                .content();
    }
}
