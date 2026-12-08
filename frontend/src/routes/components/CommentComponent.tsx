import style from "./styles/CommentComponent.module.css"

type commentProps = {
    message: string;
    created_at: string;
}

export function CommentComponent(commentProps: commentProps) {
    const createdAtDate: Date = new Date(commentProps.created_at);
    
    return <article className={style.comment + " simpleShadow"}>
        <p>Postado em: {`${createdAtDate.getDay()}/${createdAtDate.getMonth()}/${createdAtDate.getFullYear()} ${createdAtDate.getHours().toString().padStart(2, "0")}:${createdAtDate.getMinutes().toString().padStart(2, "0")}`}</p>
        <p>{commentProps.message}</p>
    </article>
}