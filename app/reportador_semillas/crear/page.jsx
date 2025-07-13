import stylesPage from './crearPage.module.css'
import ContentPageCreate from './contentPageCreate'

export const metadata = {
    title: 'Reportador Semillas - Reportar semilla',
    description: 'Reportador Semillas - Reportar semilla'
}

const ManageRowsCreatePage = async () => {
    return (
        <div className={stylesPage.content}>
            <ContentPageCreate />
        </div>
    )
}

export default ManageRowsCreatePage
