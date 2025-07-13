import PropTypes from 'prop-types'
import stylesPage from './stylesPage.module.css'
import ContentPageUpdate from './contentPageUpdate.jsx'

export const metadata = {
    title: 'Caso asignado',
    description: 'Incidencia LMS',
}

const ManageCaseUpdatePage = ({ params }) => {

    return (
        <div className={stylesPage.content}>
            <ContentPageUpdate rowUrl={params} />
        </div>
    )
}

ManageCaseUpdatePage.propTypes = {
    params: PropTypes.object
}

export default ManageCaseUpdatePage