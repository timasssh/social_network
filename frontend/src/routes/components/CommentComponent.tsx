import style from "./styles/CommentComponent.module.css"
import { UsernameDisplayComponent } from "./UsernameDisplayComponent";

type commentProps = {
    message: string;
    created_at: string;
    author: string;
    postAuthor: string;
}

export function CommentComponent(commentProps: commentProps) {
    const formattedDate = new Date(commentProps.created_at).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
    
    return (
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
            </header>

            <p className={style.commentMessage}>
                {commentProps.message}
            </p>
        </article>
    );
}