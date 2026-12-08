import { useParams } from "react-router-dom";
import { ErrorComponent } from "./components/ErrorComponent";

export function PostComments() {
    const params = useParams();
    const post_id = params.id;
    if(!post_id) return <ErrorComponent error={new Error("Searching error")} errorTitle="Algo deu errado enquanto caregava informações do usuário :(" />

    return <>
        <h1>Comments of post {post_id}</h1>
    </>
}