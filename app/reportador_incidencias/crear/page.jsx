import stylesPage from './crearPage.module.css'
import ContentPageCreate from './contentPageCreate'

export const metadata = {
    title: 'Reportador Incidencias LMS - Reportar caso',
    description: 'Reportador Incidencias LMS - Reportar caso'
}

const ManageRowsCreatePage = async () => {
    return (
        <div className={stylesPage.content}>
            <ContentPageCreate />
        </div>
    )
}

export default ManageRowsCreatePage