import PropTypes from 'prop-types'
import ContentApp from './contentApp'

//* metadata info
export const metadata = {
    title: 'Mensaria lotes',
    description: 'Mensajería Masiva - Gestión de Casos',
}

//* main module layout
const LayoutManageMails = ({children}) => {
    return (
        <div className="App">
            <ContentApp>
                {children}
            </ContentApp>
        </div>
    )
}

LayoutManageMails.propTypes = {
    children: PropTypes.node
}

export default LayoutManageMails