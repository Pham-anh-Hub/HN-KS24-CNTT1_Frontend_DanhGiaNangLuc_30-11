import { Header } from "./Header"
import { TitleFilter } from "./TitleFilter"
import { DataTable } from "./DataTable"

export function MainLayout() {
    return (
        <div>
            <Header />
            <DataTable />
        </div>
    )
}