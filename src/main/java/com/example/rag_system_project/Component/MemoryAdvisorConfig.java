package com.example.rag_system_project.Component;

import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.ChatMemoryRepository;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.memory.repository.jdbc.JdbcChatMemoryRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;
import javax.sql.DataSource;

@Configuration
class MemoryAdvisorConfig {

    @Bean
    MessageChatMemoryAdvisor memoryAdvisor(DataSource dataSource) {

        ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository
                .builder()
                .dataSource(dataSource)
                .build();

        ChatMemory chatMemory = MessageWindowChatMemory
                .builder()
                .chatMemoryRepository(chatMemoryRepository)
                .maxMessages(10)
                .build();

        return MessageChatMemoryAdvisor.builder(chatMemory).build();
    }

}

