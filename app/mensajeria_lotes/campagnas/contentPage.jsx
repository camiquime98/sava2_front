import stylesPage from './campagnas.module.css'
import ContentPage from './contentPage'

export const metadata = {
    title: 'Campagnas',
    description: 'Campagnas'
}

const ManageCampanasPage = async () => {
    return (
        <div className={stylesPage.content}>
            <ContentPage/>
        </div>
    )
}

export default ManageCampanasPage
