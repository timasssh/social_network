package com.example.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CommentRequestDTO(Long post_id, @NotNull @Size(max = 255, min = 1, message = "Invalid comment length!") String message) {
}
