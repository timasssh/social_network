import { useState } from "react";
import { useAuth } from "./AuthProviderComponent";
import style from "./styles/CommentComponent.module.css"
import { UsernameDisplayComponent } from "./UsernameDisplayComponent";
import { BsTrashFill } from "react-icons/bs";
import { TemporaryMessageComponent } from "./TemporaryMessageComponent";
import { fetchExludeComment } from "../services/CommentService";

type commentProps = {
    postId: number;
    message: string;
    created_at: string;
    author: string;
    postAuthor: string;
}

export function CommentComponent(commentProps: commentProps) {
    const { token } = useAuth();
    const { username } = useAuth();

    const [error, setError] = useState<Error | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [displayComment, setDisplayComment] = useState(true);

    const formattedDate = new Date(commentProps.created_at).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

    async function deleteComment() {
        try {
            if(!token) throw new Error("Found unexpected error when checking user authentication :(");

            await fetchExludeComment(commentProps.postId, token);

            setSuccess("Post excluído com sucesso!");
            setDisplayComment(false);
        } catch(error) {
            if(error instanceof Error) {
                setError(error);
            }
        }
    }
    
    if (!displayComment) return <>
        {error && <TemporaryMessageComponent displayingSeconds={5} text={error.message} />}
        {success && <TemporaryMessageComponent displayingSeconds={5} text={success} />}
    </>

    return <>
        {error && <TemporaryMessageComponent displayingSeconds={5} text={error.message} />}
        {success && <TemporaryMessageComponent displayingSeconds={5} text={success} />}

        <article className={style.comment + " simpleShadow"}>
            <header className={style.commentHeader}>
                <div className={style.commentAuthors}>
                    <UsernameDisplayComponent username={commentProps.author} />
                    <span className={style.commentReply}>
                        respondendo a <UsernameDisplayComponent username={commentProps.postAuthor} />
                    </span>
                </div>

                <time className={style.commentDate} dateTime={commentProps.created_at}>
                    {formattedDate}
                </time>
                
                {username === commentProps.author && <button onClick={deleteComment} className={style.deleteCommentButton + " cursorPointer"} ><BsTrashFill /></button>}
            </header>

            <p className={style.commentMessage}>
                {commentProps.message}
            </p>
        </article>
    </>
}