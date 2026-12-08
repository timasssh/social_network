package com.example.backend.service;

import com.example.backend.dto.ResponsePostDTO;
import com.example.backend.dto.ResponseUserDTO;
import com.example.backend.dto.UserEditRequestDTO;
import com.example.backend.entity.Post;
import com.example.backend.entity.User;
import com.example.backend.exception.PermissionDeniedException;
import com.example.backend.repository.CommentRepository;
import com.example.backend.repository.LikeRepository;
import com.example.backend.repository.PostRepository;
import com.example.backend.repository.UserRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PostRepository postRepository;
    @Autowired
    private PostService postService; // TODO: desvincular UserService de PostService
    @Autowired
    private LikeRepository likeRepository;
    @Autowired
    private CommentRepository commentRepository;

    public List<ResponseUserDTO> selectAllUsers() {
        try {
            List<User> allUsers = userRepository.findAll();

            List<ResponseUserDTO> response = new ArrayList<>();
            for (User currentUser : allUsers) {
                response.add(convertUserToDTO(currentUser));
            }

            return response;
        } catch (Exception exception) {
            throw exception;
        }
    }
    public ResponseUserDTO selectUserByUsername(String username) {
        try {
            User user = userRepository.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException("User not found!"));

            return convertUserToDTO(user);
        } catch (Exception exception
        ) {
            throw exception;
        }
    }

    @Transactional
    public void deleteAccount(@NonNull String email) {
        if (email.isBlank()) throw new PermissionDeniedException("Permission denied!");

        try {
            User userToDelete = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Something went wrong!"));

            List<ResponsePostDTO> postsToDelete = selectAllPostsFromUser(userToDelete.getUsername());
            for(ResponsePostDTO currentPost : postsToDelete) {
                postRepository.delete(postService.getPostFromResponsePostDTO(currentPost));
            }

            commentRepository.deleteAllByAuthorId(userToDelete.getId());
            likeRepository.deleteAllByUserId(userToDelete.getId());

            userRepository.delete(userToDelete);
        } catch (Exception exception) {
            throw exception;
        }
    }
    public void editUser(@NonNull String email, UserEditRequestDTO userEditRequestDTO) {
        if (email.isBlank()) throw new PermissionDeniedException("Permission denied!");
        try {
            User userToEdit = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Something went wrong!"));

            userToEdit.setUsername(userEditRequestDTO.username());
            userToEdit.setName(userEditRequestDTO.name());

            userRepository.save(userToEdit);
        } catch (Exception exception) {
            throw exception;
        }
    }

    public List<ResponsePostDTO> selectAllPostsFromUser(@NonNull String username) {
        if (username.isBlank()) throw new RuntimeException("Something went wrond!");
        if (userRepository.findByUsername(username).isEmpty()) throw new UsernameNotFoundException("User not found!");

        try {
            List<Post> posts = postRepository.findAllByAuthor_Username(username);
            List<ResponsePostDTO> response = new ArrayList<>();

            for(Post currentPost : posts) {
                boolean likedByCurrentUser = false;

                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                if (authentication != null && authentication.isAuthenticated()
                        && !(authentication instanceof AnonymousAuthenticationToken)) {
                    // pegando informações do usuário autenticado
                    User user = (User) authentication.getPrincipal();

                    likedByCurrentUser = likeRepository.existsByPost_IdAndUser_Id(currentPost.getId(), user.getId());
                }

//                response.add(postService.convertPostToDTO(currentPost));
                response.add(new ResponsePostDTO(
                        currentPost.getId(), currentPost.getTitle(),
                        currentPost.getMessage(), currentPost.getAuthor().getUsername(),
                        likeRepository.countByPost_Id(currentPost.getId()), likedByCurrentUser,
                        commentRepository.countByPost_Id(currentPost.getId())
                ));
            }

            return response;
        } catch (Exception exception) {
            throw exception;
        }
    }

    public static @NonNull ResponseUserDTO convertUserToDTO(@NonNull User user) {
        return new ResponseUserDTO(user.getUsername(), user.getName(), user.isPremium(), user.getFollowers());
    }
}
