export default interface Comment {
    id: number,
    post_id: null | number,
    author_username: string
    message: string
    created_at: string
}