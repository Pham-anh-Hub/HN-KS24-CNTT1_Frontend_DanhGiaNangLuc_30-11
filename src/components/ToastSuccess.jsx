import { useContext } from "react"


export function ToastSuccess({ toast }) {

    return (
        setTimeout(() => (
            <div className="toast-success">
                {toast}
            </div>

        ), 2000)
    )
}