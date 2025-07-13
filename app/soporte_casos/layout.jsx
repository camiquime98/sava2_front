import PropTypes from 'prop-types'
import ContentApp from './contentApp'

//* metadata info
export const metadata = {
    title: 'Gestión de casos',
    description: 'Gestión de casos'
}

//* main module layout
const LayoutManageCases = ({children}) => {
    return (
        <div className="App">
            <ContentApp>
                {children}
            </ContentApp>
        </div>
    )
}

LayoutManageCases.propTypes = {
    children: PropTypes.node
}

export default LayoutManageCases