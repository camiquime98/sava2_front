import PropTypes from 'prop-types'
import stylesPage from './detalleSemilla.module.css'
import ContentPageUpdate from './contentPageDetalleSemilla'

export const metadata = {
    title: 'Reportador Semillas',
    description: 'Reportador Semillas',
}

const ManageRowUpdatePage = ({ params }) => {

    return (
        <div className={stylesPage.content}>
            <ContentPageUpdate rowUrl={params} />
        </div>
    )
}

ManageRowUpdatePage.propTypes = {
    params: PropTypes.object
}

export default ManageRowUpdatePage