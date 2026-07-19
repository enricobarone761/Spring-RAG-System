package com.example.rag_system_project.Component;

import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

@Configuration
class RagAdvisorConfig {

    @Value("classpath:prompts/rag-prompt.st")
    private Resource ragPrompt;

    @Bean
    QuestionAnswerAdvisor questionAnswerAdvisor(VectorStore vectorStore){

        return QuestionAnswerAdvisor
                .builder(vectorStore)
                .searchRequest(
                        SearchRequest.builder()
                                .similarityThreshold(0.15)
                                .topK(5)
                                .build()
                )
                .promptTemplate(new PromptTemplate(ragPrompt))
                .build();
    }

}

