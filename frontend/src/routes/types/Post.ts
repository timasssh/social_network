export default interface Post {
    id: number;
    title: string;
    message: string;
    author: string;
    likes: number;
    likedByCurrentUser : boolean;
    comments: number;
}