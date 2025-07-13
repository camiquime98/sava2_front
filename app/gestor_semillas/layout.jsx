import PropTypes from 'prop-types'
import ContentApp from './contentApp'

export const metadata = {
    title: 'Facilitador De Repositorio',
    description: 'Facilitador De Repositorio',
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