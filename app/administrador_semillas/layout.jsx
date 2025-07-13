import PropTypes from 'prop-types'
import ContentApp from './contentApp'

export const metadata = {
    title: 'Administrador - Semillas',
    description: 'Listado de Semillas',
}

const AdminCasosResult = ({ children }) => {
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