package com.example.backend.dto;

public record ResponseCommentDTO(Long id, String message, String author, Long post_id) {
}
