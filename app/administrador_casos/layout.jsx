import PropTypes from 'prop-types'
import ContentApp from './contentApp'

export const metadata = {
    title: 'Administrador - Incidencias LMS',
    description: 'Resumen de Casos por Estado'
}

const AdminCasosResult = ({children}) => {
    return (
        <div className="App">
            <ContentApp>
                {children}
            </ContentApp>
        </div>
    )
}

AdminCasosResult.propTypes = {
    children: PropTypes.node
}

export default AdminCasosResult