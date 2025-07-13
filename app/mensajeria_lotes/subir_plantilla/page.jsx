import stylesPage from './subirPlantilla.module.css'
import ContentPage from './contentPage'

export const metadata = {
    title: 'Plantillas',
    description: 'Plantillas'
}

const ManageTemplatesPage = async () => {
    return (
        <div className={stylesPage.content}>
            <ContentPage/>
        </div>
    )
}

export default ManageTemplatesPage