import PropTypes from 'prop-types'
import ContentApp from './contentApp'

export const metadata = {
    title: 'Reportador Semillas',
    description: 'Reportador Semillas',
}

const RowPage = ({ children }) => {
    return (
        <div className="App">
            <ContentApp>
                {children}
            </ContentApp>
        </div>
    )
}

RowPage.propTypes = {
    children: PropTypes.node
}

export default RowPage
