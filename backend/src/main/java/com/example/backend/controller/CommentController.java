package com.example.backend.controller;

import com.example.backend.dto.CommentRequestDTO;
import com.example.backend.dto.ResponseCommentDTO;
import com.example.backend.entity.User;
import com.example.backend.exception.PermissionDeniedException;
import com.example.backend.service.CommentService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/comments")
public class CommentController {
    @Autowired
    private CommentService commentService;

    @SecurityRequirement(name = "bearerAuth")
    @PostMapping
    public ResponseEntity createComment(@AuthenticationPrincipal User user, @RequestBody CommentRequestDTO commentRequestDTO) {
        try {
            ResponseCommentDTO responseCommentDTO = commentService.saveComment(commentRequestDTO, user);

            return ResponseEntity.status(HttpStatus.CREATED).body(responseCommentDTO);
        } catch (Exception exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    @SecurityRequirement(name = "bearerAuth")
    @DeleteMapping("/{id}")
    public ResponseEntity deleteComment(@AuthenticationPrincipal User user, @PathVariable Long id) {
        try {
            commentService.deleteComment(id, user.getUsername());

            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (PermissionDeniedException exception) {
            return ResponseEntity.status(403).body(exception.getMessage());
        } catch (Exception exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }
}
