import type Comment from "../types/Comment";

export async function fetchNewComment(
    post_id: null | number,
    message: string,
    token: string | null
): Promise<Comment> {
    if (!token) {
        throw new Error("Usuário não autenticado.");
    }

    const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            message,
            post_id
        })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erro HTTP: ${response.status} - ${error}`);
    }

    // console.log(response);
    const data: Comment = await response.json();

    return data;
}
export async function fetchPostComments(
    postId: number, 
    token: string | null
) : Promise<Comment[]> {
    const response = await fetch(`/api/posts/${postId}/comments`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    
    if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
    }

    const data = await response.json();

    return data;
}
export async function fetchExludeComment(
    commentId: number,
    token: string | null
): Promise<void> {
    if(!token) throw new Error("Invalid session token :(");
    
    const response = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    console.log(response);
    if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
    }
}
