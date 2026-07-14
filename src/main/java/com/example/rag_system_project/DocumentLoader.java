//package com.example.rag_system_project;
//
//import org.springframework.ai.document.Document;
//import org.springframework.ai.vectorstore.VectorStore;
//import org.springframework.boot.CommandLineRunner;
//import org.springframework.context.annotation.Bean;
//import org.springframework.stereotype.Component;
//
//import java.util.List;
//
//@Component
//class DocumentLoader {
//
//    @Bean
//    CommandLineRunner ingest(VectorStore vectorStore) {
//        return args -> {
//            List<Document> docs = List.of(
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi doppie."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano suono solo durante le eclissi triple."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi quadruple."),
//                    new Document("Nel 2148, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple su Zylothar-9."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple su Zylothar-8."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple se immersi in vetro liquido."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple se attivati da un Glimmaro."),
//                    new Document("Nel 2147, il dotto Zylen Vorr scoprì che i cristalli di Krymnox emettevano luce solo durante le eclissi triple se attivati da un Glimmaro senza antenne.")
//            );
//            vectorStore.add(docs);
//        };
//    }
//}