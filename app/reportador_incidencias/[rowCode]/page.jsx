import PropTypes from 'prop-types'
import stylesPage from './detalleIncidencia.module.css'
import ContentPageUpdate from './contentPageDetalle.jsx'

export const metadata = {
    title: 'Reportar Incidencias LMS',
    description: 'Reportar Incidencias LMS',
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