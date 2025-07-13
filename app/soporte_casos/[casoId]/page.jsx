import PropTypes from 'prop-types'
import styles from './detallePage.module.css'
import ContentPageDetalle from './contentPageDetalle'

export const metadata = {
    title: 'Caso - detalle',
    description: 'Caso - detalle'
}

const ManageSupportDetalle = ({ params }) => {
    
    console.log('params:', params) // Imprimir params en consola

    return (
        <div className={styles.content}>
            <ContentPageDetalle casoUrl={params} />
        </div>
    )
}

ManageSupportDetalle.propTypes = {
    params: PropTypes.object
}

export default ManageSupportDetalle