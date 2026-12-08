import { useState } from "react"
import style from "./styles/PostComponent.module.css"

import { GoHeartFill, GoHeart } from "react-icons/go"
import { useAuth } from "./AuthProviderComponent"
import { TemporaryMessageComponent } from "./TemporaryMessageComponent"
import { fetchDislike, fetchEditPostMessage, fetchExludePost, fetchLike } from "../services/PostService"
import { Link, useNavigate } from "react-router-dom"

import { HiDotsHorizontal } from "react-icons/hi"
import { FaGem } from "react-icons/fa"
import { BsTrashFill } from "react-icons/bs"
import { HiAnnotation } from "react-icons/hi"
import CreateCommentMenuComponent from "./CreateCommentMenuComponent"

type postProps = {
    title: string,
    message: string,
    author: string,
    likes: number,
    id: number,
    likedByCurrentUser : boolean,
    comments: number,
    onClickRedirectionLink?: string
}

export function PostComponent(postProps: postProps) {
    const { token } = useAuth();
    const username = sessionStorage.getItem("username");
    const isPremiumUser = sessionStorage.getItem("premium");

    const navigate = useNavigate();
    
    const [displayPost, setDisplayPost] = useState(true);
    
    const [isLiked, setIsLiked] = useState(postProps.likedByCurrentUser);
    const [likesTotal, setLikesTotal] = useState(postProps.likes);
    const [commentsTotal, setCommentsTotal] = useState(postProps.comments);

    const [error, setError] = useState<Error | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [showPostOptionsMenu, setShowPostOptionsMenu] = useState(false);

    const [showEditPostMessageMenu, setShowEditPostMessageMenu] = useState(false);
    const [editedMessage, setEditedMessage] = useState(postProps.message);
    const [currentMessage, setCurrentMessage] = useState(postProps.message);

    const [displayCommentMenu, setDisplayCommentMenu] = useState(false);

    async function likePost() {
        if(!token) throw new Error("Faça login para interagir com posts!");

        try {
            await fetchLike(postProps.id, token); // no returning fetch to API
            
            setIsLiked(true);
            setLikesTotal(likesTotal + 1);
        } catch(error) {
            if(error instanceof Error) {
                setError(error);
            }
        }
    }
    async function dislikePost() {
        if(!token) throw new Error("Faça login para interagir com posts!");

        try {
            await fetchDislike(postProps.id, token); // no returning fetch to API
            
            setIsLiked(false);
            setLikesTotal(likesTotal - 1);
        } catch(error) {
            if(error instanceof Error) {
                setError(error);
            }
        }
    }
    function handleCreateCommentClick(event: React.MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();

        if(!token) {
            setError(new Error("Faça login para interagir com posts!"));
            return;
        }
        setDisplayCommentMenu(true);
    }

    function handleMenuOptionsClick() {
        setShowPostOptionsMenu(!showPostOptionsMenu)

        setTimeout(() => setShowPostOptionsMenu(false), 2500);            
    }
    function handleEditPostClick(event: React.MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();

        console.log(isPremiumUser);
        if(isPremiumUser == "true") {
            setShowEditPostMessageMenu(true);
            return;
        }

        setError(new Error("Seja premium para editar seus pots!"));
    }
    
    async function deletePost(event: React.MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        try {
            if(!token) throw new Error("Found unexpected error when checking user authentication :(");

            await fetchExludePost(postProps.id, token);

            setSuccess("Post excluído com sucesso!");
            setDisplayPost(false);
        } catch(error) {
            if(error instanceof Error) {
                setError(error);
            }
        }
    }

    async function editPostMessage() {
        const maxCharactersPostMessage = 255;
        setEditedMessage(editedMessage.trim());

        if(editedMessage.length === 0 || editPostMessage.length > maxCharactersPostMessage) {
            setError(new Error("Invalid message!"));
            return;
        }

        try {
            await fetchEditPostMessage(postProps.id, editedMessage, token);
            
            setSuccess("Post editado com sucesso!");
            setShowEditPostMessageMenu(false);
            setCurrentMessage(editedMessage);
        } catch (error) {
            if(error instanceof Error) {
                setError(error);
            }
        }
    }

    function handleClickRedirection() {
        if (postProps.onClickRedirectionLink) navigate(postProps.onClickRedirectionLink);
    }

    if(!displayPost) return <>
        {error !== null && <TemporaryMessageComponent displayingSeconds={3} text={error.message} setVariableToNull={setError} />}
        {success !== null && <TemporaryMessageComponent displayingSeconds={3} text={success} setVariableToNull={setSuccess} />}
    </>

    // TODO: refact "stopPropagation" and click handlers
    return <>
        {displayCommentMenu && <CreateCommentMenuComponent setErrorMessageFunction={setError} setSuccessMessageFunction={setSuccess} setVisibilityOfMenu={setDisplayCommentMenu} post_id={postProps.id} />}
        <article onClick={handleClickRedirection} className={style.post + " simpleShadow" + (postProps.onClickRedirectionLink ? " cursorPointer" : "")}>
            {error !== null && <TemporaryMessageComponent displayingSeconds={3} text={error.message} setVariableToNull={setError} />}
            {success !== null && <TemporaryMessageComponent displayingSeconds={3} text={success} setVariableToNull={setSuccess} />}
            <section className={style.postActions} >
                <Link onClick={(event) => event.stopPropagation()} to={"/user/" + postProps.author} className={style.postAuthor}>@{postProps.author}</Link>
                {username === postProps.author && <HiDotsHorizontal className={style.postOptionsDisplayButton} onClick={(event) => {event.stopPropagation(); handleMenuOptionsClick()}} />}
                {showPostOptionsMenu && <section className={style.postOptionsMenu} >
                    <button onClick={deletePost} className="defaultButton">excluir post<BsTrashFill /></button>
                    <button onClick={handleEditPostClick} className="defaultButton">editar post<FaGem/></button>
                </section>}
            </section>
            <p className={style.postTitle}>{postProps.title}</p>

            {!showEditPostMessageMenu && <p>{currentMessage}</p>}
            {showEditPostMessageMenu && <section onClick={(event) => event.stopPropagation()} className={style.editPostMessageWrapper} >
                <label htmlFor="editPostMessageInput"><small>editando mensagem do post...</small></label>
                <textarea onInput={(event) => setEditedMessage(event.currentTarget.value)} name="editPostMessage" id="editPostMessageInput" defaultValue={postProps.message}></textarea>

                <section className={style.editPostMessageOptions} >
                    <button onClick={() => setShowEditPostMessageMenu(false)} className="defaultButton">Cancelar</button>
                    <button onClick={() => editPostMessage()} className="defaultButton">Editar mensagem</button>
                </section>
            </section>}

            <section onClick={(event) => event.stopPropagation()} className={style.postInteractions}>
                <span className={style.postInteractionInfo} 
                onClick={() => !token ? setError(new Error("Faça login para interagir com posts!")) : isLiked ? dislikePost() : likePost()}>
                    {!isLiked ? <GoHeart className={style.postInteractionButton} /> : <GoHeartFill  className={style.postInteractionButton} />}{likesTotal}
                </span>
                <span className={style.postInteractionInfo}
                onClick={handleCreateCommentClick}>
                    <HiAnnotation className={style.postInteractionButton} />
                    {commentsTotal}
                </span>
            </section>
        </article>
    </>
}