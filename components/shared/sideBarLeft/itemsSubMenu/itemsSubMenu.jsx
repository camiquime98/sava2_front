import SubMenu from '../submenu/subMenu'; // Usa tu componente existente
import Link from 'next/link';
import styles from '../sideBarLeft.module.css';
import PropTypes from 'prop-types';

const ItemsSubMenu = ({ title, icon: Icon, items }) => (
  <li className={styles.subMenu}>
    <SubMenu textButton={title} Icon={Icon}>
      {items.map(({ href, titleItem }, index) => (
        <li key={index} className={styles.subMenuItem}>
          <Link href={href}>{titleItem}</Link>
        </li>
      ))}
    </SubMenu>
  </li>
);

ItemsSubMenu.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape({
    href: PropTypes.string.isRequired,
    titleItem: PropTypes.string.isRequired
  })).isRequired
};

export default ItemsSubMenu;