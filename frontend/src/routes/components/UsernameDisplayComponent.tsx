import style from "./styles/UsernameDisplayComponent.module.css"

import { Link } from "react-router-dom";

export function UsernameDisplayComponent({username}: {username: string}) {
    return <Link onClick={(event) => event.stopPropagation()} className={style.link} to={"/user/" + username}>
        @{username}
    </Link>
}