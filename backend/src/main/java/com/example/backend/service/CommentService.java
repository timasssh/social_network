package com.example.backend.service;

import com.example.backend.dto.CommentRequestDTO;
import com.example.backend.dto.ResponseCommentDTO;
import com.example.backend.dto.ResponsePostDTO;
import com.example.backend.entity.Comment;
import com.example.backend.entity.Post;
import com.example.backend.entity.User;
import com.example.backend.exception.PermissionDeniedException;
import com.example.backend.repository.CommentRepository;
import com.example.backend.repository.PostRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class CommentService {
    @Autowired
    private CommentRepository commentRepository;
    @Autowired
    private PostRepository postRepository;

    public ResponseCommentDTO saveComment(CommentRequestDTO commentRequestDTO, @NonNull User author) throws Exception {
        Comment newComment = new Comment();
        newComment.setMessage(commentRequestDTO.message());
        newComment.setAuthor(author);

        Post parentPost = postRepository.findById(commentRequestDTO.post_id()).orElseThrow(() -> new RuntimeException("Post não encontrado!"));
        newComment.setPost(parentPost);
        newComment.setCreated_at(LocalDateTime.now().toInstant(ZoneOffset.of("-03:00")));

        try {
            commentRepository.save(newComment);

            return convertCommentToDTO(newComment);
        } catch (Exception exception) {
            throw new Exception("Failed to save post!");
        }
    }
    public void deleteComment(Long id, String author) throws Exception {
        Comment commentToDelete = commentRepository.findById(id).orElseThrow(() -> new RuntimeException("Comment not found!"));

        if (!commentToDelete.getAuthor().getUsername().equals(author)){
            throw new PermissionDeniedException("Permission to delete post denied");
        }

        try {
            commentRepository.delete(commentToDelete);
        } catch (Exception exception) {
            throw new Exception("Failed to delete post! " + exception.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<ResponseCommentDTO> selectAllCommentsFromPost(Long post_id) {
        try {
            List<Comment> comments = commentRepository.findAllByPost_Id(post_id);
            List<ResponseCommentDTO> response = new ArrayList<>();

            for(Comment currentComment : comments) {
                System.out.println("================================");
                Post post = currentComment.getPost();

                System.out.println("Post: aaaaaaaaaaaaaaaaaaaaaa ");
                System.out.println("Post: " + post.getId());
                System.out.println("Post: " + post.getMessage());
                System.out.println("Post: " + post.getTitle());



                User author = post.getAuthor();

                System.out.println("Autor do post: " + author.toString());
                System.out.println("Username: " + author.getUsername());
                System.out.println("================================");

                response.add(new ResponseCommentDTO(
                        currentComment.getId(),
                        currentComment.getMessage(),
                        currentComment.getAuthor().getUsername(),
                        currentComment.getPost().getId(),
                        currentComment.getCreated_at(),
                        currentComment.getPost().getAuthor().getUsername()
                ));
            }

            return response;
        } catch (Exception exception) {
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public @NonNull ResponseCommentDTO convertCommentToDTO(@NonNull Comment commentToConvert) {
        return new ResponseCommentDTO(commentToConvert.getId(), commentToConvert.getMessage(), commentToConvert.getAuthor().getUsername(), commentToConvert.getPost().getId(), commentToConvert.getCreated_at(), commentToConvert.getPost().getAuthor().getUsername());
    }
}
