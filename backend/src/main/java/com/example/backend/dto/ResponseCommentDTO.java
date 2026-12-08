package com.example.backend.dto;

import java.time.Instant;

public record ResponseCommentDTO(Long id, String message, String author, Long post_id, Instant created_at, String postAuthor) {
}
