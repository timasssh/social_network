import { useParams } from "react-router-dom";
import { ErrorComponent } from "./components/ErrorComponent";
import { useAuth } from "./components/AuthProviderComponent";
import { useEffect, useState } from "react";
import type Post from "./types/Post";
import { fetchPost } from "./services/PostService";
import { fetchPostComments } from "./services/CommentService";
import type Comment from "./types/Comment";
import { LoadingComponent } from "./components/LoadingComponent";
import { PostComponent } from "./components/PostComponent";
import { CommentComponent } from "./components/CommentComponent";
import style from "./styles/PostComments.module.css"

export function PostComments() {
    const params = useParams();
    const post_id = params.id;
    if(!post_id) return <ErrorComponent error={new Error("Searching error")} errorTitle="Algo deu errado enquanto caregava informações do usuário :(" />

    const { token } = useAuth();
    
    const [fetchLoading, setFetchLoading] = useState(true);
    const [post, setPost] = useState<Post | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [error, setError] = useState<Error | null>(null);
    
    useEffect(() => {
        async function fetchData() {
            if(!post_id) return <ErrorComponent error={new Error("Searching error")} errorTitle="Algo deu errado enquanto caregava informações do post :(" />
            try {
                const data = await fetchPost(Number.parseInt(post_id), token);
                setPost(data);
                setFetchLoading(false);
            } catch (error) {
                if (error instanceof Error) {
                    setError(error);
                }
            }
        }
        async function fetchCommentsFromPost(postId: number) {
            try {
                const data = await fetchPostComments(postId, token);
                setComments(data);
                setFetchLoading(false);
            } catch (error) {
                if (error instanceof Error) {
                    setError(error);
                }
            }
        }

        fetchData();
        fetchCommentsFromPost(Number.parseInt(post_id));
    }, []);
    
    if (error) {
        return <ErrorComponent errorTitle="Algo deu errado enquanto buscava os posts :(" error={error} />
    }

    return <main className={style.main} >
        <article>
            <h1>Detalhes do post</h1>
            {fetchLoading ? 
                <LoadingComponent text="Carregando post"/> :
                post !== null && <PostComponent author={post.author} comments={post.comments} 
                    id={post.id} likedByCurrentUser={post.likedByCurrentUser} likes={post.likes} 
                    key={post.id} message={post.message} title={post.title} />
            }
        </article>
        <article>
            <h1>Commentários do post</h1>
            <section className={style.commentsList} >
                {fetchLoading ?
                    <LoadingComponent text="Carregando comentários"/> :
                    comments.map((comment) =>
                        <CommentComponent message={comment.message} created_at={comment.created_at} key={comment.id} author={comment.author} postAuthor={comment.postAuthor} postId={comment.id} />
                    )
                }
            </section>
        </article>
    </main>
}