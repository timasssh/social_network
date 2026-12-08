package com.example.backend.service;

import com.example.backend.dto.PostEditRequestDTO;
import com.example.backend.dto.PostRequestDTO;
import com.example.backend.dto.ResponsePostDTO;
import com.example.backend.entity.Post;
import com.example.backend.entity.User;
import com.example.backend.exception.PermissionDeniedException;
import com.example.backend.repository.CommentRepository;
import com.example.backend.repository.LikeRepository;
import com.example.backend.repository.PostRepository;
import lombok.AllArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@AllArgsConstructor
public class PostService {
    private final PostRepository postRepository;
    private final LikeRepository likeRepository;
    private final CommentRepository commentRepository;

    public ResponsePostDTO selectPostById(Long id) throws RuntimeException{
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken)) {
            // pegando informações do usuário autenticado
            User user = (User) authentication.getPrincipal();

            return convertPostToDTO(
                    postRepository.findById(id).orElseThrow(
                            () -> new RuntimeException("Post not found!")
                    ), likeRepository.countByPost_Id(id), likeRepository.existsByPost_IdAndUser_Id(id, user.getId()),
                    commentRepository.countByPost_Id(id)
            );
        }

        return convertPostToDTO(
                postRepository.findById(id).orElseThrow(
                        () -> new RuntimeException("Post not found!")
                ), likeRepository.countByPost_Id(id), false,
                commentRepository.countByPost_Id(id)
        );
    }
    public List<ResponsePostDTO> selectAllPosts() {
        List<Post> posts = postRepository.findAll();
        List<ResponsePostDTO> response = new ArrayList<>();

        for(Post currentPost : posts) {
            boolean likedByCurrentUser = false;

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            System.out.println(authentication.toString());

            if (authentication != null && authentication.isAuthenticated()
                    && !(authentication instanceof AnonymousAuthenticationToken)) {
                // pegando informações do usuário autenticado
                User user = (User) authentication.getPrincipal();

                System.out.println("teste if");

                likedByCurrentUser = likeRepository.existsByPost_IdAndUser_Id(currentPost.getId(), user.getId());
            }

            response.add(convertPostToDTO(currentPost, likeRepository.countByPost_Id(currentPost.getId()), likedByCurrentUser, commentRepository.countByPost_Id(currentPost.getId())));
        }

        return response;
    }
    public ResponsePostDTO savePost(PostRequestDTO postRequestDTO, @NonNull User user) throws Exception {
        Post newPost = convertDTOToPost(postRequestDTO, user);

        try {
            postRepository.save(newPost);

            return convertPostToDTO(newPost, 0L, false, 0L);
        } catch (Exception exception) {
            throw new Exception("Failed to save post!");
        }
    }
    public Post editPostMessage(PostEditRequestDTO postEditRequestDTO, Long id, String author) throws Exception { // TODO: fazer verificação de autoria do post pelo ID e não pelo campo username
        Post postToEdit = postRepository.findById(id).orElseThrow(() -> new RuntimeException("Post not found!"));

        if (!postToEdit.getAuthor().getUsername().equals(author)){
            throw new PermissionDeniedException("Permission to edit post denied");
        }

        postToEdit.setMessage(postEditRequestDTO.newMessage());
        try {
            postRepository.save(postToEdit);

            return postToEdit;
        } catch (Exception exception) {
            throw new Exception("Failed to edit post!");
        }
    }

    @Transactional
    public void deletePost(Long id, String author) throws Exception {
        Post postToDelete = postRepository.findById(id).orElseThrow(() -> new RuntimeException("Post not found!"));

        if (!postToDelete.getAuthor().getUsername().equals(author)) {
            throw new PermissionDeniedException("Permission to delete post denied");
        }

        // deletando likes e comentários relacionados a um post antes de deletar o post
        likeRepository.deleteAllByPostId(id);
        commentRepository.deleteAllByPostId(id);

        postRepository.delete(postToDelete);
    }

    public static @NonNull Post convertDTOToPost(@NonNull PostRequestDTO postRequestDTO, User postAuthor) {
        Post newPost = new Post();

        newPost.setTitle(postRequestDTO.title());
        newPost.setMessage(postRequestDTO.message());
        newPost.setAuthor(postAuthor);

        return newPost;
    }
    public @NonNull ResponsePostDTO convertPostToDTO(@NonNull Post postToConvert, @NonNull Long likes, @NonNull boolean likedByCurrentUser, @NonNull Long comments) {
        return new ResponsePostDTO(postToConvert.getId(), postToConvert.getTitle(), postToConvert.getMessage(), postToConvert.getAuthor().getUsername(), likes , likedByCurrentUser, comments);
    }

    public @NonNull Post getPostFromResponsePostDTO(@NonNull ResponsePostDTO responsePostDTO) {
        return postRepository.findById(responsePostDTO.id()).orElseThrow(() -> new RuntimeException("Post not found!"));
    }
}
