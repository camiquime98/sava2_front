import stylesPage from './campanas.module.css'
import ContentPage from './contentPage'

export const metadata = {
    title: 'Campañas',
    description: 'Campañas'
}

const ManageCampanasPage = async () => {
    return (
        <div className={stylesPage.content}>
            <ContentPage/>
        </div>
    )
}

export default ManageCampanasPage